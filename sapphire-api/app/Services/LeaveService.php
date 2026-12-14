<?php

namespace App\Services;

use App\Models\Event;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\User;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;

class LeaveService
{
    public const PATERNITY_DAYS = 14;

    /** Base yearly entitlement for a user and leave type (before carry-over). */
    public static function quotaFor(User $user, LeaveType $type): float
    {
        if ($type->code === 'parental' && $user->gender !== 'female') {
            return (float) min(self::PATERNITY_DAYS, $type->days_per_year);
        }

        return (float) $type->days_per_year;
    }

    /** Carry-over starts from the year the leave policy was set up in this system. */
    private static function carryStartYear(): int
    {
        $first = LeaveType::query()->min('created_at');

        return $first ? CarbonImmutable::parse($first)->year : (int) now()->year;
    }

    /**
     * Who approves a request:
     *  - Sick leave of an employee whose line manager is a Team Lead → that Team Lead
     *  - Team Lead's own leave (and every other employee leave) → HR Manager
     *  - HR Manager's / Super Admin's own leave → Super Admin
     *
     * @return array{0:string,1:?int}
     */
    public static function route(User $user, LeaveType $type): array
    {
        if ($user->isSuperAdmin() || $user->isHrManager()) {
            return ['superadmin', null];
        }
        if ($user->isTeamLead()) {
            return ['hr', null];
        }
        if ($type->code === 'sick') {
            $lead = $user->manager;
            if ($lead && $lead->isTeamLead() && $lead->status === 'active') {
                return ['team_lead', $lead->id];
            }
        }

        return ['hr', null];
    }

    public static function approverLabel(User $user, LeaveType $type): string
    {
        [$role, $id] = self::route($user, $type);
        if ($id) {
            $lead = User::find($id);

            return "{$lead->name} ({$lead->employee_code}) · Team Lead";
        }

        return LeaveRequest::APPROVER_LABELS[$role];
    }

    public static function balances(User $user, ?int $year = null): array
    {
        $year ??= (int) now()->year;
        if ($user->isSuperAdmin()) {
            return []; // Super Admin has no leave entitlement
        }
        $types = LeaveType::where('is_active', true)->orderBy('id')->get();

        $rows = LeaveRequest::where('user_id', $user->id)
            ->whereIn('status', ['approved', 'pending'])
            ->selectRaw('leave_type_id, status, YEAR(start_date) as yr, SUM(days) as total')
            ->groupByRaw('leave_type_id, status, YEAR(start_date)')
            ->get();

        $usedIn = fn (int $typeId, int $y, string $status) => (float) $rows
            ->filter(fn ($r) => (int) $r->leave_type_id === $typeId && (int) $r->yr === $y && $r->status === $status)
            ->sum('total');

        $startYear = self::carryStartYear();
        $joined = ($user->joining_date ?? $user->hire_date ?? $user->created_at)?->year ?? $year;

        return $types->map(function (LeaveType $t) use ($user, $year, $usedIn, $startYear, $joined) {
            $base = self::quotaFor($user, $t);

            $carried = 0.0;
            if ($t->carry_over_max > 0) {
                for ($y = max($startYear, (int) $joined); $y < $year; $y++) {
                    $available = $base + $carried;
                    $carried = min((float) $t->carry_over_max, max(0.0, $available - $usedIn($t->id, $y, 'approved')));
                }
            }

            $quota = $base + $carried;
            $approved = $usedIn($t->id, $year, 'approved');
            $pending = $usedIn($t->id, $year, 'pending');

            return [
                'leave_type_id' => $t->id,
                'code' => $t->code,
                'name' => $t->name,
                'tag_label' => $t->tag_label,
                'description' => $t->description,
                'notice_hours' => $t->notice_hours,
                'requires_document_after_days' => $t->requires_document_after_days,
                'base_quota' => $base,
                'carried_over' => $carried,
                'quota' => $quota,
                'used' => $approved,
                'pending' => $pending,
                'remaining' => max(0, $quota - $approved),
                'available' => max(0, $quota - $approved - $pending),
            ];
        })->values()->all();
    }

    /** Holiday dates (office closed) between two dates. */
    public static function holidays(CarbonImmutable $from, CarbonImmutable $to): array
    {
        return Event::where('category', 'holiday')
            ->whereBetween('event_date', [$from->toDateString(), $to->toDateString()])
            ->pluck('event_date')
            ->map(fn ($d) => CarbonImmutable::parse($d)->toDateString())
            ->all();
    }

    public static function workingDays(string $start, string $end, string $durationType = 'full'): array
    {
        $from = CarbonImmutable::parse($start)->startOfDay();
        $to = CarbonImmutable::parse($end)->startOfDay();
        $holidays = self::holidays($from, $to);
        $excluded = [];
        $days = 0;

        foreach (CarbonPeriod::create($from, $to) as $day) {
            if ($day->isWeekend() || in_array($day->toDateString(), $holidays, true)) {
                $excluded[] = $day->toDateString();
                continue;
            }
            $days++;
        }

        if ($durationType !== 'full') {
            $days = $days > 0 ? 0.5 : 0;
        }

        return ['days' => (float) $days, 'excluded' => $excluded];
    }

    /**
     * Run every policy check. Returns ['ok'=>bool, 'days'=>float, 'checks'=>[...], 'summary'=>string, ...].
     */
    public static function evaluate(User $user, array $input, ?int $ignoreRequestId = null): array
    {
        $type = LeaveType::findOrFail($input['leave_type_id']);
        $duration = $input['duration_type'] ?? 'full';
        $calc = self::workingDays($input['start_date'], $input['end_date'], $duration);
        $days = $calc['days'];

        $balance = collect(self::balances($user))->firstWhere('leave_type_id', $type->id);
        $available = (float) ($balance['available'] ?? 0);
        if ($ignoreRequestId) {
            $available += (float) LeaveRequest::whereKey($ignoreRequestId)->where('status', 'pending')->value('days');
        }

        $checks = [];

        $checks[] = $days > 0
            ? ['ok' => true, 'key' => 'days', 'label' => "{$days} working day(s) requested"]
            : ['ok' => false, 'key' => 'days', 'label' => 'Selected dates contain no working days'];

        if ($duration !== 'full' && $input['start_date'] !== $input['end_date']) {
            $checks[] = ['ok' => false, 'key' => 'half_day', 'label' => 'Half-day leave must start and end on the same date'];
        }

        if ($type->notice_hours > 0) {
            $hoursAhead = now()->diffInHours(CarbonImmutable::parse($input['start_date'])->startOfDay(), false);
            $checks[] = $hoursAhead >= $type->notice_hours
                ? ['ok' => true, 'key' => 'notice', 'label' => "{$type->notice_hours}-hour advance notice met"]
                : ['ok' => false, 'key' => 'notice', 'label' => "Requires {$type->notice_hours} hours advance notice"];
        }

        $checks[] = $days <= $available
            ? ['ok' => true, 'key' => 'balance', 'label' => "Sufficient {$type->name} balance"]
            : ['ok' => false, 'key' => 'balance', 'label' => "Insufficient {$type->name} balance ({$available} day(s) available)"];

        // Document rule uses calendar-consecutive days of the absence (e.g. sick > 2 days).
        $calendarDays = CarbonImmutable::parse($input['start_date'])->diffInDays(CarbonImmutable::parse($input['end_date'])) + 1;
        if ($type->requires_document_after_days && $calendarDays >= $type->requires_document_after_days && $duration === 'full') {
            $limit = $type->requires_document_after_days - 1;
            $has = ! empty($input['has_document']);
            $checks[] = $has
                ? ['ok' => true, 'key' => 'document', 'label' => 'Medical / supporting document attached']
                : ['ok' => false, 'key' => 'document', 'label' => "Medical document required for more than {$limit} consecutive days"];
        }

        $overlap = LeaveRequest::where('user_id', $user->id)
            ->whereIn('status', ['pending', 'approved'])
            ->when($ignoreRequestId, fn ($q) => $q->whereKeyNot($ignoreRequestId))
            ->whereDate('start_date', '<=', $input['end_date'])
            ->whereDate('end_date', '>=', $input['start_date'])
            ->exists();
        if ($overlap) {
            $checks[] = ['ok' => false, 'key' => 'overlap', 'label' => 'Overlaps an existing leave request'];
        }

        $ok = collect($checks)->every(fn ($c) => $c['ok']);
        $summaryParts = [];
        if ($type->notice_hours > 0) {
            $summaryParts[] = "{$type->notice_hours}h notice met";
        } elseif ($type->requires_document_after_days) {
            $summaryParts[] = $calendarDays >= $type->requires_document_after_days ? 'Medical document attached' : 'No document needed';
        }
        $summaryParts[] = 'Balance OK';

        return [
            'ok' => $ok,
            'leave_type' => ['id' => $type->id, 'name' => $type->name, 'code' => $type->code],
            'days' => $days,
            'excluded_dates' => $calc['excluded'],
            'available' => $available,
            'remaining_after' => max(0, $available - $days),
            'checks' => $checks,
            'summary' => implode(' · ', $summaryParts),
            'approver_label' => self::approverLabel($user, $type),
        ];
    }
}
