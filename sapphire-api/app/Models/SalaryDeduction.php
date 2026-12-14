<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SalaryDeduction extends Model
{
    protected $fillable = ['user_id', 'deduction_date', 'month', 'days', 'amount', 'reason'];

    protected function casts(): array
    {
        return ['deduction_date' => 'date', 'days' => 'float', 'amount' => 'float'];
    }

    public function user(): BelongsTo { return $this->belongsTo(User::class); }

    public function toApi(): array
    {
        return [
            'id' => $this->id,
            'user' => $this->relationLoaded('user') ? $this->user?->toCard() : null,
            'deduction_date' => $this->deduction_date->toDateString(),
            'month' => $this->month,
            'days' => $this->days,
            'amount' => $this->amount,
            'reason' => $this->reason,
        ];
    }
}
