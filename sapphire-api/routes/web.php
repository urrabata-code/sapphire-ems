<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'name' => 'Sapphire EMS API',
    'status' => 'ok',
    'docs' => 'All endpoints live under /api/v1',
]));

// Public, non-sensitive avatar images (so <img> tags in the desktop app can load them).
Route::get('/media/avatar/{user}', [\App\Http\Controllers\Api\EmployeeController::class, 'avatar'])
    ->whereNumber('user')
    ->withoutMiddleware([\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class]);
