<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $fillable = [
        'employee_code', 'login_id', 'name', 'email', 'personal_email', 'password', 'role', 'status',
        'phone', 'cnic', 'date_of_birth', 'gender', 'marital_status', 'address', 'department_id',
        'designation', 'employment_type', 'pay_type', 'shift_id', 'geofence_id', 'manager_id',
        'hire_date', 'joining_date', 'gross_salary', 'recurring_allowance', 'bank_name', 'iban', 'avatar_path', 'email_prefs',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'date_of_birth' => 'date',
            'hire_date' => 'date',
            'joining_date' => 'date',
            'last_login_at' => 'datetime',
            'gross_salary' => 'float',
            'recurring_allowance' => 'float',
            'email_prefs' => 'array',
        ];
    }

    public const ROLES = ['superadmin', 'hr_manager', 'team_lead', 'employee'];

    public const ROLE_LABELS = [
        'superadmin' => 'Super Admin',
        'hr_manager' => 'HR Manager',
        'team_lead' => 'Team Lead',
        'employee' => 'Employee',
    ];

    /** Optional email categories default to on; "essential" emails are always sent. */
    public function wantsEmail(string $category): bool
    {
        if (! in_array($category, \App\Services\Notifier::OPTIONAL_EMAILS, true)) {
            return true;
        }

        return (bool) (($this->email_prefs ?? [])[$category] ?? true);
    }

    public function emailPrefs(): array
    {
        return collect(\App\Services\Notifier::OPTIONAL_EMAILS)->mapWithKeys(fn ($c) => [$c => $this->wantsEmail($c)])->all();
    }

    /** Next sequential employee code, e.g. "007". */
    public static function nextEmployeeCode(): string
    {
        $max = (int) self::query()->selectRaw('MAX(CAST(employee_code AS UNSIGNED)) as m')->value('m');

        return str_pad((string) ($max + 1), 3, '0', STR_PAD_LEFT);
    }

    /** A random, unused 5-digit Login ID. */
    public static function newLoginId(): string
    {
        do {
            $id = (string) random_int(10000, 99999);
        } while (self::where('login_id', $id)->exists());

        return $id;
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === 'superadmin';
    }

    public function isHrManager(): bool
    {
        return $this->role === 'hr_manager';
    }

    public function isTeamLead(): bool
    {
        return $this->role === 'team_lead';
    }

    /** HR-level access (Super Admin or HR Manager): directory, payroll, policies, approvals. */
    public function isAdmin(): bool
    {
        return in_array($this->role, ['superadmin', 'hr_manager'], true);
    }

    public function roleLabel(): string
    {
        return self::ROLE_LABELS[$this->role] ?? ucfirst((string) $this->role);
    }

    public function department(): BelongsTo { return $this->belongsTo(Department::class); }
    public function shift(): BelongsTo { return $this->belongsTo(Shift::class); }
    public function geofence(): BelongsTo { return $this->belongsTo(Geofence::class); }
    public function manager(): BelongsTo { return $this->belongsTo(User::class, 'manager_id'); }
    public function directReports(): HasMany { return $this->hasMany(User::class, 'manager_id'); }
    public function leaveRequests(): HasMany { return $this->hasMany(LeaveRequest::class); }
    public function attendances(): HasMany { return $this->hasMany(Attendance::class); }
    public function documents(): HasMany { return $this->hasMany(EmployeeDocument::class); }
    public function assets(): HasMany { return $this->hasMany(Asset::class); }
    public function salaryDeductions(): HasMany { return $this->hasMany(SalaryDeduction::class); }

    public function avatarUrl(): ?string
    {
        return $this->avatar_path ? url('/media/avatar/'.$this->id.'?v='.substr(md5($this->avatar_path), 0, 8)) : null;
    }

    /** Small public card (safe for any authenticated user). */
    public function toCard(): array
    {
        return [
            'id' => $this->id,
            'employee_code' => $this->employee_code,
            'name' => $this->name,
            'designation' => $this->designation,
            'department' => $this->department?->name,
            'avatar_url' => $this->avatarUrl(),
        ];
    }

    /** Full profile. Salary / bank / IDs only when $sensitive is true (admin or self). */
    public function toProfile(bool $sensitive = false): array
    {
        $this->loadMissing(['department', 'shift', 'geofence', 'manager']);

        $data = [
            'id' => $this->id,
            'employee_code' => $this->employee_code,
            'login_id' => $this->login_id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'role_label' => $this->roleLabel(),
            'status' => $this->status,
            'designation' => $this->designation,
            'department_id' => $this->department_id,
            'department' => $this->department?->name,
            'employment_type' => $this->employment_type,
            'pay_type' => $this->pay_type,
            'shift_id' => $this->shift_id,
            'shift' => $this->shift?->toApi(),
            'geofence_id' => $this->geofence_id,
            'geofence' => $this->geofence?->toApi(),
            'manager_id' => $this->manager_id,
            'manager' => $this->manager?->toCard(),
            'direct_reports_count' => $this->directReports()->count(),
            'hire_date' => $this->hire_date?->toDateString(),
            'joining_date' => $this->joining_date?->toDateString(),
            'address' => $this->address,
            'avatar_url' => $this->avatarUrl(),
            'last_login_at' => $this->last_login_at?->toIso8601String(),
        ];

        if ($sensitive) {
            $data += [
                'personal_email' => $this->personal_email,
                'phone' => $this->phone,
                'cnic' => $this->cnic,
                'date_of_birth' => $this->date_of_birth?->toDateString(),
                'gender' => $this->gender,
                'marital_status' => $this->marital_status,
                'gross_salary' => $this->gross_salary,
                'recurring_allowance' => $this->recurring_allowance,
                'bank_name' => $this->bank_name,
                'iban' => $this->iban,
            ];
        }

        return $data;
    }
}
