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
    $rows = $m['rows'] ?? [];
@endphp

@section('content')
  <p style="margin:0 0 14px 0;font-family:{{ $font }};font-size:16px;line-height:24px;color:{{ $text }};">Hello {{ $recipient->name }},</p>
  @if (! empty($m['intro']))
  <p style="margin:0 0 20px 0;font-family:{{ $font }};font-size:15px;line-height:23px;color:{{ $muted }};">{{ $m['intro'] }}</p>
  @endif

  @if ($rows)
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid {{ $border }};border-radius:10px;">
    @foreach ($rows as $i => [$label, $value])
    <tr>
      <td style="padding:11px 16px;{{ $i ? 'border-top:1px solid '.$border.';' : '' }}font-family:{{ $font }};font-size:13px;line-height:20px;color:{{ $muted }};width:38%;vertical-align:top;">{{ $label }}</td>
      <td style="padding:11px 16px;{{ $i ? 'border-top:1px solid '.$border.';' : '' }}font-family:{{ $font }};font-size:14px;line-height:20px;color:{{ $text }};font-weight:600;vertical-align:top;">{{ $value }}</td>
    </tr>
    @endforeach
  </table>
  @endif

  @if (! empty($m['note']))
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;">
    <tr>
      <td style="background:{{ $tint }};border:1px solid #C9D7F5;border-radius:10px;padding:16px 20px;">
        <p style="margin:0 0 4px 0;font-family:{{ $font }};font-size:12px;letter-spacing:1px;text-transform:uppercase;color:{{ $muted }};">{{ $m['note_label'] ?? 'Note' }}</p>
        <p style="margin:0;font-family:{{ $font }};font-size:15px;line-height:23px;color:{{ $text }};white-space:pre-line;">{{ $m['note'] }}</p>
      </td>
    </tr>
  </table>
  @endif

  @if (! empty($m['outro']))
  <p style="margin:22px 0 0 0;font-family:{{ $font }};font-size:14px;line-height:22px;color:{{ $muted }};">{{ $m['outro'] }}</p>
  @endif
  @if (! empty($m['optional']))
  <p style="margin:18px 0 0 0;font-family:{{ $font }};font-size:12px;line-height:18px;color:{{ $muted }};">You can turn these emails off in Sapphire EMS → My Profile → Email notifications.</p>
  @endif
@endsection
