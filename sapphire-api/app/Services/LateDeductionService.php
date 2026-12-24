<?php

namespace App\Services;

use App\Models\Attendance;
use App\Models\SalaryDeduction;
use App\Models\User;
use Illuminate\Support\Collection;

/**
 * Company rule: 5 late points in a row = 1 day of salary deducted.
 *  - late check-in                         = 1 point
 *  - late check-in + early check-out        = 2 points
 * An on-time (or work-from-home) day resets the count. Days already used for a
 * deduction are not counted again.
 */
class LateDeductionService
{
    public const STREAK = 5;          // points that trigger a deduction
    public const DAYS_PER_MONTH = 30; // daily rate = gross monthly salary / 30

    public static function pointsFor(Attendance $rec): int
    {
        return $rec->status === 'late' ? 1 + ($rec->early_leave ? 1 : 0) : 0;
    }

    /** Late records forming the current, not-yet-deducted streak (newest first). */
    public static function currentStreak(User $user): Collection
    {
        $recent = Attendance::where('user_id', $user->id)
            ->whereIn('status', ['on_time', 'late', 'remote'])
            ->orderByDesc('work_date')
            ->limit(self::STREAK)
            ->get();

        $streak = collect();
        foreach ($recent as $rec) {
            if ($rec->status !== 'late' || $rec->salary_deduction_id) {
                break;
            }
            $streak->push($rec);
        }

        return $streak;
    }

    public static function points(User $user): int
    {
        return (int) self::currentStreak($user)->sum(fn ($r) => self::pointsFor($r));
    }

    /** Call after a late check-in or an early check-out. Creates a deduction at 5 points. */
    public static function apply(User $user): ?SalaryDeduction
    {
        if ($user->isSuperAdmin()) {
            return null;
        }
        $streak = self::currentStreak($user);
        $points = (int) $streak->sum(fn ($r) => self::pointsFor($r));
        if ($points < self::STREAK) {
            if ($points >= self::STREAK - 2) {
                $left = self::STREAK - $points;
                Notifier::send($user, "Late warning: {$points} of ".self::STREAK.' points',
                    "You have {$points} late points in a row. {$left} more ".($left === 1 ? 'point' : 'points').' will deduct 1 day of salary. An on-time check-in resets the count.', 'attendance');
            }

            return null;
        }

        $first = $streak->last()->work_date;
        $last = $streak->first()->work_date;
        $daily = round(((float) $user->gross_salary) / self::DAYS_PER_MONTH, 2);

        $deduction = SalaryDeduction::create([
            'user_id' => $user->id,
            'deduction_date' => $last->toDateString(),
            'month' => $last->format('Y-m'),
            'days' => 1,
            'amount' => $daily,
            'reason' => self::STREAK.' late points ('.$first->format('d M').' – '.$last->format('d M Y').')',
        ]);
        Attendance::whereIn('id', $streak->pluck('id'))->update(['salary_deduction_id' => $deduction->id]);

        Notifier::send($user, 'Salary deduction: 1 day', $deduction->reason, 'attendance', [
            'subject' => 'Salary deduction: 1 day for late check-ins', 'heading' => '1 day of salary deducted', 'kicker' => 'Attendance', 'tone' => 'error',
            'intro' => 'You reached '.self::STREAK.' late points in a row, so 1 day of salary has been deducted under company policy.',
            'rows' => [['Late days', $first->format('d M').' – '.$last->format('d M Y')], ['Days deducted', '1'], ['Amount', 'PKR '.number_format($daily)], ['Salary month', $last->format('F Y')]],
            'note' => 'Late check-in = 1 point; late check-in and early check-out = 2 points. An on-time check-in resets the count. Talk to HR if something looks wrong.',
            'note_label' => 'How points work',
        ]);
        Notifier::hr('Late deduction applied', "{$user->name} ({$user->employee_code}) — ".$deduction->reason, 'attendance');

        return $deduction;
    }

    /** Punctuality summary for a user and month (Y-m). */
    public static function summary(User $user, ?string $month = null): array
    {
        $month ??= now()->format('Y-m');
        $rows = SalaryDeduction::where('user_id', $user->id)->where('month', $month)->orderByDesc('deduction_date')->get();

        return [
            'late_streak' => self::points($user),
            'threshold' => self::STREAK,
            'month' => $month,
            'deducted_days' => (float) $rows->sum('days'),
            'deducted_amount' => (float) $rows->sum('amount'),
            'deductions' => $rows->map->toApi()->values(),
        ];
    }
}
