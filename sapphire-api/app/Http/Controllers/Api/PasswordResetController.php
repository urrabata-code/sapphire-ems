<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Notifier;
use App\Mail\PasswordResetCode;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

/**
 * Forgot password with a 6-digit emailed code (works the same in the desktop and web apps).
 * The code is stored hashed, expires after 15 minutes and allows 5 attempts.
 */
class PasswordResetController extends Controller
{
    private const MINUTES = 15;
    private const MAX_ATTEMPTS = 5;

    public function sendCode(Request $request)
    {
        $data = $request->validate(['email' => ['required', 'email', 'max:191']]);
        $email = strtolower(trim($data['email']));
        $user = User::whereRaw('LOWER(email) = ?', [$email])->where('status', 'active')->first();

        if ($user) {
            $code = (string) random_int(100000, 999999);
            DB::table('password_reset_codes')->where('email', $email)->delete();
        Notifier::email($user, [
            'subject' => 'Your Sapphire EMS password was changed', 'heading' => 'Your password was changed', 'kicker' => 'Account security',
            'intro' => 'The password for your Sapphire EMS account was just changed with an emailed reset code.',
            'rows' => [['When', now()->format('D, d M Y · h:i A')], ['From', request()->ip()]],
            'note' => 'If this was you, there is nothing to do. If it was not, use "Forgot password?" on the sign-in screen right away and tell HR.',
            'note_label' => 'Was this you?',
        ]);
            DB::table('password_reset_codes')->insert([
                'email' => $email,
                'code_hash' => Hash::make($code),
                'attempts' => 0,
                'expires_at' => now()->addMinutes(self::MINUTES),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            try {
                Mail::to($user->email, $user->name)->send(new PasswordResetCode($user, $code, self::MINUTES));
                Log::warning('Password reset code emailed to '.$user->email.' via '.config('mail.default').'.');
            } catch (\Throwable $e) {
                Log::error('Password reset email to '.$user->email.' FAILED: '.$e->getMessage());
            }
        }

        if (! $user) {
            Log::warning("Password reset requested for {$email}: no active user has this email, so no code was sent.");
        }

        // Same answer whether or not the email exists (no account discovery).
        return response()->json(['message' => 'If that email belongs to an active account, a 6-digit code has been sent to it.']);
    }

    public function reset(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:191'],
            'code' => ['required', 'digits:6'],
            'password' => ['required', 'confirmed', Password::min(8)->letters()->numbers()],
        ]);
        $email = strtolower(trim($data['email']));
        $row = DB::table('password_reset_codes')->where('email', $email)->orderByDesc('id')->first();
        $fail = fn () => throw ValidationException::withMessages(['code' => 'This code is invalid or has expired. Request a new one.']);

        if (! $row || now()->greaterThan($row->expires_at) || $row->attempts >= self::MAX_ATTEMPTS) {
            $fail();
        }
        if (! Hash::check($data['code'], $row->code_hash)) {
            DB::table('password_reset_codes')->where('id', $row->id)->increment('attempts');
            $fail();
        }

        $user = User::whereRaw('LOWER(email) = ?', [$email])->where('status', 'active')->first();
        if (! $user) {
            $fail();
        }

        $user->update(['password' => $data['password']]);
        $user->tokens()->delete();
        DB::table('password_reset_codes')->where('email', $email)->delete();

        return response()->json(['message' => 'Password changed. You can now sign in with your new password.']);
    }
}
