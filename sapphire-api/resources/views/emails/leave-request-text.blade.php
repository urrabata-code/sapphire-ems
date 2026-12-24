Hello {{ $recipient->name }},

@if ($kind === 'new')
{{ $leave->user->name }} has requested leave and it is waiting for your approval.
@elseif ($kind === 'approved')
Your leave request has been APPROVED.
@else
Your leave request has been DECLINED.
@endif

Employee: {{ $leave->user->name }} ({{ $leave->user->employee_code }})
Leave type: {{ $leave->leaveType->name }}
Dates: {{ $leave->start_date->format('d M Y') }}{{ $leave->start_date->isSameDay($leave->end_date) ? '' : ' – '.$leave->end_date->format('d M Y') }}
Working days: {{ rtrim(rtrim(number_format((float) $leave->days, 1), '0'), '.') }}
@if ($kind === 'new')
Reason: {{ $leave->reason }}
@else
{{ $kind === 'approved' ? 'Approved' : 'Declined' }} by: {{ $leave->decider?->name }}
@if ($leave->decision_note)
{{ $kind === 'approved' ? 'Note' : 'Reason' }}: {{ $leave->decision_note }}
@endif
@endif

Open Sapphire EMS to see the details.

Sapphire Technologies · HR & Employee Management
