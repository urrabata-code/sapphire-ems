<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\User;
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
            'send_email' => ['boolean'],
        ];
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules());
        $data['created_by'] = $request->user()->id;
        $data['send_email'] = ! empty($data['notify']) && ! empty($data['send_email']);
        $event = Event::create($data);

        if ($event->notify) {
            $this->announce($event, 'new', $request->user());
        }

        return response()->json(['event' => $event->toApi($request->user()), 'message' => 'Event published.'], 201);
    }

    public function update(Request $request, Event $event)
    {
        $data = $request->validate($this->rules());
        $data['send_email'] = ! empty($data['notify']) && ! empty($data['send_email']);
        $before = $this->snapshot($event);
        $event->update($data);
        $changed = array_keys(array_diff_assoc($this->snapshot($event->fresh()), $before));

        if ($event->notify && $changed) {
            $this->announce($event, 'updated', $request->user(), $changed);
        }

        return response()->json(['event' => $event->toApi($request->user()), 'message' => 'Event updated.'.($event->notify && $changed ? ' Everyone invited was told about the change.' : '')]);
    }

    public function destroy(Request $request, Event $event)
    {
        $tell = $event->notify && $event->event_date->gte(today());
        if ($tell) {
            $this->announce($event, 'cancelled', $request->user());
        }
        $event->delete();

        return response()->json(['message' => 'Event deleted.'.($tell ? ' Everyone invited was told it is cancelled.' : '')]);
    }

    /** What people care about when an event changes. */
    private function snapshot(Event $e): array
    {
        return [
            'title' => $e->title,
            'date' => $e->event_date->toDateString(),
            'time' => substr((string) $e->start_time, 0, 5).'-'.substr((string) $e->end_time, 0, 5),
            'location' => (string) $e->location,
            'attendance' => $e->attendance_impact,
            'details' => (string) $e->description,
        ];
    }

    /** Everyone the event is meant for (same rule as who can see it). */
    private function audienceUsers(Event $e)
    {
        return User::where('status', 'active')->get()->filter(function (User $u) use ($e) {
            if ($e->audience === 'leads') {
                return $u->isAdmin() || $u->directReports()->exists();
            }

            return $this->visibleTo($e, $u);
        });
    }

    /** In-app notification (+ email when the event was published with "Also email") to the event's audience. */
    private function announce(Event $e, string $what, User $by, array $changed = []): void
    {
        $when = $e->event_date->format('D, d M Y');
        $t12 = fn ($t) => \Carbon\Carbon::createFromFormat('H:i', substr((string) $t, 0, 5))->format('g:i A');
        $time = $e->start_time ? $t12($e->start_time).($e->end_time ? ' – '.$t12($e->end_time) : '') : 'All day';
        $impact = ['paused' => 'Office closed — no check-in needed', 'remote' => 'Remote day — check in from anywhere', 'normal' => 'Normal working day'][$e->attendance_impact] ?? '';
        $labels = ['title' => 'title', 'date' => 'date', 'time' => 'time', 'location' => 'location', 'attendance' => 'attendance rule', 'details' => 'details'];
        $changedText = implode(', ', array_map(fn ($k) => $labels[$k], $changed));

        [$title, $intro, $tone] = match ($what) {
            'new' => ['New event: '.$e->title, "{$by->name} has announced a new event.", 'primary'],
            'updated' => ['Event updated: '.$e->title, "{$by->name} changed this event ({$changedText}). Here are the latest details.", 'warning'],
            default => ['Event cancelled: '.$e->title, "{$by->name} has cancelled this event. Please remove it from your plans.", 'error'],
        };
        $body = $when.' · '.$time.($e->location ? ' · '.$e->location : '').($what === 'updated' ? " · Changed: {$changedText}" : '');

        $rows = [['Event', $e->title], ['Type', Event::CATEGORIES[$e->category] ?? $e->category], ['Date', $when], ['Time', $time]];
        if ($e->location) {
            $rows[] = ['Location', $e->location];
        }
        if ($what !== 'cancelled') {
            $rows[] = ['Attendance', $impact];
            if ($e->require_rsvp) {
                $rows[] = ['RSVP', 'Please confirm in Sapphire EMS → Company & Events'];
            }
        }
        $mail = $e->send_email ? [
            'subject' => $title, 'heading' => $title, 'kicker' => 'Company events', 'tone' => $tone,
            'intro' => $intro, 'rows' => $rows,
            'note' => $what !== 'cancelled' ? $e->description : null, 'note_label' => 'Details',
            'outro' => 'See all company events in Sapphire EMS → Company & Events.',
        ] : null;

        Notifier::send($this->audienceUsers($e)->reject(fn ($u) => $u->id === $by->id), $title, $body, 'events', $mail, 'events');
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
