<?php

namespace App\Services;

use App\Models\Attendance;
use App\Models\Event;
use App\Models\LeaveAdjustment;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\SalaryDeduction;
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

        $charged = (float) LeaveRequest::where('user_id', $user->id)->where('status', 'approved')
            ->whereYear('start_date', $year)->sum('annual_days_charged');
        $unitRows = LeaveRequest::with('leaveType')->where('user_id', $user->id)->whereYear('start_date', $year)
            ->whereIn('status', ['approved', 'pending'])
            ->whereHas('leaveType', fn ($q) => $q->whereIn('code', LeaveRequest::UNIT_TYPES))->get();
        $unitsApproved = (float) $unitRows->where('status', 'approved')->sum(fn ($r) => LeaveRequest::unitsFor($r->leaveType->code, $r->days));
        $unitsPending = (float) $unitRows->where('status', 'pending')->sum(fn ($r) => LeaveRequest::unitsFor($r->leaveType->code, $r->days));
        $salaryCharged = (float) $unitRows->where('status', 'approved')->sum('salary_days_charged');

        $startYear = self::carryStartYear();
        $joined = ($user->joining_date ?? $user->hire_date ?? $user->created_at)?->year ?? $year;
        $adjustments = LeaveAdjustment::where('user_id', $user->id)->orderBy('year')->orderBy('id')->get();

        return $types->map(function (LeaveType $t) use ($user, $year, $usedIn, $startYear, $joined, $charged, $unitRows, $unitsApproved, $unitsPending, $salaryCharged, $adjustments) {
            if (in_array($t->code, LeaveRequest::UNIT_TYPES, true)) {
                $mine = $unitRows->filter(fn ($r) => $r->leave_type_id === $t->id);

                return [
                    'leave_type_id' => $t->id,
                    'code' => $t->code,
                    'name' => $t->name,
                    'tag_label' => $t->tag_label,
                    'description' => $t->description,
                    'notice_hours' => 0,
                    'requires_document_after_days' => null,
                    'is_unit' => true,
                    'used' => (float) $mine->where('status', 'approved')->sum('days'),
                    'pending' => (float) $mine->where('status', 'pending')->sum('days'),
                    'units_used' => (float) $mine->where('status', 'approved')->sum(fn ($r) => LeaveRequest::unitsFor($t->code, $r->days)),
                    'combined_units' => $unitsApproved,
                    'combined_pending_units' => $unitsPending,
                    'annual_days_charged' => $charged,
                    'salary_days_charged' => $salaryCharged,
                    'quota' => null, 'remaining' => null, 'available' => null, 'base_quota' => null, 'carried_over' => 0,
                ];
            }
            $policy = self::quotaFor($user, $t);
            $entitlement = fn (int $y) => self::entitlementFor($adjustments, $t->id, $y, $policy);
            ['allowance' => $base, 'custom' => $custom, 'adjusted' => $adjusted] = $entitlement($year);

            $carried = 0.0;
            if ($t->carry_over_max > 0) {
                for ($y = max($startYear, (int) $joined); $y < $year; $y++) {
                    $e = $entitlement($y);
                    $available = max(0.0, $e['allowance'] + $e['adjusted']) + $carried;
                    $carried = min((float) $t->carry_over_max, max(0.0, $available - $usedIn($t->id, $y, 'approved')));
                }
            }

            $quota = max(0.0, $base + $adjusted) + $carried;
            $approved = $usedIn($t->id, $year, 'approved');
            $pending = $usedIn($t->id, $year, 'pending');
            $fromUnits = $t->code === 'annual' ? $charged : 0.0;
            $approved += $fromUnits;

            return [
                'leave_type_id' => $t->id,
                'code' => $t->code,
                'name' => $t->name,
                'tag_label' => $t->tag_label,
                'description' => $t->description,
                'notice_hours' => $t->notice_hours,
                'requires_document_after_days' => $t->requires_document_after_days,
                'base_quota' => $base,
                'policy_quota' => $policy,
                'custom_allowance' => $custom,
                'adjusted' => $adjusted,
                'carried_over' => $carried,
                'is_unit' => false,
                'used_by_wfh_half_day' => $fromUnits,
                'quota' => $quota,
                'used' => $approved,
                'pending' => $pending,
                'remaining' => max(0, $quota - $approved),
                'available' => max(0, $quota - $approved - $pending),
            ];
        })->values()->all();
    }

    /**
     * Allowance for one leave type and year after HR changes for this employee:
     * the latest custom allowance that started on or before $year (else the policy), plus that year's +/- days.
     *
     * @return array{allowance: float, custom: bool, adjusted: float}
     */
    public static function entitlementFor($adjustments, int $typeId, int $year, float $policy): array
    {
        $mine = $adjustments->where('leave_type_id', $typeId);
        $set = $mine->where('kind', 'allowance')->filter(fn ($a) => $a->year <= $year)->sortBy([['year', 'asc'], ['id', 'asc']])->last();
        $custom = $set !== null && $set->days !== null;

        return [
            'allowance' => $custom ? (float) $set->days : $policy,
            'custom' => $custom,
            'adjusted' => (float) $mine->where('kind', 'adjust')->where('year', $year)->sum('days'),
        ];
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
        $isUnit = in_array($type->code, LeaveRequest::UNIT_TYPES, true);
        $duration = $input['duration_type'] ?? 'full';
        if ($type->code !== 'half_day' && $duration !== 'full') {
            $duration = 'full'; // half days have their own leave type now
        }
        $calc = self::workingDays($input['start_date'], $input['end_date'], $type->code === 'half_day' && $duration === 'full' ? 'first_half' : $duration);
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

        if ($type->code === 'half_day') {
            if ($duration === 'full') {
                $checks[] = ['ok' => false, 'key' => 'half_day', 'label' => 'Choose the first or second half of the day'];
            }
            if ($input['start_date'] !== $input['end_date']) {
                $checks[] = ['ok' => false, 'key' => 'half_day', 'label' => 'A half day must start and end on the same date'];
            }
        }

        // Advance notice is no longer required (policy change, Dec 2026): leave_types.notice_hours is ignored.

        // Past days (e.g. a missed day turned into Annual Leave) can be requested only within the current month.
        $today = CarbonImmutable::today();
        $start = CarbonImmutable::parse($input['start_date']);
        if ($start->lt($today)) {
            $monthStart = $today->startOfMonth();
            if ($start->lt($monthStart)) {
                $checks[] = ['ok' => false, 'key' => 'past', 'label' => 'Past days can only be requested in the same month (from '.$monthStart->format('d M').' onward)'];
            } else {
                $checks[] = ['ok' => true, 'key' => 'past', 'label' => 'Past day(s) within this month'];
            }
        }
        // A full-day leave can only cover days the employee did not check in.
        if (in_array($type->code, ['annual', 'sick'], true) && $start->lte($today)) {
            $lastDay = CarbonImmutable::parse($input['end_date'])->min($today);
            $checkedIn = Attendance::where('user_id', $user->id)->whereNotNull('check_in_at')
                ->whereDate('work_date', '>=', $start->toDateString())->whereDate('work_date', '<=', $lastDay->toDateString())
                ->orderBy('work_date')->pluck('work_date')
                ->map(fn ($d) => CarbonImmutable::parse($d)->format('d M'))->unique()->values();
            if ($checkedIn->isNotEmpty()) {
                $checks[] = ['ok' => false, 'key' => 'attended', 'label' => 'You checked in on '.$checkedIn->implode(', ').' — leave can only cover days you missed'];
            }
        }

        $conversion = null;
        if ($isUnit) {
            $conversion = self::previewConversion($user, $type, $days, $ignoreRequestId);
            $checks[] = ['ok' => true, 'key' => 'units', 'label' => $conversion['label']];
        } else {
            $checks[] = $days <= $available
                ? ['ok' => true, 'key' => 'balance', 'label' => "Sufficient {$type->name} balance"]
                : ['ok' => false, 'key' => 'balance', 'label' => "Insufficient {$type->name} balance ({$available} day(s) available)"];
        }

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
        if ($start->lt($today)) {
            $summaryParts[] = 'Past day(s) this month';
        }
        if ($type->requires_document_after_days) {
            $summaryParts[] = $calendarDays >= $type->requires_document_after_days ? 'Medical document attached' : 'No document needed';
        }
        $summaryParts[] = $isUnit ? $conversion['short'] : 'Balance OK';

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
            'is_unit' => $isUnit,
            'duration_type' => $duration,
        ];
    }

    /** Approved WFH + Half Day units for a user in a year (optionally excluding one request). */
    public static function approvedUnits(User $user, int $year, ?int $exceptId = null): float
    {
        return (float) LeaveRequest::with('leaveType')->where('user_id', $user->id)->where('status', 'approved')
            ->whereYear('start_date', $year)
            ->when($exceptId, fn ($q) => $q->whereKeyNot($exceptId))
            ->whereHas('leaveType', fn ($q) => $q->whereIn('code', LeaveRequest::UNIT_TYPES))
            ->get()->sum(fn ($r) => LeaveRequest::unitsFor($r->leaveType->code, $r->days));
    }

    private static function annualRemaining(User $user): float
    {
        $annual = collect(self::balances($user))->firstWhere('code', 'annual');

        return (float) ($annual['remaining'] ?? 0);
    }

    /** What approving this WFH / Half Day request would cost (shown before submitting). */
    public static function previewConversion(User $user, LeaveType $type, float $days, ?int $ignoreRequestId = null): array
    {
        $units = LeaveRequest::unitsFor($type->code, $days);
        $prev = self::approvedUnits($user, (int) now()->year, $ignoreRequestId);
        $pairs = (int) (floor(($prev + $units) / 2) - floor($prev / 2));
        $toAnnual = (int) min($pairs, floor(self::annualRemaining($user)));
        $toSalary = $pairs - $toAnnual;

        $label = 'Counts as '.($units == 1 ? '1 unit' : "{$units} units").' (you have '.$prev.' approved this year). Every 2 Work From Home / Half Days = 1 Annual Leave day.';
        if ($toAnnual > 0) {
            $label .= " On approval this uses {$toAnnual} Annual Leave day(s).";
        }
        if ($toSalary > 0) {
            $label .= " No Annual Leave left — {$toSalary} day(s) salary will be deducted.";
        }

        return ['label' => $label, 'short' => $toSalary ? "{$toSalary}d salary" : ($toAnnual ? "{$toAnnual}d from annual" : 'Unit recorded'), 'to_annual' => $toAnnual, 'to_salary' => $toSalary];
    }

    /** Called when a WFH / Half Day request is approved: convert completed pairs to annual days or salary. */
    public static function chargeUnits(LeaveRequest $request): void
    {
        $request->loadMissing(['leaveType', 'user']);
        if (! in_array($request->leaveType->code, LeaveRequest::UNIT_TYPES, true)) {
            return;
        }
        $user = $request->user;
        $year = (int) $request->start_date->year;
        $units = LeaveRequest::unitsFor($request->leaveType->code, $request->days);
        $prev = self::approvedUnits($user, $year, $request->id);
        $pairs = (int) (floor(($prev + $units) / 2) - floor($prev / 2));
        if ($pairs <= 0) {
            return;
        }

        $toAnnual = (int) min($pairs, floor(self::annualRemaining($user)));
        $toSalary = $pairs - $toAnnual;
        $request->update(['annual_days_charged' => $toAnnual, 'salary_days_charged' => $toSalary]);

        if ($toSalary > 0) {
            $daily = round(((float) $user->gross_salary) / LateDeductionService::DAYS_PER_MONTH, 2);
            SalaryDeduction::create([
                'user_id' => $user->id,
                'deduction_date' => $request->start_date->toDateString(),
                'month' => $request->start_date->format('Y-m'),
                'days' => $toSalary,
                'amount' => round($daily * $toSalary, 2),
                'reason' => "Work From Home / Half Day with no Annual Leave left ({$request->leaveType->name}, ".$request->start_date->format('d M Y').')',
            ]);
            Notifier::send($user, 'Salary deduction: '.$toSalary.' day', 'Your Work From Home / Half Day was counted against salary because no Annual Leave is left.', 'leave', [
                'subject' => "Salary deduction: {$toSalary} day(s) for Work From Home / Half Day", 'heading' => "{$toSalary} day(s) of salary deducted", 'kicker' => 'Leave', 'tone' => 'error',
                'intro' => 'Every 2 Work From Home / Half Days count as 1 Annual Leave day. You have no Annual Leave left, so this was taken from salary instead.',
                'rows' => [['Request', $request->leaveType->name.' · '.$request->start_date->format('d M Y')], ['Days deducted', (string) $toSalary], ['Amount', 'PKR '.number_format(round($daily * $toSalary, 2))], ['Salary month', $request->start_date->format('F Y')]],
                'outro' => 'Talk to HR if something looks wrong.',
            ]);
        }
    }
}
