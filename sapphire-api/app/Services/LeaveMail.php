<?php

namespace App\Services;

use App\Mail\LeaveRequestMail;
use App\Models\LeaveRequest;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Leave emails, sent after the response so the app stays fast even with a slow mail server.
 * A failed email is logged and never breaks the request.
 */
class LeaveMail
{
    /** People who should act on a new request: its Team Lead, or HR Managers + Super Admins, or Super Admins. */
    public static function approversFor(LeaveRequest $leave): \Illuminate\Support\Collection
    {
        $q = User::where('status', 'active')->whereKeyNot($leave->user_id);
        if ($leave->approver_id) {
            return $q->whereKey($leave->approver_id)->get();
        }

        return ($leave->approver_role ?? 'hr') === 'hr'
            ? $q->whereIn('role', ['hr_manager', 'superadmin'])->get()
            : $q->where('role', 'superadmin')->get();
    }

    public static function newRequest(LeaveRequest $leave): void
    {
        $leave->loadMissing(['user.department', 'leaveType']);
        foreach (self::approversFor($leave) as $approver) {
            self::send($leave, $approver, 'new');
        }
    }

    public static function decision(LeaveRequest $leave): void
    {
        $leave->loadMissing(['user', 'leaveType', 'decider']);
        self::send($leave, $leave->user, $leave->status === 'approved' ? 'approved' : 'declined');
    }

    private static function send(LeaveRequest $leave, User $to, string $kind): void
    {
        if (! $to->email) {
            return;
        }
        \Illuminate\Support\defer(function () use ($leave, $to, $kind) {
            try {
                Mail::to($to->email, $to->name)->send(new LeaveRequestMail($leave, $to, $kind));
                Log::warning("Leave email ({$kind}) for request #{$leave->id} sent to {$to->email} via ".config('mail.default').'.');
            } catch (\Throwable $e) {
                Log::error("Leave email ({$kind}) for request #{$leave->id} to {$to->email} FAILED: ".$e->getMessage());
            }
        });
    }
}
