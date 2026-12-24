<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LeaveAdjustment;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\User;
use App\Services\LeaveService;
use App\Services\Notifier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** HR Manager / Super Admin: change one employee's leave allowance. Every change is kept as a log entry. */
class LeaveAdjustmentController extends Controller
{
    public function index(User $employee)
    {
        return response()->json([
            'adjustments' => self::history($employee),
            'leave_balances' => LeaveService::balances($employee),
        ]);
    }

    public static function history(User $employee): array
    {
        return LeaveAdjustment::with(['leaveType', 'author'])->where('user_id', $employee->id)
            ->latest('id')->limit(100)->get()->map->toApi()->all();
    }

    public function store(Request $request, User $employee)
    {
        $viewer = $request->user();
        abort_if($employee->isSuperAdmin(), 422, 'Super Admin accounts do not have leave.');
        abort_if($employee->id === $viewer->id, 403, 'You cannot change your own leave. Ask the Super Admin.');
        abort_if($employee->isHrManager() && ! $viewer->isSuperAdmin(), 403, "Only the Super Admin can change an HR Manager's leave.");

        $thisYear = (int) now()->year;
        $data = $request->validate([
            'leave_type_id' => ['required', Rule::exists('leave_types', 'id')->where('is_active', true)->whereNotIn('code', LeaveRequest::UNIT_TYPES)],
            'kind' => ['required', Rule::in(['allowance', 'adjust'])],
            'year' => ['required', 'integer', 'between:'.($thisYear - 1).','.($thisYear + 1)],
            'days' => $request->input('kind') === 'adjust'
                ? ['required', 'numeric', 'between:-365,365', 'not_in:0', 'multiple_of:0.5']
                : ['nullable', 'numeric', 'between:0,365', 'multiple_of:0.5'],
            'reason' => ['required', 'string', 'max:500'],
        ], [
            'leave_type_id.exists' => 'Choose Annual, Sick or another leave type with a yearly allowance.',
            'days.not_in' => 'Enter the number of days to add (e.g. 2) or remove (e.g. -2).',
            'days.multiple_of' => 'Use whole or half days (e.g. 1 or 1.5).',
            'year.between' => 'Choose last year, this year or next year.',
        ]);
        $data['days'] = isset($data['days']) ? (float) $data['days'] : null;
        $type = LeaveType::findOrFail($data['leave_type_id']);

        $adjustment = DB::transaction(function () use ($data, $employee, $viewer, $type, $thisYear) {
            $adjustment = LeaveAdjustment::create([...$data, 'user_id' => $employee->id, 'created_by' => $viewer->id]);

            // The new allowance may not drop below what is already taken or booked.
            foreach (array_unique([$data['year'], $thisYear]) as $y) {
                if ($y < $data['year']) {
                    continue;
                }
                $b = collect(LeaveService::balances($employee, $y))->firstWhere('leave_type_id', $type->id);
                $taken = $b ? (float) $b['used'] + (float) $b['pending'] : 0.0;
                if ($b && $b['quota'] < $taken) {
                    throw ValidationException::withMessages(['days' => "{$employee->name} has already used or booked ".rtrim(rtrim(number_format($taken, 1), '0'), '.')." {$type->name} day(s) in {$y}, so the allowance can't go below that."]);
                }
            }

            return $adjustment;
        });

        $days = rtrim(rtrim(number_format(abs($data['days'] ?? 0.0), 1), '0'), '.');
        $what = match (true) {
            $data['kind'] === 'adjust' && $data['days'] > 0 => "{$days} {$type->name} day(s) added for {$data['year']}",
            $data['kind'] === 'adjust' => "{$days} {$type->name} day(s) removed for {$data['year']}",
            $data['days'] === null => "{$type->name} allowance reset to the company policy from {$data['year']}",
            default => "{$type->name} allowance set to {$days} days a year from {$data['year']}",
        };
        $b = collect(LeaveService::balances($employee))->firstWhere('leave_type_id', $type->id);
        $n = fn ($v) => rtrim(rtrim(number_format((float) $v, 1), '0'), '.');
        Notifier::send($employee, 'Your leave balance was updated', "{$what}. Reason: {$data['reason']}", 'leave', [
            'subject' => "Your {$type->name} balance was updated", 'heading' => 'Your leave balance was updated', 'kicker' => 'Leave',
            'intro' => "{$viewer->name} changed your leave: ".lcfirst($what).'.',
            'rows' => $b ? [['Leave type', $type->name], ['Allowance this year', $n($b['quota']).' days'], ['Left now', $n($b['remaining']).' days']] : [],
            'note' => $data['reason'], 'note_label' => 'Reason',
            'outro' => 'See all your balances under My Leave in Sapphire EMS.',
        ], 'leave');

        return response()->json([
            'message' => ucfirst($what).'.',
            'adjustment' => $adjustment->load(['leaveType', 'author'])->toApi(),
            'adjustments' => self::history($employee),
            'leave_balances' => LeaveService::balances($employee),
        ], 201);
    }
}
