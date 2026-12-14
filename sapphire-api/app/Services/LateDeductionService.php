<?php

namespace App\Services;

use App\Models\Attendance;
use App\Models\SalaryDeduction;
use App\Models\User;
use Illuminate\Support\Collection;

/**
 * Company rule: 5 consecutive late check-ins = 1 day of salary deducted.
 * "Consecutive" = the employee's consecutive attendance days (an on-time day breaks
 * the streak). Late days that already triggered a deduction are not counted again.
 */
class LateDeductionService
{
    public const STREAK = 5;
    public const DAYS_PER_MONTH = 30; // daily rate = gross monthly salary / 30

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

    /** Call after a late check-in. Creates a deduction when the streak reaches 5. */
    public static function apply(User $user): ?SalaryDeduction
    {
        $streak = self::currentStreak($user);
        if ($streak->count() < self::STREAK) {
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
            'reason' => self::STREAK.' consecutive late check-ins ('.$first->format('d M').' – '.$last->format('d M Y').')',
        ]);
        Attendance::whereIn('id', $streak->pluck('id'))->update(['salary_deduction_id' => $deduction->id]);

        Notifier::user($user->id, 'Salary deduction: 1 day', $deduction->reason, 'attendance');
        Notifier::hr('Late deduction applied', "{$user->name} ({$user->employee_code}) — ".$deduction->reason, 'attendance');

        return $deduction;
    }

    /** Punctuality summary for a user and month (Y-m). */
    public static function summary(User $user, ?string $month = null): array
    {
        $month ??= now()->format('Y-m');
        $rows = SalaryDeduction::where('user_id', $user->id)->where('month', $month)->orderByDesc('deduction_date')->get();

        return [
            'late_streak' => self::currentStreak($user)->count(),
            'threshold' => self::STREAK,
            'month' => $month,
            'deducted_days' => (float) $rows->sum('days'),
            'deducted_amount' => (float) $rows->sum('amount'),
            'deductions' => $rows->map->toApi()->values(),
        ];
    }
}
