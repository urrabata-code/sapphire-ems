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
<title>Reset your Sapphire EMS password</title>
</head>
<body style="margin:0;padding:0;background:{{ $page }};">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">Your password reset code is {{ $code }}. It expires in {{ $minutes }} minutes.</span>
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
                <td style="background:{{ $primary }};padding:22px 28px;">
                  <p style="margin:0;font-family:{{ $font }};font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#C9D2FF;">Sapphire EMS · Account security</p>
                  <h1 style="margin:6px 0 0 0;font-family:{{ $font }};font-size:24px;line-height:30px;font-weight:700;color:#FFFFFF;">Reset your password</h1>
                </td>
              </tr>
              <tr>
                <td style="padding:28px;">
                  <p style="margin:0 0 14px 0;font-family:{{ $font }};font-size:16px;line-height:24px;color:{{ $text }};">Hello {{ $user->name }},</p>
                  <p style="margin:0 0 22px 0;font-family:{{ $font }};font-size:15px;line-height:23px;color:{{ $muted }};">
                    We received a request to reset the password for your Sapphire EMS account. Enter this code in the app to choose a new password:
                  </p>

                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td align="center" style="background:{{ $tint }};border:1px solid #C9D7F5;border-radius:10px;padding:20px 12px;">
                        <p style="margin:0 0 6px 0;font-family:{{ $font }};font-size:12px;letter-spacing:1px;text-transform:uppercase;color:{{ $muted }};">Your reset code</p>
                        <p style="margin:0;font-family:{{ $mono }};font-size:36px;line-height:42px;font-weight:700;letter-spacing:10px;color:{{ $deep }};">{{ $code }}</p>
                      </td>
                    </tr>
                  </table>

                  <p style="margin:22px 0 0 0;font-family:{{ $font }};font-size:14px;line-height:22px;color:{{ $muted }};">
                    This code expires in <strong style="color:{{ $text }};">{{ $minutes }} minutes</strong> and can only be used once.
                  </p>
                  <p style="margin:10px 0 0 0;font-family:{{ $font }};font-size:14px;line-height:22px;color:{{ $muted }};">
                    Didn't ask for this? You can safely ignore this email — your password will not change. Never share this code with anyone, including HR.
                  </p>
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
