<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LeaveType extends Model
{
    protected $fillable = [
        'name', 'code', 'days_per_year', 'unit_label', 'is_paid', 'tag_label', 'description',
        'notice_hours', 'requires_document_after_days', 'carry_over_max', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'days_per_year' => 'integer',
            'is_paid' => 'boolean',
            'notice_hours' => 'integer',
            'requires_document_after_days' => 'integer',
            'carry_over_max' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
