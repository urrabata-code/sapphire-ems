Hello {{ $reg->name }},

@if ($approved)
Welcome to Sapphire Technologies! HR has approved your registration.

Sign in to Sapphire EMS with your email ({{ $reg->email }}) or your Login ID ({{ $reg->user?->login_id }}), and the password you chose.
Forgot it? Use "Forgot password?" on the sign-in screen.
@else
Thank you for registering. HR was not able to approve your Sapphire EMS registration.
@if ($reg->rejection_reason)

Reason: {{ $reg->rejection_reason }}
@endif

If you think this is a mistake, please contact the HR department.
@endif

Sapphire Technologies · HR & Employee Management
