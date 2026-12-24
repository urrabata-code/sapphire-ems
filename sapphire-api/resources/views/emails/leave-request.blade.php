@extends('emails.layouts.brand')

@php
    $primary = '#0B2CA8';   // light-primary-container
    $deep = '#001978';      // light-primary
    $page = '#F4F2FD';      // light-surface
    $text = '#1A1B22';      // light-on-surface
    $muted = '#444654';     // light-on-surface-variant
    $border = '#C5C5D6';    // light-outline-variant
    $tint = '#E8F0FE';      // info-container
    $font = "'Instrument Sans', 'Segoe UI', Arial, Helvetica, sans-serif";
    $mono = "'Source Code Pro', Consolas, 'Courier New', monospace";
    $r = $leave;
    $same = $r->start_date->isSameDay($r->end_date);
    $dates = $same ? $r->start_date->format('D, d M Y') : $r->start_date->format('d M').' – '.$r->end_date->format('d M Y');
    $days = rtrim(rtrim(number_format((float) $r->days, 1), '0'), '.');
    $half = $r->duration_type === 'first_half' ? ' (first half)' : ($r->duration_type === 'second_half' ? ' (second half)' : '');
    $rows = [
        ['Employee', $r->user->name.' ('.$r->user->employee_code.')'.($r->user->department ? ' · '.$r->user->department->name : '')],
        ['Leave type', $r->leaveType->name],
        ['Dates', $dates.$half],
        ['Working days', $days],
    ];
    if ($kind === 'new') {
        $rows[] = ['Reason', $r->reason ?: '—'];
        if ($r->policy_check) $rows[] = ['Policy check', $r->policy_check];
        if ($r->document_path) $rows[] = ['Document', 'Attached ('.$r->document_name.')'];
    } else {
        $rows[] = [$kind === 'approved' ? 'Approved by' : 'Declined by', $r->decider?->name ?? '—'];
        if ((float) $r->annual_days_charged > 0) $rows[] = ['Annual leave used', rtrim(rtrim(number_format((float) $r->annual_days_charged, 1), '0'), '.').' day(s) (Work From Home / Half Day rule)'];
        if ((float) $r->salary_days_charged > 0) $rows[] = ['Salary deduction', rtrim(rtrim(number_format((float) $r->salary_days_charged, 1), '0'), '.').' day(s) (no annual leave left)'];
    }
@endphp

@section('content')
  <p style="margin:0 0 14px 0;font-family:{{ $font }};font-size:16px;line-height:24px;color:{{ $text }};">Hello {{ $recipient->name }},</p>
  <p style="margin:0 0 20px 0;font-family:{{ $font }};font-size:15px;line-height:23px;color:{{ $muted }};">
    @if ($kind === 'new')
      <strong style="color:{{ $text }};">{{ $r->user->name }}</strong> has requested leave and it is waiting for your approval.
    @elseif ($kind === 'approved')
      Good news — your leave request has been <strong style="color:#1E6B34;">approved</strong>.
    @else
      Your leave request has been <strong style="color:#BA1A1A;">declined</strong>.
    @endif
  </p>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid {{ $border }};border-radius:10px;">
    @foreach ($rows as $i => [$label, $value])
    <tr>
      <td style="padding:11px 16px;{{ $i ? 'border-top:1px solid '.$border.';' : '' }}font-family:{{ $font }};font-size:13px;line-height:20px;color:{{ $muted }};width:38%;vertical-align:top;">{{ $label }}</td>
      <td style="padding:11px 16px;{{ $i ? 'border-top:1px solid '.$border.';' : '' }}font-family:{{ $font }};font-size:14px;line-height:20px;color:{{ $text }};font-weight:600;vertical-align:top;">{{ $value }}</td>
    </tr>
    @endforeach
  </table>

  @if ($kind !== 'new' && $r->decision_note)
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;">
    <tr>
      <td style="background:{{ $tint }};border:1px solid #C9D7F5;border-radius:10px;padding:16px 20px;">
        <p style="margin:0 0 4px 0;font-family:{{ $font }};font-size:12px;letter-spacing:1px;text-transform:uppercase;color:{{ $muted }};">{{ $kind === 'approved' ? 'Note' : 'Reason' }} from {{ $r->decider?->name }}</p>
        <p style="margin:0;font-family:{{ $font }};font-size:15px;line-height:23px;color:{{ $text }};">{{ $r->decision_note }}</p>
      </td>
    </tr>
  </table>
  @endif

  <p style="margin:22px 0 0 0;font-family:{{ $font }};font-size:14px;line-height:22px;color:{{ $muted }};">
    @if ($kind === 'new')
      Open Sapphire EMS → <strong style="color:{{ $text }};">{{ $recipient->isTeamLead() ? 'Team & Approvals' : 'Leave & Policies' }}</strong> to approve or decline it.
    @elseif ($kind === 'approved')
      You can see it under <strong style="color:{{ $text }};">My Leave</strong> in Sapphire EMS.
    @else
      You can see the details under <strong style="color:{{ $text }};">My Leave</strong> in Sapphire EMS, or talk to your approver.
    @endif
  </p>
@endsection
