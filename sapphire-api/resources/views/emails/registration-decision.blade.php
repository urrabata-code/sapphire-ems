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
<title>Sapphire EMS registration</title>
</head>
<body style="margin:0;padding:0;background:{{ $page }};">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">{{ $approved ? 'Your Sapphire EMS account has been approved.' : 'An update on your Sapphire EMS registration.' }}</span>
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
                  <p style="margin:0;font-family:{{ $font }};font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#C9D2FF;">Sapphire EMS · Registration</p>
                  <h1 style="margin:6px 0 0 0;font-family:{{ $font }};font-size:24px;line-height:30px;font-weight:700;color:#FFFFFF;">{{ $approved ? 'Your account is ready' : 'Registration not approved' }}</h1>
                </td>
              </tr>
              <tr>
                <td style="padding:28px;">
                  <p style="margin:0 0 14px 0;font-family:{{ $font }};font-size:16px;line-height:24px;color:{{ $text }};">Hello {{ $reg->name }},</p>
                  @if ($approved)
                  <p style="margin:0 0 22px 0;font-family:{{ $font }};font-size:15px;line-height:23px;color:{{ $muted }};">
                    Welcome to Sapphire Technologies! HR has approved your registration. You can now sign in to Sapphire EMS with your email and the password you chose.
                  </p>
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td style="background:{{ $tint }};border:1px solid #C9D7F5;border-radius:10px;padding:18px 20px;">
                        <p style="margin:0 0 4px 0;font-family:{{ $font }};font-size:12px;letter-spacing:1px;text-transform:uppercase;color:{{ $muted }};">Sign in with</p>
                        <p style="margin:0 0 12px 0;font-family:{{ $mono }};font-size:16px;line-height:24px;font-weight:700;color:{{ $deep }};">{{ $reg->email }}</p>
                        <p style="margin:0 0 4px 0;font-family:{{ $font }};font-size:12px;letter-spacing:1px;text-transform:uppercase;color:{{ $muted }};">or your Login ID</p>
                        <p style="margin:0;font-family:{{ $mono }};font-size:24px;line-height:30px;font-weight:700;letter-spacing:4px;color:{{ $deep }};">{{ $reg->user?->login_id }}</p>
                      </td>
                    </tr>
                  </table>
                  <p style="margin:22px 0 0 0;font-family:{{ $font }};font-size:14px;line-height:22px;color:{{ $muted }};">
                    Forgot the password you chose? Use <strong style="color:{{ $text }};">Forgot password?</strong> on the sign-in screen.
                  </p>
                  @else
                  <p style="margin:0 0 16px 0;font-family:{{ $font }};font-size:15px;line-height:23px;color:{{ $muted }};">
                    Thank you for registering. HR was not able to approve your Sapphire EMS registration.
                  </p>
                  @if ($reg->rejection_reason)
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td style="background:{{ $tint }};border:1px solid #C9D7F5;border-radius:10px;padding:16px 20px;">
                        <p style="margin:0 0 4px 0;font-family:{{ $font }};font-size:12px;letter-spacing:1px;text-transform:uppercase;color:{{ $muted }};">Reason</p>
                        <p style="margin:0;font-family:{{ $font }};font-size:15px;line-height:23px;color:{{ $text }};">{{ $reg->rejection_reason }}</p>
                      </td>
                    </tr>
                  </table>
                  @endif
                  <p style="margin:18px 0 0 0;font-family:{{ $font }};font-size:14px;line-height:22px;color:{{ $muted }};">
                    If you think this is a mistake, please contact the HR department.
                  </p>
                  @endif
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
