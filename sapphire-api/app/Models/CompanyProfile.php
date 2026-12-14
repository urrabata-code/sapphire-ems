<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CompanyProfile extends Model
{
    protected $fillable = [
        'name', 'description', 'registration_no', 'primary_office', 'work_domain',
        'payroll_cycle', 'work_week', 'standard_shift', 'cover_image_url', 'is_verified',
    ];

    protected function casts(): array
    {
        return ['is_verified' => 'boolean'];
    }

    public static function current(): self
    {
        return static::query()->first() ?? static::create(['name' => 'Sapphire Technologies']);
    }
}
