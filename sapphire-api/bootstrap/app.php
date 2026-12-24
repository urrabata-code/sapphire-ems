<?php

use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->alias([
            'role' => \App\Http\Middleware\EnsureRole::class,
            'active' => \App\Http\Middleware\EnsureActiveAccount::class,
        ]);
        // Web app (served from this Laravel site at /app) signs in with a secure session cookie;
        // the desktop app keeps using bearer tokens.
        $middleware->statefulApi();
        $middleware->api(prepend: [
            \App\Http\Middleware\ForceJsonResponse::class,
        ]);
        $middleware->append(\App\Http\Middleware\SecurityHeaders::class);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->shouldRenderJsonWhen(fn (Request $request) => $request->is('api/*') || $request->expectsJson());
        $exceptions->render(function (AuthenticationException $e, Request $request) {
            return response()->json(['message' => 'Your session has expired. Please sign in again.'], 401);
        });
        // New code uploaded but the database upgrade not run yet: say so instead of a bare "Server Error".
        $exceptions->render(function (\Illuminate\Database\QueryException $e, Request $request) {
            if (in_array($e->getCode(), ['42S02', '42S22'], true) && $request->is('api/*')) {
                \Illuminate\Support\Facades\Log::error('Database upgrade missing: '.$e->getMessage());

                return response()->json([
                    'message' => 'The server database needs an update before this feature works. Please ask the administrator to run the latest database upgrade (update-database.bat, or the SQL file in database/upgrades on the live site).',
                ], 503);
            }
        });
    })->create();
