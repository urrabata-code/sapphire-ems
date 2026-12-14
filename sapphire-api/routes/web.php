<?php

use Illuminate\Support\Facades\Route;

// Web app (same UI as the desktop app), built into public/app.
Route::get('/', fn () => redirect('/app/'));
Route::get('/app', fn () => redirect('/app/'));
Route::get('/app/', function () {
    $index = public_path('app/index.html');
    abort_unless(is_file($index), 404, 'Web app not built yet.');

    return response()->file($index, [
        'Cache-Control' => 'no-cache',
        'Content-Security-Policy' => "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    ]);
});

// Public, non-sensitive avatar images (so <img> tags in the apps can load them).
Route::get('/media/avatar/{user}', [\App\Http\Controllers\Api\EmployeeController::class, 'avatar'])
    ->whereNumber('user')
    ->withoutMiddleware([\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class]);
