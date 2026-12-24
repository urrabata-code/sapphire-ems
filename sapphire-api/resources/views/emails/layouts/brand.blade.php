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
@endphp
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="light">
<title>{{ $heading }}</title>
</head>
<body style="margin:0;padding:0;background:{{ $page }};">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">{{ $preheader }}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:{{ $page }};">
  <tr>
    <td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">

        {{-- Logo --}}
        <tr>
          <td align="left" style="padding:0 4px 20px 4px;">
            <img src="{{ $message->embed($logoPath) }}" width="160" alt="Sapphire Technologies" style="display:block;width:160px;height:auto;border:0;">
          </td>
        </tr>

        {{-- Card --}}
        <tr>
          <td style="background:#FFFFFF;border:1px solid {{ $border }};border-radius:12px;overflow:hidden;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="background:{{ $headerColor ?? $primary }};padding:22px 28px;">
                  <p style="margin:0;font-family:{{ $font }};font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#C9D2FF;">Sapphire EMS · {{ $kicker }}</p>
                  <h1 style="margin:6px 0 0 0;font-family:{{ $font }};font-size:24px;line-height:30px;font-weight:700;color:#FFFFFF;">{{ $heading }}</h1>
                </td>
              </tr>
              <tr>
                <td style="padding:28px;">
                  @yield('content')
                </td>
              </tr>
            </table>
          </td>
        </tr>

        {{-- Footer --}}
        <tr>
          <td style="padding:20px 4px 0 4px;">
            <p style="margin:0;font-family:{{ $font }};font-size:12px;line-height:18px;color:{{ $muted }};">
              Sapphire Technologies · HR &amp; Employee Management<br>
              This is an automated message; please do not reply.
            </p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>
