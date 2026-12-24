<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * General branded email used by Notifier::send().
 * $mail keys: subject, heading, intro, rows [[label, value]], note, note_label, outro, tone (primary|success|error|warning), kicker
 */
class NoticeMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public User $recipient, public array $mail) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->mail['subject'] ?? $this->mail['heading']);
    }

    public function content(): Content
    {
        $tone = $this->mail['tone'] ?? 'primary';

        return new Content(
            view: 'emails.notice',
            text: 'emails.notice-text',
            with: [
                'logoPath' => resource_path('email/logo.png'),
                'kicker' => $this->mail['kicker'] ?? 'Notification',
                'heading' => $this->mail['heading'],
                'preheader' => $this->mail['intro'] ?? $this->mail['heading'],
                'headerColor' => ['success' => '#1E6B34', 'error' => '#93000A', 'warning' => '#7A4B00'][$tone] ?? null,
                'm' => $this->mail,
            ],
        );
    }
}
