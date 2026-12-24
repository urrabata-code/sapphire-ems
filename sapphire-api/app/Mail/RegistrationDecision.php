<?php

namespace App\Mail;

use App\Models\RegistrationRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/** Tells an applicant whether their self-registration was approved (branded HTML + plain text). */
class RegistrationDecision extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public RegistrationRequest $registration, public bool $approved) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->approved
            ? 'Your Sapphire EMS account is ready'
            : 'Your Sapphire EMS registration');
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.registration-decision',
            text: 'emails.registration-decision-text',
            with: ['logoPath' => resource_path('email/logo.png'), 'reg' => $this->registration, 'approved' => $this->approved],
        );
    }
}
