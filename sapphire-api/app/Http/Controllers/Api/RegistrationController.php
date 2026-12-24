<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\RegistrationDecision;
use App\Models\Department;
use App\Models\Geofence;
use App\Models\RegistrationRequest;
use App\Models\Shift;
use App\Models\User;
use App\Services\Notifier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

/**
 * Self-registration from the login page. The applicant chooses their own password;
 * no account exists until an HR Manager or the Super Admin approves the request.
 */
class RegistrationController extends Controller
{
    /** Public: what the sign-up form needs. */
    public function options()
    {
        return response()->json([
            'departments' => Department::orderBy('name')->get(['id', 'name']),
        ]);
    }

    /** Public: submit a registration request. */
    public function submit(Request $request)
    {
        $phoneDigits = function (string $attr, $value, $fail) {
            $n = strlen(preg_replace('/\D/', '', (string) $value));
            if ($n < 10 || $n > 15) {
                $fail('Enter a valid phone number (10 to 15 digits).');
            }
        };
        $data = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:120', "regex:/^[\pL][\pL\s.'\-]*$/u"],
            'email' => ['required', 'string', 'email:rfc', 'max:191'],
            'password' => ['required', 'string', 'max:72', 'confirmed', Password::min(8)->letters()->numbers()],
            'phone' => ['required', 'string', 'max:30', 'regex:/^\+?[0-9 ()\-]+$/', $phoneDigits],
            'cnic' => ['nullable', 'string', 'regex:/^\d{5}-?\d{7}-?\d$/'],
            'date_of_birth' => ['nullable', 'date', 'before_or_equal:'.now()->subYears(16)->toDateString(), 'after:'.now()->subYears(80)->toDateString()],
            'gender' => ['nullable', Rule::in(['male', 'female', 'other'])],
            'address' => ['nullable', 'string', 'max:191'],
            'department_id' => ['required', 'integer', 'exists:departments,id'],
            'designation' => ['nullable', 'string', 'max:120', "regex:/^[\pL\pN\s.,&()\/'\-]+$/u"],
        ], [
            'name.min' => 'Enter your full name (at least 3 letters).',
            'name.regex' => 'Use letters only (spaces, dots, apostrophes and hyphens are fine).',
            'email.email' => 'Enter a valid email address, e.g. name@sapphiretechnologies.us.',
            'phone.regex' => 'Use digits only (you may start with + and use spaces or dashes).',
            'cnic.regex' => 'CNIC must be 13 digits, e.g. 35202-1234567-1.',
            'date_of_birth.before_or_equal' => 'You must be at least 16 years old.',
            'date_of_birth.after' => 'Enter a real date of birth.',
            'department_id.required' => 'Choose your department.',
            'designation.regex' => 'Designation can only contain letters, numbers and simple punctuation.',
            'password.confirmed' => 'The passwords do not match.',
        ]);
        if (! empty($data['cnic'])) {
            $d = preg_replace('/\D/', '', $data['cnic']);
            $data['cnic'] = substr($d, 0, 5).'-'.substr($d, 5, 7).'-'.substr($d, 12, 1);
        }
        $data['name'] = preg_replace('/\s+/', ' ', trim($data['name']));
        $data['email'] = strtolower(trim($data['email']));

        if (User::whereRaw('LOWER(email) = ?', [$data['email']])->exists()) {
            throw ValidationException::withMessages(['email' => 'This email already has an account. Sign in, or use "Forgot password?".']);
        }
        if (RegistrationRequest::where('email', $data['email'])->where('status', 'pending')->exists()) {
            throw ValidationException::withMessages(['email' => 'A registration for this email is already waiting for approval.']);
        }

        $reg = RegistrationRequest::create([...$data, 'status' => 'pending', 'ip_address' => $request->ip()]);
        $reg->load('department');
        Notifier::send(Notifier::usersWithRoles(['hr_manager', 'superadmin']), 'New registration request', "{$reg->name} ({$reg->email}) asked to join. Review it under Registrations.", 'registrations', [
            'subject' => "New registration request: {$reg->name}", 'heading' => 'Someone registered and is waiting for approval', 'kicker' => 'Registrations',
            'intro' => "{$reg->name} registered from the Sapphire EMS sign-in screen. No account exists until you approve it.",
            'rows' => array_values(array_filter([
                ['Name', $reg->name], ['Email', $reg->email], ['Phone', $reg->phone],
                ['Department', $reg->department?->name ?? '—'], $reg->designation ? ['Designation', $reg->designation] : null,
            ])),
            'outro' => 'Open Sapphire EMS → Registrations to approve or reject it.',
        ]);

        return response()->json([
            'message' => 'Your registration has been sent. HR will review it, and you will get an email once it is approved. Then sign in with your email and the password you chose.',
        ], 201);
    }

    /** HR / Super Admin: list requests (pending first). */
    public function index(Request $request)
    {
        $status = $request->query('status', 'pending');
        $items = RegistrationRequest::with(['department', 'reviewer', 'user'])
            ->when(in_array($status, ['pending', 'approved', 'rejected'], true), fn ($q) => $q->where('status', $status))
            ->orderByDesc('created_at')
            ->limit(200)
            ->get();

        return response()->json([
            'requests' => $items->map->toApi(),
            'pending_count' => RegistrationRequest::where('status', 'pending')->count(),
        ]);
    }

    public function approve(Request $request, RegistrationRequest $registration)
    {
        abort_if($registration->status !== 'pending', 422, 'This request has already been reviewed.');
        $reviewer = $request->user();
        $roles = $reviewer->isSuperAdmin() ? ['employee', 'team_lead', 'hr_manager'] : ['employee', 'team_lead'];

        $data = $request->validate([
            'role' => ['nullable', Rule::in($roles)],
            'department_id' => ['nullable', 'exists:departments,id'],
            'designation' => ['nullable', 'string', 'max:120'],
            'manager_id' => ['nullable', 'exists:users,id'],
            'shift_id' => ['nullable', 'exists:shifts,id'],
            'geofence_id' => ['nullable', 'exists:geofences,id'],
            'joining_date' => ['nullable', 'date'],
            'gross_salary' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
        ], ['role.in' => 'Only a Super Admin can approve someone as HR Manager.']);

        if (User::whereRaw('LOWER(email) = ?', [strtolower($registration->email)])->exists()) {
            throw ValidationException::withMessages(['email' => 'An account with this email already exists. Reject this request instead.']);
        }

        $user = DB::transaction(function () use ($registration, $reviewer, $data) {
            $user = new User([
                'name' => $registration->name,
                'email' => $registration->email,
                'phone' => $registration->phone,
                'cnic' => $registration->cnic,
                'date_of_birth' => $registration->date_of_birth,
                'gender' => $registration->gender,
                'address' => $registration->address,
                'department_id' => $data['department_id'] ?? $registration->department_id,
                'designation' => ($data['designation'] ?? null) ?: $registration->designation,
                'role' => $data['role'] ?? 'employee',
                'status' => 'active',
                'manager_id' => $data['manager_id'] ?? null,
                'shift_id' => $data['shift_id'] ?? Shift::orderBy('id')->value('id'),
                'geofence_id' => $data['geofence_id'] ?? Geofence::where('is_remote_exempt', false)->orderBy('id')->value('id'),
                'joining_date' => $data['joining_date'] ?? now()->toDateString(),
                'hire_date' => $data['joining_date'] ?? now()->toDateString(),
                'gross_salary' => $data['gross_salary'] ?? null,
                'employee_code' => User::nextEmployeeCode(),
                'login_id' => User::newLoginId(),
            ]);
            // The applicant's own password, already hashed when they registered.
            $user->setRawAttributes([...$user->getAttributes(), 'password' => $registration->getRawOriginal('password')]);
            $user->save();

            $registration->update([
                'status' => 'approved',
                'reviewed_by' => $reviewer->id,
                'reviewed_at' => now(),
                'user_id' => $user->id,
            ]);

            return $user;
        });

        Notifier::user($user->id, 'Welcome to Sapphire Technologies', 'Your registration was approved. Your profile is ready.', 'profile');
        $this->email($registration->fresh(['user']), true);

        return response()->json([
            'request' => $registration->fresh(['department', 'reviewer', 'user'])->toApi(),
            'message' => "{$user->name} is now an employee (Login ID {$user->login_id}). They can sign in with their own password.",
        ]);
    }

    public function reject(Request $request, RegistrationRequest $registration)
    {
        abort_if($registration->status !== 'pending', 422, 'This request has already been reviewed.');
        $data = $request->validate(['reason' => ['nullable', 'string', 'max:500']]);

        $registration->update([
            'status' => 'rejected',
            'rejection_reason' => $data['reason'] ?? null,
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);
        $this->email($registration, false);

        return response()->json([
            'request' => $registration->fresh(['department', 'reviewer', 'user'])->toApi(),
            'message' => 'Registration request rejected.',
        ]);
    }

    private function email(RegistrationRequest $registration, bool $approved): void
    {
        try {
            Mail::to($registration->email, $registration->name)->send(new RegistrationDecision($registration, $approved));
            Log::warning('Registration '.($approved ? 'approval' : 'rejection').' emailed to '.$registration->email.' via '.config('mail.default').'.');
        } catch (\Throwable $e) {
            Log::error('Registration email to '.$registration->email.' FAILED: '.$e->getMessage());
        }
    }
}
