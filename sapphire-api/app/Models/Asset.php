<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Asset extends Model
{
    protected $fillable = ['user_id', 'name', 'asset_tag', 'status', 'assigned_on'];

    protected function casts(): array
    {
        return ['assigned_on' => 'date'];
    }

    public function user(): BelongsTo { return $this->belongsTo(User::class); }

    public function toApi(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'asset_tag' => $this->asset_tag,
            'status' => $this->status,
            'assigned_on' => $this->assigned_on?->toDateString(),
        ];
    }
}
