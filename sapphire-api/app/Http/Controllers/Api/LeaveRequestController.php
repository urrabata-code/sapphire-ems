<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use App\Services\Base64Upload;
use App\Services\LeaveService;
use App\Services\LeaveMail;
use App\Services\Notifier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class LeaveRequestController extends Controller
{
    private function rules(): array
    {
        return [
            'leave_type_id' => ['required', Rule::exists('leave_types', 'id')->where('is_active', true)],
            'duration_type' => ['required', Rule::in(['full', 'first_half', 'second_half'])],
            'start_date' => ['required', 'date_format:Y-m-d'],
            'end_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:start_date'],
            'reason' => ['nullable', 'string', 'max:1000'],
            'backup_user_id' => ['nullable', 'exists:users,id'],
            'emergency_contact' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+\-\s()]+$/'],
            'document' => ['nullable', 'array'],
            'document.data' => ['required_with:document', 'string'],
            'document.name' => ['nullable', 'string', 'max:191'],
        ];
    }

    private function denySuperAdmin(Request $request): void
    {
        abort_if($request->user()->isSuperAdmin(), 403, 'Super Admin accounts do not take leave.');
    }

    public function balances(Request $request)
    {
        return response()->json(['balances' => LeaveService::balances($request->user())]);
    }

    public function preview(Request $request)
    {
        $this->denySuperAdmin($request);
        $data = $request->validate($this->rules());
        $data['has_document'] = ! empty($data['document']) || $request->boolean('has_document');

        return response()->json(LeaveService::evaluate($request->user(), $data));
    }

    public function mine(Request $request)
    {
        $rows = LeaveRequest::with(['leaveType', 'user.manager', 'decider', 'backup', 'approverUser'])
            ->where('user_id', $request->user()->id)
            ->orderByDesc('start_date')->limit(200)->get()->map(fn ($r) => $r->toApi($request->user()));

        return response()->json(['requests' => $rows]);
    }

    public function store(Request $request)
    {
        $this->denySuperAdmin($request);
        $user = $request->user();
        $data = $request->validate($this->rules());
        if (blank($data['reason'] ?? null)) {
            throw ValidationException::withMessages(['reason' => 'Please give a reason for your leave request.']);
        }
        if (! empty($data['backup_user_id']) && (int) $data['backup_user_id'] === $user->id) {
            throw ValidationException::withMessages(['backup_user_id' => 'Choose a colleague other than yourself.']);
        }
        $data['has_document'] = ! empty($data['document']);

        $eval = LeaveService::evaluate($user, $data);
        if (! $eval['ok']) {
            $failed = collect($eval['checks'])->where('ok', false)->pluck('label')->all();
            throw ValidationException::withMessages(['policy' => $failed]);
        }

        $doc = null;
        if (! empty($data['document'])) {
            $doc = Base64Upload::store($data['document'], 'local', 'leave/'.$user->id, Base64Upload::DOC_MIMES, 5 * 1048576, 'document');
        }

        [$approverRole, $approverId] = LeaveService::route($user, \App\Models\LeaveType::find($data['leave_type_id']));

        $leave = LeaveRequest::create([
            'user_id' => $user->id,
            'leave_type_id' => $data['leave_type_id'],
            'duration_type' => $eval['duration_type'],
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'days' => $eval['days'],
            'reason' => $data['reason'],
            'backup_user_id' => $data['backup_user_id'] ?? null,
            'emergency_contact' => $data['emergency_contact'] ?? null,
            'document_path' => $doc['path'] ?? null,
            'document_name' => $doc['name'] ?? null,
            'policy_check' => $eval['summary'],
            'approver_role' => $approverRole,
            'approver_id' => $approverId,
            'status' => 'pending',
        ]);

        $label = "{$user->name} requested {$eval['days']} day(s) of {$eval['leave_type']['name']}";
        // In-app notification (shown as a Windows / browser pop-up by the apps) + email, to everyone who can approve it.
        foreach (LeaveMail::approversFor($leave) as $approver) {
            Notifier::user($approver->id, 'Leave request needs your approval', $label, $approver->isTeamLead() ? 'team' : 'leave');
        }
        LeaveMail::newRequest($leave);

        return response()->json(['request' => $leave->toApi($user), 'message' => 'Leave request sent to '.$leave->approverLabel().' for approval.'], 201);
    }

    public function cancel(Request $request, LeaveRequest $leaveRequest)
    {
        abort_unless((int) $leaveRequest->user_id === (int) $request->user()->id, 403);
        abort_unless($leaveRequest->status === 'pending', 422, 'Only pending requests can be cancelled.');
        $leaveRequest->update(['status' => 'cancelled']);
        $who = $request->user();
        Notifier::send(LeaveMail::approversFor($leaveRequest), 'Leave request withdrawn',
            "{$who->name} withdrew their {$leaveRequest->leaveType->name} request (".$leaveRequest->start_date->format('d M').($leaveRequest->end_date->isSameDay($leaveRequest->start_date) ? '' : ' – '.$leaveRequest->end_date->format('d M')).'). No action needed.',
            'leave');

        return response()->json(['request' => $leaveRequest->toApi($request->user()), 'message' => 'Leave request cancelled.']);
    }

    public function index(Request $request)
    {
        $viewer = $request->user();
        $status = $request->query('status');
        $rows = LeaveRequest::with(['leaveType', 'user.manager', 'user.department', 'decider', 'backup', 'approverUser'])
            ->when($status && $status !== 'all', fn ($q) => $q->where('status', $status))
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
            ->orderByDesc('created_at')
            ->limit(300)->get()->map(fn ($r) => $r->toApi($viewer));

        return response()->json(['requests' => $rows]);
    }

    /** Team Lead queue: requests routed to me plus my direct reports' history. */
    public function team(Request $request)
    {
        $viewer = $request->user();
        $status = $request->query('status');
        $reportIds = $viewer->directReports()->pluck('id');

        $rows = LeaveRequest::with(['leaveType', 'user.manager', 'user.department', 'decider', 'backup', 'approverUser'])
            ->where(fn ($q) => $q->where('approver_id', $viewer->id)->orWhereIn('user_id', $reportIds))
            ->when($status && $status !== 'all', fn ($q) => $q->where('status', $status))
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
            ->orderByDesc('created_at')
            ->limit(300)->get()->map(fn ($r) => $r->toApi($viewer));

        return response()->json(['requests' => $rows]);
    }

    private function decide(Request $request, LeaveRequest $leaveRequest, string $status)
    {
        abort_unless($leaveRequest->status === 'pending', 422, 'This request has already been decided.');
        abort_if((int) $leaveRequest->user_id === (int) $request->user()->id, 422, 'You cannot approve or decline your own leave.');
        abort_unless($leaveRequest->canBeDecidedBy($request->user()), 403, 'This request is assigned to '.$leaveRequest->approverLabel().'.');
        $note = $request->validate(['note' => ['nullable', 'string', 'max:191']])['note'] ?? null;

        if ($status === 'approved' && ! in_array($leaveRequest->leaveType->code, LeaveRequest::UNIT_TYPES, true)) {
            $eval = LeaveService::evaluate($leaveRequest->user, [
                'leave_type_id' => $leaveRequest->leave_type_id,
                'duration_type' => $leaveRequest->duration_type,
                'start_date' => $leaveRequest->start_date->toDateString(),
                'end_date' => $leaveRequest->end_date->toDateString(),
                'has_document' => (bool) $leaveRequest->document_path,
            ], $leaveRequest->id);
            $balanceOk = collect($eval['checks'])->firstWhere('key', 'balance')['ok'] ?? true;
            if (! $balanceOk) {
                throw ValidationException::withMessages(['policy' => 'Employee no longer has enough balance for this request.']);
            }
        }

        $leaveRequest->update([
            'status' => $status,
            'decided_by' => $request->user()->id,
            'decided_at' => now(),
            'decision_note' => $note,
        ]);

        if ($status === 'approved') {
            LeaveService::chargeUnits($leaveRequest->fresh(['leaveType', 'user']));
        }

        Notifier::user(
            $leaveRequest->user_id,
            'Leave request '.$status,
            $leaveRequest->leaveType->name.' · '.$leaveRequest->start_date->format('d M').' – '.$leaveRequest->end_date->format('d M Y')
                .' · by '.$request->user()->name.($note ? ($status === 'approved' ? ' · Note: ' : ' · Reason: ').$note : ''),
            'leave'
        );
        LeaveMail::decision($leaveRequest->fresh(['user', 'leaveType', 'decider']));

        return response()->json(['request' => $leaveRequest->fresh()->toApi($request->user()), 'message' => 'Leave request '.$status.'.']);
    }

    public function approve(Request $request, LeaveRequest $leaveRequest)
    {
        return $this->decide($request, $leaveRequest, 'approved');
    }

    public function decline(Request $request, LeaveRequest $leaveRequest)
    {
        return $this->decide($request, $leaveRequest, 'declined');
    }

    public function document(Request $request, LeaveRequest $leaveRequest)
    {
        $viewer = $request->user();
        abort_unless($viewer->isAdmin() || (int) $viewer->id === (int) $leaveRequest->user_id || (int) $viewer->id === (int) $leaveRequest->approver_id, 403);
        abort_unless($leaveRequest->document_path && Storage::disk('local')->exists($leaveRequest->document_path), 404);

        return Storage::disk('local')->download($leaveRequest->document_path, $leaveRequest->document_name ?: 'document');
    }
}
