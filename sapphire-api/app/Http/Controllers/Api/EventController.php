<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Services\Notifier;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class EventController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $scope = $request->query('scope', 'upcoming');

        $events = Event::withCount('attendees')
            ->when($scope === 'upcoming', fn ($q) => $q->whereDate('event_date', '>=', today()))
            ->when($scope === 'past', fn ($q) => $q->whereDate('event_date', '<', today()))
            ->orderBy('event_date', $scope === 'past' ? 'desc' : 'asc')
            ->orderBy('start_time')
            ->limit(100)
            ->get()
            ->filter(fn (Event $e) => $user->isAdmin() || $this->visibleTo($e, $user))
            ->map(fn (Event $e) => $e->toApi($user))
            ->values();

        return response()->json(['events' => $events]);
    }

    private function visibleTo(Event $e, $user): bool
    {
        if ($e->audience === 'all') {
            return true;
        }
        if ($e->audience === 'leads') {
            return $user->directReports()->exists();
        }
        if (str_starts_with($e->audience, 'dept:')) {
            return (int) substr($e->audience, 5) === (int) $user->department_id;
        }

        return true;
    }

    private function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:191'],
            'category' => ['required', Rule::in(array_keys(Event::CATEGORIES))],
            'event_date' => ['required', 'date'],
            'start_time' => ['nullable', 'date_format:H:i'],
            'end_time' => ['nullable', 'date_format:H:i', 'after:start_time'],
            'description' => ['nullable', 'string', 'max:3000'],
            'location' => ['nullable', 'string', 'max:191'],
            'audience' => ['required', 'string', 'regex:/^(all|leads|dept:\d+)$/'],
            'attendance_impact' => ['required', Rule::in(['normal', 'paused', 'remote'])],
            'require_rsvp' => ['boolean'],
            'notify' => ['boolean'],
        ];
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules());
        $data['created_by'] = $request->user()->id;
        $event = Event::create($data);

        if ($event->notify) {
            $dept = str_starts_with($event->audience, 'dept:') ? (int) substr($event->audience, 5) : null;
            Notifier::everyone('New event: '.$event->title, $event->event_date->format('d M Y').($event->location ? ' · '.$event->location : ''), 'events', $dept);
        }

        return response()->json(['event' => $event->toApi($request->user()), 'message' => 'Event published.'], 201);
    }

    public function update(Request $request, Event $event)
    {
        $event->update($request->validate($this->rules()));

        return response()->json(['event' => $event->toApi($request->user()), 'message' => 'Event updated.']);
    }

    public function destroy(Event $event)
    {
        $event->delete();

        return response()->json(['message' => 'Event deleted.']);
    }

    public function rsvp(Request $request, Event $event)
    {
        abort_unless($event->require_rsvp, 422, 'This event does not take RSVPs.');
        $event->attendees()->syncWithoutDetaching([$request->user()->id]);

        return response()->json(['event' => $event->toApi($request->user()), 'message' => 'RSVP confirmed.']);
    }

    public function cancelRsvp(Request $request, Event $event)
    {
        $event->attendees()->detach($request->user()->id);

        return response()->json(['event' => $event->toApi($request->user()), 'message' => 'RSVP withdrawn.']);
    }
}
