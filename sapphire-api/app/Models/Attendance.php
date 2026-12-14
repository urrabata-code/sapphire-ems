<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    protected $fillable = [
        'user_id', 'work_date', 'geofence_id', 'check_in_at', 'check_in_lat', 'check_in_lng', 'check_in_distance_m',
        'check_out_at', 'check_out_lat', 'check_out_lng', 'check_out_distance_m', 'status', 'late_minutes', 'salary_deduction_id', 'early_leave', 'early_minutes',
    ];

    protected function casts(): array
    {
        return [
            'work_date' => 'date',
            'check_in_at' => 'datetime',
            'check_out_at' => 'datetime',
            'check_in_lat' => 'float',
            'check_in_lng' => 'float',
            'check_out_lat' => 'float',
            'check_out_lng' => 'float',
            'early_leave' => 'boolean',
        ];
    }

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function geofence(): BelongsTo { return $this->belongsTo(Geofence::class); }

    public function toApi(): array
    {
        return [
            'id' => $this->id,
            'user' => $this->relationLoaded('user') ? $this->user?->toCard() : null,
            'work_date' => $this->work_date->toDateString(),
            'check_in_at' => $this->check_in_at?->toIso8601String(),
            'check_in_lat' => $this->check_in_lat,
            'check_in_lng' => $this->check_in_lng,
            'check_in_distance_m' => $this->check_in_distance_m,
            'check_out_at' => $this->check_out_at?->toIso8601String(),
            'check_out_distance_m' => $this->check_out_distance_m,
            'status' => $this->status,
            'late_minutes' => $this->late_minutes,
            'salary_deducted' => (bool) $this->salary_deduction_id,
            'early_leave' => (bool) $this->early_leave,
            'early_minutes' => (int) $this->early_minutes,
            'geofence' => $this->geofence?->name,
        ];
    }
}
