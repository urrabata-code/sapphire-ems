<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Notifier;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $data = $request->validate([
            'login' => ['required', 'string', 'max:191'],
            'password' => ['required', 'string', 'max:191'],
            'device_name' => ['nullable', 'string', 'max:100'],
            'session' => ['nullable', 'boolean'],
        ]);

        $login = trim($data['login']);
        $user = User::where('email', $login)->orWhere('login_id', $login)->first();

        if (! $user) {
            // Self-registered but not approved yet: say so, but only to someone who knows the password.
            $reg = \App\Models\RegistrationRequest::where('email', strtolower($login))->whereIn('status', ['pending', 'rejected'])->latest()->first();
            if ($reg && Hash::check($data['password'], $reg->getRawOriginal('password'))) {
                throw ValidationException::withMessages(['login' => $reg->status === 'pending'
                    ? 'Your registration is waiting for approval by HR. You can sign in once it is approved.'
                    : 'Your registration was not approved. Please contact HR.']);
            }
        }
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['login' => 'These credentials do not match our records.']);
        }
        if ($user->status !== 'active') {
            throw ValidationException::withMessages(['login' => 'This account has been deactivated. Contact HR.']);
        }

        $user->forceFill(['last_login_at' => now()])->save();

        // Web app: cookie session (httpOnly) instead of a token the browser would have to store.
        if ($request->boolean('session') && $request->hasSession()) {
            Auth::guard('web')->login($user);
            $request->session()->regenerate();

            return response()->json(['user' => $user->toProfile(true)]);
        }

        $token = $user->createToken($data['device_name'] ?? 'sapphire-desktop', [$user->role], now()->addHours(12));

        return response()->json([
            'token' => $token->plainTextToken,
            'expires_at' => $token->accessToken->expires_at?->toIso8601String(),
            'user' => $user->toProfile(true),
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'user' => $user->toProfile(true),
            'unread_notifications' => \App\Models\AppNotification::where('user_id', $user->id)->whereNull('read_at')->count(),
            'latest_notification_id' => (int) \App\Models\AppNotification::where('user_id', $user->id)->max('id'),
            'pending_registrations' => $user->isAdmin() ? \App\Models\RegistrationRequest::where('status', 'pending')->count() : 0,
        ]);
    }

    public function logout(Request $request)
    {
        $token = $request->user()->currentAccessToken();
        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        }
        if ($request->hasSession()) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json(['message' => 'Signed out.']);
    }

    public function changePassword(Request $request)
    {
        $data = $request->validate([
            'current_password' => ['required', 'current_password:sanctum'],
            'password' => ['required', 'confirmed', Password::min(8)->letters()->numbers()],
        ]);

        $user = $request->user();
        $user->update(['password' => $data['password']]);
        // Revoke every other session / device.
        $current = $user->currentAccessToken();
        $user->tokens()->when($current instanceof PersonalAccessToken, fn ($q) => $q->where('id', '!=', $current->id))->delete();
        Notifier::email($user, [
            'subject' => 'Your Sapphire EMS password was changed', 'heading' => 'Your password was changed', 'kicker' => 'Account security',
            'intro' => 'The password for your Sapphire EMS account was just changed and you were signed out on your other devices.',
            'rows' => [['When', now()->format('D, d M Y · h:i A')], ['From', request()->ip()]],
            'note' => 'If this was you, there is nothing to do. If it was not, use "Forgot password?" on the sign-in screen right away and tell HR.',
            'note_label' => 'Was this you?',
        ]);

        return response()->json(['message' => 'Password updated.']);
    }
}
