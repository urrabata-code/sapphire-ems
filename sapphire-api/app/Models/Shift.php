<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Shift extends Model
{
    protected $fillable = ['name', 'start_time', 'end_time'];

    public function toApi(): array
    {
        $s = substr((string) $this->start_time, 0, 5);
        $e = substr((string) $this->end_time, 0, 5);

        return [
            'id' => $this->id,
            'name' => $this->name,
            'start_time' => $s,
            'end_time' => $e,
            'label' => "{$this->name} ({$s} – {$e})",
        ];
    }
}
