<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('sapphire:about', function () {
    $this->info('Sapphire EMS API — Laravel '.app()->version());
})->purpose('Show Sapphire EMS API version');
