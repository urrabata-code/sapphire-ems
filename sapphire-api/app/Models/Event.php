<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Event extends Model
{
    public const CATEGORIES = ['all_hands' => 'All Hands', 'training' => 'Training', 'holiday' => 'Office Closed', 'offsite' => 'Team Offsite'];

    protected $fillable = [
        'title', 'category', 'event_date', 'start_time', 'end_time', 'description', 'location',
        'audience', 'attendance_impact', 'require_rsvp', 'notify', 'send_email', 'created_by',
    ];

    protected function casts(): array
    {
        return ['event_date' => 'date', 'require_rsvp' => 'boolean', 'notify' => 'boolean'];
    }

    public function attendees(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'event_rsvps')->withTimestamps();
    }

    public function toApi(?User $viewer = null): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'category' => $this->category,
            'category_label' => self::CATEGORIES[$this->category] ?? $this->category,
            'event_date' => $this->event_date->toDateString(),
            'start_time' => $this->start_time ? substr($this->start_time, 0, 5) : null,
            'end_time' => $this->end_time ? substr($this->end_time, 0, 5) : null,
            'description' => $this->description,
            'location' => $this->location,
            'audience' => $this->audience,
            'attendance_impact' => $this->attendance_impact,
            'require_rsvp' => $this->require_rsvp,
            'notify' => $this->notify,
            'send_email' => (bool) $this->send_email,
            'rsvp_count' => $this->attendees_count ?? $this->attendees()->count(),
            'my_rsvp' => $viewer ? $this->attendees()->whereKey($viewer->id)->exists() : false,
        ];
    }
}
