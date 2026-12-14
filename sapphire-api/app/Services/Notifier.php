<?php

namespace App\Services;

use App\Models\AppNotification;
use App\Models\User;

class Notifier
{
    public static function user(int $userId, string $title, ?string $body = null, ?string $link = null): void
    {
        AppNotification::create(['user_id' => $userId, 'title' => $title, 'body' => $body, 'link' => $link]);
    }

    /** Notify every active user holding one of $roles (optionally skipping one user). */
    public static function roles(array $roles, string $title, ?string $body = null, ?string $link = null, ?int $exceptId = null): int
    {
        $ids = User::whereIn('role', $roles)->where('status', 'active')
            ->when($exceptId, fn ($q) => $q->whereKeyNot($exceptId))
            ->pluck('id');
        $ids->each(fn ($id) => self::user($id, $title, $body, $link));

        return $ids->count();
    }

    /** HR Managers, falling back to Super Admins when no HR Manager exists. */
    public static function hr(string $title, ?string $body = null, ?string $link = null, ?int $exceptId = null): void
    {
        if (self::roles(['hr_manager'], $title, $body, $link, $exceptId) === 0) {
            self::roles(['superadmin'], $title, $body, $link, $exceptId);
        }
    }

    public static function admins(string $title, ?string $body = null, ?string $link = null, ?int $exceptId = null): void
    {
        self::roles(['superadmin', 'hr_manager'], $title, $body, $link, $exceptId);
    }

    public static function everyone(string $title, ?string $body = null, ?string $link = null, ?int $departmentId = null): void
    {
        User::where('status', 'active')
            ->when($departmentId, fn ($q) => $q->where('department_id', $departmentId))
            ->pluck('id')
            ->each(fn ($id) => self::user($id, $title, $body, $link));
    }
}
