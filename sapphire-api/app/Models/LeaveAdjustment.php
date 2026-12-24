<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LeaveAdjustment extends Model
{
    protected $fillable = ['user_id', 'leave_type_id', 'kind', 'year', 'days', 'reason', 'created_by'];

    protected function casts(): array
    {
        return ['days' => 'float', 'year' => 'integer'];
    }

    public function leaveType(): BelongsTo { return $this->belongsTo(LeaveType::class); }
    public function author(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }

    public function toApi(): array
    {
        return [
            'id' => $this->id,
            'leave_type_id' => $this->leave_type_id,
            'leave_type' => $this->leaveType?->name,
            'kind' => $this->kind,
            'year' => $this->year,
            'days' => $this->days,
            'reason' => $this->reason,
            'created_by' => $this->author?->name,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
