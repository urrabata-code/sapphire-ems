<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Event;
use App\Models\LeaveRequest;
use App\Models\User;
use App\Models\SalaryDeduction;
use App\Services\Geo;
use App\Services\LateDeductionService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AttendanceController extends Controller
{
    /** 'approved' | 'pending' | null — Work From Home request covering today. */
    private function wfhToday(User $user): ?string
    {
        $status = LeaveRequest::where('user_id', $user->id)
            ->whereIn('status', ['approved', 'pending'])
            ->whereDate('start_date', '<=', today())->whereDate('end_date', '>=', today())
            ->whereHas('leaveType', fn ($q) => $q->where('code', 'wfh'))
            ->orderByRaw("CASE WHEN status = 'approved' THEN 0 ELSE 1 END")
            ->value('status');

        return $status ?: null;
    }

    private function todayContext(User $user): array
    {
        $user->loadMissing(['geofence', 'shift']);
        $event = Event::whereDate('event_date', today())->whereIn('attendance_impact', ['paused', 'remote'])->first();

        return [
            'date' => today()->toDateString(),
            'geofence' => $user->geofence?->toApi(),
            'shift' => $user->shift?->toApi(),
            'attendance_mode' => $event?->attendance_impact ?? 'normal',
            'attendance_note' => $event ? $event->title : null,
            'record' => Attendance::with('geofence')->where('user_id', $user->id)->whereDate('work_date', today())->first()?->toApi(),
            'punctuality' => LateDeductionService::summary($user),
            'wfh_today' => $this->wfhToday($user),
        ];
    }

    /** Super Admin is not an attendance-tracked employee. */
    private function denySuperAdmin(User $user): void
    {
        if ($user->isSuperAdmin()) {
            throw ValidationException::withMessages(['attendance' => 'Super Admin accounts do not record attendance.']);
        }
    }

    public function today(Request $request)
    {
        $user = $request->user();
        if ($user->isSuperAdmin()) {
            return response()->json(['date' => today()->toDateString(), 'exempt' => true, 'geofence' => $user->geofence?->toApi(), 'shift' => null, 'attendance_mode' => 'normal', 'attendance_note' => null, 'record' => null, 'punctuality' => null]);
        }

        return response()->json(['exempt' => false] + $this->todayContext($user));
    }

    private function locate(Request $request, User $user): array
    {
        $data = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'accuracy' => ['nullable', 'numeric', 'min:0'],
        ]);

        $zone = $user->geofence;
        $distance = null;
        $inside = false;

        if ($zone && ! $zone->is_remote_exempt && $zone->latitude !== null) {
            $distance = Geo::distanceMeters((float) $data['latitude'], (float) $data['longitude'], $zone->latitude, $zone->longitude);
            $inside = $distance <= $zone->radius_m;
        }

        return [$data, $zone, $distance, $inside];
    }

    public function checkIn(Request $request)
    {
        $user = $request->user()->loadMissing(['geofence', 'shift']);
        $this->denySuperAdmin($user);
        $ctx = $this->todayContext($user);

        if ($ctx['attendance_mode'] === 'paused') {
            throw ValidationException::withMessages(['attendance' => 'Attendance is paused today ('.$ctx['attendance_note'].').']);
        }
        if (! $user->geofence) {
            throw ValidationException::withMessages(['attendance' => 'No geofence work location is assigned to your profile. Contact HR.']);
        }

        [$data, $zone, $distance, $inside] = $this->locate($request, $user);
        $wfh = $ctx['wfh_today'] === 'approved';
        $remote = $zone->is_remote_exempt || $ctx['attendance_mode'] === 'remote' || $wfh;

        $existing = Attendance::where('user_id', $user->id)->whereDate('work_date', today())->first();
        if ($existing && $existing->status !== 'outside') {
            throw ValidationException::withMessages(['attendance' => 'You have already checked in today.']);
        }

        // Company rule: attendance outside the geofence is NOT registered.
        if (! $remote && ! $inside) {
            $where = $distance === null ? 'Your office location is not configured.' : "You are {$distance}m from {$zone->name} (allowed {$zone->radius_m}m).";
            // 'geofence' key lets the apps offer a Work From Home request.
            throw ValidationException::withMessages([
                'geofence' => $where.' Attendance can only be marked inside the office geofence.'
                    .($ctx['wfh_today'] === 'pending' ? ' Your Work From Home request for today is waiting for approval.' : ''),
            ]);
        }

        $now = now();
        $status = $remote ? 'remote' : 'on_time';
        $late = 0;
        if (! $remote && $user->shift) {
            $start = Carbon::parse(today()->toDateString().' '.$user->shift->start_time);
            $graceEnd = $start->copy()->addMinutes($zone->grace_minutes);   // 12:00 + 20 = 12:20
            if ($now->copy()->startOfMinute()->greaterThan($graceEnd)) {   // 12:21 onwards is late
                $status = 'late';
                $late = (int) $start->diffInMinutes($now);
            }
        }

        $attendance = Attendance::updateOrCreate(
            ['user_id' => $user->id, 'work_date' => today()->toDateString()],
            [
                'geofence_id' => $zone->id,
                'check_in_at' => $now,
                'check_in_lat' => $data['latitude'],
                'check_in_lng' => $data['longitude'],
                'check_in_distance_m' => $distance,
                'status' => $status,
                'late_minutes' => $late,
            ]
        );

        $deduction = $status === 'late' ? LateDeductionService::apply($user) : null;
        $streak = LateDeductionService::points($user);

        $message = match ($status) {
            'late' => "Checked in late ({$late} min after shift start, grace ends ".$graceEnd->format('h:i A').').'
                .($deduction ? ' You reached '.LateDeductionService::STREAK.' late points — 1 day salary has been deducted.' : " Late points: {$streak}/".LateDeductionService::STREAK.'.'),
            'remote' => $wfh ? 'Work From Home check-in recorded.' : 'Remote check-in recorded.',
            default => 'Checked in — inside geofence. Have a great day!',
        };

        return response()->json([
            'record' => $attendance->fresh('geofence')->toApi(),
            'message' => $message,
            'inside' => true,
            'deduction' => $deduction?->toApi(),
        ]);
    }

    public function checkOut(Request $request)
    {
        $user = $request->user()->loadMissing(['geofence']);
        $this->denySuperAdmin($user);
        $record = Attendance::where('user_id', $user->id)->whereDate('work_date', today())->first();

        if (! $record || ! $record->check_in_at) {
            throw ValidationException::withMessages(['attendance' => 'You have not checked in today.']);
        }
        if ($record->check_out_at) {
            throw ValidationException::withMessages(['attendance' => 'You have already checked out today.']);
        }

        [$data, $zone, $distance, $inside] = $this->locate($request, $user);
        $remote = $zone?->is_remote_exempt || $this->todayContext($user)['attendance_mode'] === 'remote'
            || $this->wfhToday($user) === 'approved' || $record->status === 'remote';
        if (! $remote && ! $inside) {
            throw ValidationException::withMessages(['attendance' => "You are {$distance}m from {$zone?->name} (allowed {$zone?->radius_m}m). Check-out can only be marked inside the office geofence."]);
        }
        $user->loadMissing('shift');
        $early = 0;
        if ($user->shift) {
            $end = Carbon::parse(today()->toDateString().' '.$user->shift->end_time);
            if (now()->lessThan($end)) {
                $early = (int) ceil(now()->diffInMinutes($end));
            }
        }
        $record->update([
            'early_leave' => $early > 0,
            'early_minutes' => $early,
            'check_out_at' => now(),
            'check_out_lat' => $data['latitude'],
            'check_out_lng' => $data['longitude'],
            'check_out_distance_m' => $distance,
        ]);

        // Late check-in + early check-out = 2 late points.
        $deduction = ($record->status === 'late' && $early > 0) ? LateDeductionService::apply($user) : null;
        $message = $early > 0 ? "Checked out {$early} min before shift end." : 'Checked out. See you tomorrow!';
        if ($deduction) {
            $message .= ' Late arrival + early check-out counts as 2 late points: you reached '.LateDeductionService::STREAK.' points, so 1 day salary has been deducted.';
        } elseif ($early > 0 && $record->status === 'late') {
            $message .= ' Late arrival + early check-out counts as 2 late points ('.LateDeductionService::points($user).'/'.LateDeductionService::STREAK.').';
        }

        return response()->json(['record' => $record->fresh('geofence')->toApi(), 'message' => $message, 'deduction' => $deduction?->toApi()]);
    }

    public function mine(Request $request)
    {
        $month = $request->query('month', now()->format('Y-m'));
        abort_unless(preg_match('/^\d{4}-\d{2}$/', $month), 422, 'Invalid month.');
        $start = Carbon::createFromFormat('Y-m-d', $month.'-01')->startOfMonth();

        $rows = Attendance::with('geofence')->where('user_id', $request->user()->id)
            ->whereBetween('work_date', [$start->toDateString(), $start->copy()->endOfMonth()->toDateString()])
            ->orderByDesc('work_date')->get()->map->toApi();

        return response()->json(['month' => $month, 'records' => $rows, 'missed_days' => $this->missedDays($request->user(), $month, $rows)]);
    }

    /**
     * Working days this month (up to yesterday) with no check-in and no leave — they can still be
     * turned into Annual Leave until the month ends. Only for the current month.
     */
    private function missedDays(User $user, string $month, $rows): array
    {
        if ($month !== now()->format('Y-m') || $user->isSuperAdmin()) {
            return [];
        }
        $from = \Carbon\CarbonImmutable::today()->startOfMonth();
        $joined = $user->joining_date ?? $user->hire_date;
        if ($joined && $joined->gt($from)) {
            $from = \Carbon\CarbonImmutable::parse($joined)->startOfDay();
        }
        $to = \Carbon\CarbonImmutable::yesterday();
        if ($to->lt($from)) {
            return [];
        }
        $attended = collect($rows)->pluck('work_date')->map(fn ($d) => substr((string) $d, 0, 10))->all();
        $closed = \App\Models\Event::whereBetween('event_date', [$from->toDateString(), $to->toDateString()])
            ->where(fn ($q) => $q->where('category', 'holiday')->orWhere('attendance_impact', 'paused'))
            ->get()->filter(fn ($e) => $e->audience === 'all' || $e->audience === 'dept:'.$user->department_id)
            ->map(fn ($e) => $e->event_date->toDateString())->all();
        $leaves = \App\Models\LeaveRequest::where('user_id', $user->id)->whereIn('status', ['pending', 'approved'])
            ->whereDate('start_date', '<=', $to->toDateString())->whereDate('end_date', '>=', $from->toDateString())->get(['start_date', 'end_date']);

        $missed = [];
        foreach (\Carbon\CarbonPeriod::create($from, $to) as $day) {
            $d = $day->toDateString();
            if ($day->isWeekend() || in_array($d, $attended, true) || in_array($d, $closed, true)) {
                continue;
            }
            if ($leaves->contains(fn ($l) => $l->start_date->toDateString() <= $d && $l->end_date->toDateString() >= $d)) {
                continue;
            }
            $missed[] = $d;
        }

        return array_reverse($missed);
    }

    public function daily(Request $request)
    {
        $date = $request->query('date', today()->toDateString());
        abort_unless(strtotime($date), 422, 'Invalid date.');

        $rows = Attendance::with(['user.department', 'geofence'])->whereDate('work_date', $date)
            ->orderBy('check_in_at')->get()->map->toApi();

        $activeCount = User::where('status', 'active')->where('role', '!=', 'superadmin')->count();

        return response()->json([
            'date' => $date,
            'records' => $rows,
            'summary' => [
                'active_employees' => $activeCount,
                'checked_in' => $rows->count(),
                'on_time' => $rows->where('status', 'on_time')->count(),
                'late' => $rows->where('status', 'late')->count(),
                'outside' => $rows->where('status', 'outside')->count(),
                'remote' => $rows->where('status', 'remote')->count(),
                'not_checked_in' => max(0, $activeCount - $rows->count()),
            ],
        ]);
    }

    public function export(Request $request)
    {
        $request->validate(['from' => ['required', 'date'], 'to' => ['required', 'date', 'after_or_equal:from']]);

        $rows = Attendance::with(['user', 'geofence'])
            ->whereBetween('work_date', [$request->query('from'), $request->query('to')])
            ->orderBy('work_date')->orderBy('check_in_at')->get();

        $esc = function ($v) {
            $v = (string) $v;
            if ($v !== '' && in_array($v[0], ['=', '+', '-', '@'], true)) {
                $v = "'".$v; // CSV formula-injection guard
            }

            return '"'.str_replace('"', '""', $v).'"';
        };

        $lines = [implode(',', array_map($esc, ['Date', 'Employee Code', 'Employee', 'Zone', 'Check-In', 'Check-Out', 'Distance (m)', 'Status', 'Late (min)']))];
        foreach ($rows as $r) {
            $lines[] = implode(',', array_map($esc, [
                $r->work_date->toDateString(), $r->user?->employee_code, $r->user?->name, $r->geofence?->name,
                $r->check_in_at?->format('H:i'), $r->check_out_at?->format('H:i'), $r->check_in_distance_m,
                $r->status, $r->late_minutes,
            ]));
        }

        return response()->json([
            'filename' => 'attendance_'.$request->query('from').'_to_'.$request->query('to').'.csv',
            'content' => implode("\r\n", $lines),
        ]);
    }

    /** Late-streak salary deductions. HR sees everyone; others see their own. */
    public function deductions(Request $request)
    {
        $viewer = $request->user();
        $month = $request->query('month', now()->format('Y-m'));
        abort_unless(preg_match('/^\d{4}-\d{2}$/', $month), 422, 'Invalid month.');

        $rows = SalaryDeduction::with('user')
            ->where('month', $month)
            ->when(! $viewer->isAdmin(), fn ($q) => $q->where('user_id', $viewer->id))
            ->orderByDesc('deduction_date')->get();

        return response()->json([
            'month' => $month,
            'deductions' => $rows->map->toApi(),
            'total_days' => (float) $rows->sum('days'),
            'total_amount' => (float) $rows->sum('amount'),
        ]);
    }

    /** Team Lead: direct reports with today's attendance and late streaks. */
    public function team(Request $request)
    {
        $members = $request->user()->directReports()->with(['department', 'geofence'])->where('status', 'active')->orderBy('name')->get();
        $today = Attendance::whereIn('user_id', $members->pluck('id'))->whereDate('work_date', today())->get()->keyBy('user_id');

        return response()->json([
            'date' => today()->toDateString(),
            'members' => $members->map(fn (User $m) => [
                ...$m->toCard(),
                'role_label' => $m->roleLabel(),
                'today' => $today->get($m->id)?->toApi(),
                'late_streak' => LateDeductionService::points($m),
            ])->values(),
        ]);
    }
}
