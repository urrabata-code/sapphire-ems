<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Mail;

Artisan::command('sapphire:about', function () {
    $this->info('Sapphire EMS API — Laravel '.app()->version());
})->purpose('Show Sapphire EMS API version');

Artisan::command('sapphire:test-mail {to : Address to send the test email to}', function (string $to) {
    $c = config('mail');
    $m = $c['mailers'][$c['default']] ?? [];
    $this->line('Mailer : '.$c['default']);
    if ($c['default'] === 'smtp') {
        $this->line('Server : '.($m['host'] ?? '?').':'.($m['port'] ?? '?').' ('.($m['scheme'] ?? 'auto').')');
        $this->line('Login  : '.($m['username'] ?? '(none)'));
    }
    $this->line('From   : '.$c['from']['address']);
    $this->line('To     : '.$to);
    $this->newLine();
    try {
        Mail::raw('This is a test email from Sapphire EMS. If you can read this, password reset emails will work.', function ($msg) use ($to) {
            $msg->to($to)->subject('Sapphire EMS test email');
        });
        $this->info($c['default'] === 'log'
            ? 'OK — but MAIL_MAILER=log, so nothing was sent. The email was written to storage/logs/mail.log.'
            : 'OK — the mail server ACCEPTED the email. If it does not arrive, check spam, and check that this mailbox exists.');
    } catch (\Throwable $e) {
        $this->error('FAILED: '.$e->getMessage());

        return 1;
    }

    return 0;
})->purpose('Send a test email using the MAIL_ settings in .env');
