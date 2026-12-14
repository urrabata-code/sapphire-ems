<?php

// Only the additions to Laravel's default logging config; everything else is inherited.
return [
    'channels' => [
        // Local development: password-reset emails (with their codes) are written here when MAIL_MAILER=log.
        'mail' => [
            'driver' => 'single',
            'path' => storage_path('logs/mail.log'),
            'level' => 'debug',
        ],
    ],
];
