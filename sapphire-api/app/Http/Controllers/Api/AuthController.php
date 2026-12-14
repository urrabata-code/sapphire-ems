<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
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

        return response()->json(['message' => 'Password updated.']);
    }
}
