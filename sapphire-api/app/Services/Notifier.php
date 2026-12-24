<?php

namespace App\Services;

use App\Mail\NoticeMail;
use App\Models\AppNotification;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * In-app notifications (the apps also show them as Windows / browser pop-ups) and optional emails.
 *
 * Email categories: "essential" is always sent (security, salary, accounts, approvals).
 * "events", "leave" and "documents" can be turned off by each person (My Profile → Email notifications).
 */
class Notifier
{
    public const OPTIONAL_EMAILS = ['events', 'leave', 'documents'];

    public static function user(int $userId, string $title, ?string $body = null, ?string $link = null): void
    {
        AppNotification::create(['user_id' => $userId, 'title' => $title, 'body' => $body, 'link' => $link]);
    }

    /**
     * In-app notification for each user, plus an email when $mail is given and the person wants it.
     *
     * @param  User|iterable<User>  $users
     */
    public static function send($users, string $title, ?string $body, ?string $link, ?array $mail = null, string $category = 'essential', bool $inApp = true): void
    {
        foreach (self::asUsers($users) as $user) {
            if ($inApp && $user->status === 'active') {
                self::user($user->id, $title, $body, $link);
            }
            if ($mail && $user->email && $user->wantsEmail($category)) {
                self::email($user, $mail + ['optional' => $category !== 'essential']);
            }
        }
    }

    /** Email only (e.g. to someone who can no longer sign in). Sent after the response; failures are logged. */
    public static function email(User $to, array $mail): void
    {
        \Illuminate\Support\defer(function () use ($to, $mail) {
            try {
                Mail::to($to->email, $to->name)->send(new NoticeMail($to, $mail));
                Log::warning("Email \"{$mail['heading']}\" sent to {$to->email} via ".config('mail.default').'.');
            } catch (\Throwable $e) {
                Log::error("Email \"{$mail['heading']}\" to {$to->email} FAILED: ".$e->getMessage());
            }
        });
    }

    private static function asUsers($users): Collection
    {
        return $users instanceof User ? collect([$users]) : collect($users)->filter();
    }

    /** Active users holding one of $roles (optionally skipping one user). */
    public static function usersWithRoles(array $roles, ?int $exceptId = null): Collection
    {
        return User::whereIn('role', $roles)->where('status', 'active')
            ->when($exceptId, fn ($q) => $q->whereKeyNot($exceptId))->get();
    }

    /** Notify every active user holding one of $roles (optionally skipping one user). */
    public static function roles(array $roles, string $title, ?string $body = null, ?string $link = null, ?int $exceptId = null): int
    {
        $users = self::usersWithRoles($roles, $exceptId);
        $users->each(fn ($u) => self::user($u->id, $title, $body, $link));

        return $users->count();
    }

    /** HR Managers, falling back to Super Admins when no HR Manager exists. */
    public static function hrUsers(?int $exceptId = null): Collection
    {
        $hr = self::usersWithRoles(['hr_manager'], $exceptId);

        return $hr->isNotEmpty() ? $hr : self::usersWithRoles(['superadmin'], $exceptId);
    }

    public static function hr(string $title, ?string $body = null, ?string $link = null, ?int $exceptId = null): void
    {
        self::hrUsers($exceptId)->each(fn ($u) => self::user($u->id, $title, $body, $link));
    }

    public static function admins(string $title, ?string $body = null, ?string $link = null, ?int $exceptId = null): void
    {
        self::roles(['superadmin', 'hr_manager'], $title, $body, $link, $exceptId);
    }

    /** Everyone except the Super Admin (who has no attendance or leave). */
    public static function staff(): Collection
    {
        return User::where('status', 'active')->where('role', '!=', 'superadmin')->get();
    }

    public static function everyone(string $title, ?string $body = null, ?string $link = null, ?int $departmentId = null): void
    {
        User::where('status', 'active')
            ->when($departmentId, fn ($q) => $q->where('department_id', $departmentId))
            ->pluck('id')
            ->each(fn ($id) => self::user($id, $title, $body, $link));
    }
}
