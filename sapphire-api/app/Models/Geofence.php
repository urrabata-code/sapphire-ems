<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Geofence extends Model
{
    protected $fillable = ['name', 'address', 'latitude', 'longitude', 'radius_m', 'grace_minutes', 'is_remote_exempt'];

    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
            'radius_m' => 'integer',
            'grace_minutes' => 'integer',
            'is_remote_exempt' => 'boolean',
        ];
    }

    public function toApi(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'address' => $this->address,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'radius_m' => $this->radius_m,
            'grace_minutes' => $this->grace_minutes,
            'is_remote_exempt' => $this->is_remote_exempt,
            'label' => $this->is_remote_exempt ? "{$this->name} (Policy Override)" : "{$this->name} ({$this->radius_m}m)",
        ];
    }
}
