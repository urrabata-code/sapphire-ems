<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Notifier;
use App\Models\LeaveType;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class LeaveTypeController extends Controller
{
    public function index(Request $request)
    {
        $types = LeaveType::when(! $request->user()->isAdmin(), fn ($q) => $q->where('is_active', true))->orderBy('id')->get();

        return response()->json(['leave_types' => $types]);
    }

    private function rules(?LeaveType $t = null): array
    {
        return [
            'name' => ['required', 'string', 'max:80'],
            'code' => ['nullable', 'string', 'max:30', 'alpha_dash', Rule::unique('leave_types', 'code')->ignore($t?->id)],
            'days_per_year' => ['required', 'integer', 'min:0', 'max:366'],
            'unit_label' => ['nullable', 'string', 'max:20'],
            'is_paid' => ['boolean'],
            'tag_label' => ['nullable', 'string', 'max:30'],
            'description' => ['nullable', 'string', 'max:500'],
            'notice_hours' => ['nullable', 'integer', 'min:0', 'max:2000'],
            'requires_document_after_days' => ['nullable', 'integer', 'min:1', 'max:366'],
            'carry_over_max' => ['nullable', 'integer', 'min:0', 'max:366'],
            'is_active' => ['boolean'],
        ];
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules());
        $data['code'] = $data['code'] ?? Str::slug($data['name'], '_');
        $data['tag_label'] = $data['tag_label'] ?? (($data['is_paid'] ?? true) ? 'Paid' : 'Unpaid');
        $data['unit_label'] = $data['unit_label'] ?? '/ yr';
        $data['notice_hours'] = $data['notice_hours'] ?? 0;
        $data['carry_over_max'] = $data['carry_over_max'] ?? 0;
        $type = LeaveType::create($data);
        $this->announce($type, null);

        return response()->json(['leave_type' => $type, 'message' => 'Leave type added.'], 201);
    }

    public function update(Request $request, LeaveType $leaveType)
    {
        $data = $request->validate($this->rules($leaveType));
        $data['notice_hours'] = $data['notice_hours'] ?? 0;
        $data['carry_over_max'] = $data['carry_over_max'] ?? 0;
        $before = $leaveType->only(['name', 'days_per_year', 'notice_hours', 'requires_document_after_days', 'carry_over_max', 'is_active']);
        $leaveType->update($data);
        $this->announce($leaveType, $before);

        return response()->json(['leave_type' => $leaveType, 'message' => 'Leave policy saved.']);
    }

    /** Tell staff when a leave policy they rely on is added or changes. */
    private function announce(LeaveType $t, ?array $before): void
    {
        $n = fn ($v) => rtrim(rtrim(number_format((float) $v, 1), '0'), '.');
        if ($before === null) {
            $text = "New leave type: {$t->name}".((float) $t->days_per_year > 0 ? " ({$n($t->days_per_year)} days a year)" : '').'.';
        } else {
            $parts = [];
            if ($before['name'] !== $t->name) $parts[] = "renamed to {$t->name}";
            if ((float) $before['days_per_year'] !== (float) $t->days_per_year) $parts[] = "{$n($t->days_per_year)} days a year (was {$n($before['days_per_year'])})";
            if ((int) $before['notice_hours'] !== (int) $t->notice_hours) $parts[] = $t->notice_hours ? "{$t->notice_hours} hours notice needed" : 'no advance notice needed';
            if ((int) $before['requires_document_after_days'] !== (int) $t->requires_document_after_days) $parts[] = $t->requires_document_after_days ? 'medical document for more than '.($t->requires_document_after_days - 1).' days in a row' : 'no document needed';
            if ((float) $before['carry_over_max'] !== (float) $t->carry_over_max) $parts[] = (float) $t->carry_over_max > 0 ? "up to {$n($t->carry_over_max)} unused days carry over" : 'unused days no longer carry over';
            if ((bool) $before['is_active'] !== (bool) $t->is_active) $parts[] = $t->is_active ? 'available again' : 'no longer available';
            if (! $parts) {
                return;
            }
            $text = "{$before['name']}: ".implode('; ', $parts).'.';
        }
        Notifier::send(Notifier::staff(), 'Leave policy updated', $text.' See My Leave for your balance.', 'leave');
    }

    public function destroy(LeaveType $leaveType)
    {
        if (\App\Models\LeaveRequest::where('leave_type_id', $leaveType->id)->exists()) {
            $leaveType->update(['is_active' => false]);

            return response()->json(['message' => 'Leave type has history, so it was archived instead of deleted.']);
        }
        $leaveType->delete();

        return response()->json(['message' => 'Leave type deleted.']);
    }
}
