<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\User;
use App\Services\Base64Upload;
use App\Services\LateDeductionService;
use App\Services\LeaveService;
use App\Services\Notifier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class EmployeeController extends Controller
{
    public function index(Request $request)
    {
        $q = trim((string) $request->query('search', ''));

        $users = User::with(['department', 'geofence', 'manager'])
            ->when($q !== '', fn ($query) => $query->where(function ($w) use ($q) {
                $w->where('name', 'like', "%{$q}%")
                    ->orWhere('email', 'like', "%{$q}%")
                    ->orWhere('employee_code', 'like', "%{$q}%")
                    ->orWhere('designation', 'like', "%{$q}%");
            }))
            ->when($request->query('department_id'), fn ($query, $d) => $query->where('department_id', $d))
            ->when($request->query('status'), fn ($query, $s) => $query->where('status', $s))
            ->orderByRaw('CAST(employee_code AS UNSIGNED)')
            ->get()
            ->map(fn (User $u) => [
                ...$u->toCard(),
                'email' => $u->email,
                'role' => $u->role,
                'role_label' => $u->roleLabel(),
                'status' => $u->status,
                'work_location' => $u->geofence?->name,
                'manager' => $u->manager?->name,
            ]);

        return response()->json(['employees' => $users]);
    }

    public function nextCode()
    {
        return response()->json(['employee_code' => $this->generateCode()]);
    }

    private function generateCode(): string
    {
        $max = (int) User::query()->selectRaw('MAX(CAST(employee_code AS UNSIGNED)) as m')->value('m');

        return str_pad((string) ($max + 1), 3, '0', STR_PAD_LEFT);
    }

    public function show(Request $request, User $employee)
    {
        $viewer = $request->user();
        abort_unless($viewer->isAdmin() || $viewer->id === $employee->id, 403, 'You can only view your own profile.');

        return response()->json($this->fullProfile($employee));
    }

    public function me(Request $request)
    {
        return response()->json($this->fullProfile($request->user()));
    }

    private function fullProfile(User $u): array
    {
        return [
            'employee' => $u->toProfile(true),
            'leave_balances' => LeaveService::balances($u),
            'recent_attendance' => Attendance::with('geofence')->where('user_id', $u->id)->orderByDesc('work_date')->limit(10)->get()->map->toApi(),
            'documents' => $u->documents()->latest()->get()->map->toApi(),
            'assets' => $u->assets()->orderBy('name')->get()->map->toApi(),
            'punctuality' => $u->isSuperAdmin() ? null : LateDeductionService::summary($u),
            'attendance_exempt' => $u->isSuperAdmin(),
        ];
    }

    private function rules(?User $existing = null): array
    {
        $id = $existing?->id;

        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:191', Rule::unique('users', 'email')->ignore($id)],
            'personal_email' => ['nullable', 'email', 'max:191'],
            'login_id' => ['nullable', 'string', 'max:30', 'alpha_num', Rule::unique('users', 'login_id')->ignore($id)],
            'employee_code' => ['nullable', 'string', 'max:20', 'alpha_dash', Rule::unique('users', 'employee_code')->ignore($id)],
            'role' => ['required', Rule::in(User::ROLES)],
            'phone' => ['nullable', 'string', 'max:30'],
            'cnic' => ['nullable', 'string', 'max:30', 'regex:/^[0-9\-]+$/'],
            'date_of_birth' => ['nullable', 'date', 'before:today'],
            'gender' => ['nullable', Rule::in(['male', 'female', 'other'])],
            'marital_status' => ['nullable', Rule::in(['Single', 'Married', 'Divorced', 'Widowed'])],
            'address' => ['nullable', 'string', 'max:191'],
            'department_id' => ['nullable', 'exists:departments,id'],
            'designation' => ['nullable', 'string', 'max:120'],
            'employment_type' => ['nullable', 'string', 'max:60'],
            'pay_type' => ['nullable', 'string', 'max:30'],
            'shift_id' => ['nullable', 'exists:shifts,id'],
            'geofence_id' => ['nullable', 'exists:geofences,id'],
            'manager_id' => ['nullable', 'exists:users,id', Rule::notIn(array_filter([$id]))],
            'hire_date' => ['nullable', 'date'],
            'joining_date' => ['nullable', 'date'],
            'gross_salary' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
            'recurring_allowance' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
            'bank_name' => ['nullable', 'string', 'max:120'],
            'iban' => ['nullable', 'string', 'max:40', 'regex:/^[A-Za-z0-9 ]+$/'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
            'password' => ['nullable', Password::min(8)->letters()->numbers()],
        ];
    }

    /** Only a Super Admin may grant Super Admin access or change a Super Admin's account. */
    private function guardSuperAdmin(Request $request, ?User $target, ?string $newRole = null): void
    {
        $viewer = $request->user();
        if ($viewer->isSuperAdmin()) {
            return;
        }
        abort_if($newRole === 'superadmin', 403, 'Only a Super Admin can grant Super Admin access.');
        abort_if($target && $target->isSuperAdmin(), 403, 'Only a Super Admin can change a Super Admin account.');
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules());
        $this->guardSuperAdmin($request, null, $data['role']);
        $data['employee_code'] = $data['employee_code'] ?? $this->generateCode();
        $data['login_id'] = $data['login_id'] ?? (string) random_int(10000, 99999);
        while (User::where('login_id', $data['login_id'])->exists()) {
            $data['login_id'] = (string) random_int(10000, 99999);
        }
        $data['hire_date'] = $data['hire_date'] ?? now()->toDateString();
        $data['iban'] = isset($data['iban']) ? strtoupper(str_replace(' ', '', $data['iban'])) : null;

        $temporary = null;
        if (empty($data['password'])) {
            $temporary = Str::password(12, symbols: false);
            $data['password'] = $temporary;
        }

        $user = User::create($data);
        Notifier::user($user->id, 'Welcome to Sapphire Technologies', 'Your employee profile has been created.', 'profile');

        return response()->json([
            'employee' => $user->toProfile(true),
            'temporary_password' => $temporary,
            'message' => 'Employee profile created.',
        ], 201);
    }

    public function update(Request $request, User $employee)
    {
        $data = $request->validate($this->rules($employee));
        $this->guardSuperAdmin($request, $employee, $data['role'] ?? null);
        if (empty($data['password'])) {
            unset($data['password']);
        }
        if (array_key_exists('iban', $data) && $data['iban']) {
            $data['iban'] = strtoupper(str_replace(' ', '', $data['iban']));
        }
        if ($employee->id === $request->user()->id) {
            // An admin cannot demote or deactivate themselves (avoids lock-out).
            unset($data['role'], $data['status']);
        }

        $employee->update($data);
        if ($employee->status !== 'active') {
            $employee->tokens()->delete();
        }

        return response()->json(['employee' => $employee->fresh()->toProfile(true), 'message' => 'Employee profile saved.']);
    }

    public function destroy(Request $request, User $employee)
    {
        abort_if($employee->id === $request->user()->id, 422, 'You cannot deactivate your own account.');
        $this->guardSuperAdmin($request, $employee);
        $employee->update(['status' => 'inactive']);
        $employee->tokens()->delete();

        return response()->json(['message' => 'Employee deactivated.']);
    }

    public function resetPassword(Request $request, User $employee)
    {
        $this->guardSuperAdmin($request, $employee);
        $temporary = Str::password(12, symbols: false);
        $employee->update(['password' => $temporary]);
        $employee->tokens()->delete();

        return response()->json(['temporary_password' => $temporary, 'message' => 'Password reset. Share the temporary password securely.']);
    }

    public function uploadAvatar(Request $request, User $employee)
    {
        $viewer = $request->user();
        abort_unless($viewer->isAdmin() || $viewer->id === $employee->id, 403);
        $request->validate(['file' => ['required', 'array'], 'file.data' => ['required', 'string'], 'file.name' => ['nullable', 'string']]);

        $stored = Base64Upload::store($request->input('file'), 'public', 'avatars', Base64Upload::IMAGE_MIMES, 2 * 1048576);
        if ($employee->avatar_path) {
            Storage::disk('public')->delete($employee->avatar_path);
        }
        $employee->update(['avatar_path' => $stored['path']]);

        return response()->json(['avatar_url' => $employee->avatarUrl(), 'message' => 'Photo updated.']);
    }

    /** Public, cache-friendly avatar stream (no sensitive data). */
    public function avatar(User $user)
    {
        abort_unless($user->avatar_path && Storage::disk('public')->exists($user->avatar_path), 404);

        return Storage::disk('public')->response($user->avatar_path, null, ['Cache-Control' => 'public, max-age=86400']);
    }
}
