<?php

namespace App\Mail;

use App\Models\LeaveRequest;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/** Leave emails: "new" (to the approver), "approved" / "declined" (to the employee). */
class LeaveRequestMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public LeaveRequest $leave, public User $recipient, public string $kind) {}

    public function envelope(): Envelope
    {
        $type = $this->leave->leaveType->name;

        return new Envelope(subject: match ($this->kind) {
            'new' => "Leave request from {$this->leave->user->name} — {$type}",
            'approved' => "Your {$type} request was approved",
            default => "Your {$type} request was declined",
        });
    }

    public function content(): Content
    {
        $heading = match ($this->kind) {
            'new' => 'Leave request needs your approval',
            'approved' => 'Leave request approved',
            default => 'Leave request declined',
        };

        return new Content(
            view: 'emails.leave-request',
            text: 'emails.leave-request-text',
            with: [
                'logoPath' => resource_path('email/logo.png'),
                'kicker' => 'Leave',
                'heading' => $heading,
                'preheader' => $heading.': '.$this->leave->leaveType->name.', '.$this->leave->start_date->format('d M Y').'.',
                'headerColor' => match ($this->kind) { 'approved' => '#1E6B34', 'declined' => '#93000A', default => null },
            ],
        );
    }
}
