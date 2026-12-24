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
        return User::nextEmployeeCode();
    }

    public function show(Request $request, User $employee)
    {
        $viewer = $request->user();
        abort_unless($viewer->isAdmin() || $viewer->id === $employee->id, 403, 'You can only view your own profile.');

        return response()->json($this->fullProfile($employee));
    }

    public function me(Request $request)
    {
        return response()->json($this->fullProfile($request->user()) + ['email_prefs' => $request->user()->emailPrefs()]);
    }

    /** My Profile → Email notifications. Security, salary and approval emails are always sent. */
    public function updateEmailPrefs(Request $request)
    {
        $rules = collect(Notifier::OPTIONAL_EMAILS)->mapWithKeys(fn ($c) => [$c => ['required', 'boolean']])->all();
        $data = $request->validate($rules);
        $user = $request->user();
        $user->update(['email_prefs' => array_map(fn ($v) => (bool) $v, $data)]);

        return response()->json(['email_prefs' => $user->emailPrefs(), 'message' => 'Email settings saved.']);
    }

    private function fullProfile(User $u): array
    {
        return [
            'employee' => $u->toProfile(true),
            'leave_balances' => LeaveService::balances($u),
            'leave_adjustments' => $u->isSuperAdmin() ? [] : LeaveAdjustmentController::history($u),
            'email_prefs' => request()->user()?->id === $u->id ? $u->emailPrefs() : null,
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
        $data['login_id'] = $data['login_id'] ?? User::newLoginId();
        $data['hire_date'] = $data['hire_date'] ?? now()->toDateString();
        $data['iban'] = isset($data['iban']) ? strtoupper(str_replace(' ', '', $data['iban'])) : null;

        $temporary = null;
        if (empty($data['password'])) {
            $temporary = Str::password(12, symbols: false);
            $data['password'] = $temporary;
        }

        $user = User::create($data);
        Notifier::user($user->id, 'Welcome to Sapphire Technologies', 'Your employee profile has been created.', 'profile');
        $user->load('department');
        Notifier::email($user, [
            'subject' => 'Welcome to Sapphire Technologies — your Sapphire EMS account', 'heading' => 'Welcome to Sapphire Technologies', 'kicker' => 'Your account', 'tone' => 'success',
            'intro' => 'Your employee profile has been created in Sapphire EMS, where you check in, request leave and see company events.',
            'rows' => array_values(array_filter([
                ['Sign in with', $user->email], ['or Login ID', $user->login_id], ['Employee code', $user->employee_code],
                $user->department ? ['Department', $user->department->name] : null,
                $user->designation ? ['Designation', $user->designation] : null,
                $user->joining_date ? ['Joining date', $user->joining_date->format('d M Y')] : null,
            ])),
            'note' => 'For your security your password is not in this email. HR will give you a temporary password, or click "Forgot password?" on the sign-in screen to choose your own.',
            'note_label' => 'Your password',
            'outro' => 'Web app: '.rtrim(config('app.url'), '/').'/app/ — or use the Sapphire EMS desktop app.',
        ]);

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

        $oldRole = $employee->role;
        $oldStatus = $employee->status;
        $employee->update($data);
        if ($employee->role !== $oldRole) {
            Notifier::send($employee, 'Your access level changed', "You are now {$employee->roleLabel()} in Sapphire EMS. Sign out and back in to see your new menu.", 'profile');
        }
        if ($employee->status !== $oldStatus) {
            $this->tellAccountStatus($employee, $request->user());
        }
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
        $this->tellAccountStatus($employee, $request->user());

        return response()->json(['message' => 'Employee deactivated.']);
    }

    /** Email (and, on reactivation, in-app) when an account is switched on or off. */
    private function tellAccountStatus(User $employee, User $by): void
    {
        if ($employee->status === 'inactive') {
            Notifier::email($employee, [
                'subject' => 'Your Sapphire EMS account has been deactivated', 'heading' => 'Your account has been deactivated', 'kicker' => 'Your account', 'tone' => 'error',
                'intro' => "{$by->name} has deactivated your Sapphire EMS account, so you can no longer sign in. Your records are kept.",
                'rows' => [['When', now()->format('D, d M Y · h:i A')]],
                'outro' => 'If you think this is a mistake, please contact the HR department.',
            ]);

            return;
        }
        Notifier::send($employee, 'Your account is active again', 'Welcome back! You can sign in to Sapphire EMS again.', 'profile', [
            'subject' => 'Your Sapphire EMS account is active again', 'heading' => 'Your account is active again', 'kicker' => 'Your account', 'tone' => 'success',
            'intro' => "{$by->name} has reactivated your Sapphire EMS account. You can sign in again with your email or Login ID ({$employee->login_id}).",
            'outro' => 'Forgot your password? Use "Forgot password?" on the sign-in screen.',
        ]);
    }

    public function resetPassword(Request $request, User $employee)
    {
        $this->guardSuperAdmin($request, $employee);
        $temporary = Str::password(12, symbols: false);
        $employee->update(['password' => $temporary]);
        $employee->tokens()->delete();
        Notifier::send($employee, 'Your password was reset', "{$request->user()->name} reset your password. Use the temporary password from HR, then change it under your name → Change password.", 'profile', [
            'subject' => 'Your Sapphire EMS password was reset', 'heading' => 'Your password was reset', 'kicker' => 'Account security', 'tone' => 'warning',
            'intro' => "{$request->user()->name} reset your Sapphire EMS password and signed you out on every device.",
            'rows' => [['When', now()->format('D, d M Y · h:i A')], ['Reset by', $request->user()->name]],
            'note' => 'Ask HR for your temporary password (it is never sent by email), sign in, then choose a new one under your name → Change password. If you did not ask for this, contact HR straight away.',
            'note_label' => 'What to do',
        ]);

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
