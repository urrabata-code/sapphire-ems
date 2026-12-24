<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RegistrationRequest extends Model
{
    protected $fillable = [
        'name', 'email', 'password', 'phone', 'cnic', 'date_of_birth', 'gender', 'address',
        'department_id', 'designation', 'status', 'rejection_reason', 'reviewed_by', 'reviewed_at',
        'user_id', 'ip_address',
    ];

    protected $hidden = ['password'];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'date_of_birth' => 'date',
            'reviewed_at' => 'datetime',
        ];
    }

    public function department(): BelongsTo { return $this->belongsTo(Department::class); }
    public function reviewer(): BelongsTo { return $this->belongsTo(User::class, 'reviewed_by'); }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }

    public function toApi(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'cnic' => $this->cnic,
            'date_of_birth' => $this->date_of_birth?->toDateString(),
            'gender' => $this->gender,
            'address' => $this->address,
            'department_id' => $this->department_id,
            'department' => $this->department?->name,
            'designation' => $this->designation,
            'status' => $this->status,
            'rejection_reason' => $this->rejection_reason,
            'reviewed_by' => $this->reviewer?->name,
            'reviewed_at' => $this->reviewed_at?->toIso8601String(),
            'user_id' => $this->user_id,
            'employee_code' => $this->user?->employee_code,
            'login_id' => $this->user?->login_id,
            'submitted_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
