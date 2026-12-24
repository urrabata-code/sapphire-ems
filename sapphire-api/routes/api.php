<?php

use App\Http\Controllers\Api\AssetController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CompanyController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\DocumentController;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\LeaveAdjustmentController;
use App\Http\Controllers\Api\GeofenceController;
use App\Http\Controllers\Api\LeaveRequestController;
use App\Http\Controllers\Api\LeaveTypeController;
use App\Http\Controllers\Api\LookupController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\PasswordResetController;
use App\Http\Controllers\Api\RegistrationController;
use App\Http\Controllers\Api\WorkTimeController;
use App\Http\Controllers\Api\ShiftController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', fn () => ['status' => 'ok', 'time' => now()->toIso8601String()]);
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('/auth/forgot-password', [PasswordResetController::class, 'sendCode'])->middleware('throttle:3,1');
    Route::post('/auth/reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:10,1');
    Route::get('/auth/register', [RegistrationController::class, 'options'])->middleware('throttle:30,1');
    Route::post('/auth/register', [RegistrationController::class, 'submit'])->middleware('throttle:10,10');

    Route::middleware(['auth:sanctum', 'active', 'throttle:api'])->group(function () {
        // ---- Every signed-in user -------------------------------------------------
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::put('/auth/password', [AuthController::class, 'changePassword']);

        Route::get('/company', [CompanyController::class, 'show']);
        Route::get('/lookups', [LookupController::class, 'index']);
        Route::get('/events', [EventController::class, 'index']);
        Route::post('/events/{event}/rsvp', [EventController::class, 'rsvp']);
        Route::delete('/events/{event}/rsvp', [EventController::class, 'cancelRsvp']);

        Route::get('/me/profile', [EmployeeController::class, 'me']);
        Route::put('/me/email-preferences', [EmployeeController::class, 'updateEmailPrefs']);
        Route::get('/employees/{employee}', [EmployeeController::class, 'show'])->whereNumber('employee');
        Route::post('/employees/{employee}/avatar', [EmployeeController::class, 'uploadAvatar']);
        Route::post('/employees/{employee}/documents', [DocumentController::class, 'store']);
        Route::get('/documents/{document}/download', [DocumentController::class, 'download']);

        Route::get('/attendance/today', [AttendanceController::class, 'today']);
        Route::post('/attendance/check-in', [AttendanceController::class, 'checkIn'])->middleware('throttle:10,1');
        Route::post('/attendance/check-out', [AttendanceController::class, 'checkOut'])->middleware('throttle:10,1');
        Route::get('/attendance/me', [AttendanceController::class, 'mine']);
        Route::get('/attendance/deductions', [AttendanceController::class, 'deductions']);

        Route::get('/leave-types', [LeaveTypeController::class, 'index']);
        Route::get('/leave/balances', [LeaveRequestController::class, 'balances']);
        Route::get('/leave/requests/me', [LeaveRequestController::class, 'mine']);
        Route::post('/leave/requests/preview', [LeaveRequestController::class, 'preview']);
        Route::post('/leave/requests', [LeaveRequestController::class, 'store'])->middleware('throttle:20,1');
        Route::post('/leave/requests/{leaveRequest}/cancel', [LeaveRequestController::class, 'cancel']);
        Route::get('/leave/requests/{leaveRequest}/document', [LeaveRequestController::class, 'document']);

        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::post('/notifications/read-all', [NotificationController::class, 'readAll']);

        // ---- Leave approvals: assigned approver only (checked per request) ---------
        Route::middleware('role:superadmin,hr_manager,team_lead')->group(function () {
            Route::post('/leave/requests/{leaveRequest}/approve', [LeaveRequestController::class, 'approve']);
            Route::post('/leave/requests/{leaveRequest}/decline', [LeaveRequestController::class, 'decline']);
        });

        // ---- Team Lead ------------------------------------------------------------
        Route::middleware('role:team_lead')->group(function () {
            Route::get('/team/members', [AttendanceController::class, 'team']);
            Route::get('/team/leave-requests', [LeaveRequestController::class, 'team']);
        });

        // ---- Super Admin only (system configuration) ----------------------------
        Route::middleware('role:superadmin')->group(function () {
            Route::get('/settings/work-time', [WorkTimeController::class, 'show']);
            Route::put('/settings/work-time', [WorkTimeController::class, 'update']);
            Route::post('/geofences', [GeofenceController::class, 'store']);
            Route::put('/geofences/{geofence}', [GeofenceController::class, 'update']);
            Route::delete('/geofences/{geofence}', [GeofenceController::class, 'destroy']);
            Route::apiResource('departments', DepartmentController::class)->except(['show', 'index']);
            Route::apiResource('shifts', ShiftController::class)->except(['show', 'index']);
        });

        // ---- Super Admin + HR Manager ---------------------------------------------
        Route::middleware('role:superadmin,hr_manager')->group(function () {
            Route::put('/company', [CompanyController::class, 'update']);

            Route::post('/events', [EventController::class, 'store']);
            Route::put('/events/{event}', [EventController::class, 'update']);
            Route::delete('/events/{event}', [EventController::class, 'destroy']);

            Route::get('/registrations', [RegistrationController::class, 'index']);
            Route::post('/registrations/{registration}/approve', [RegistrationController::class, 'approve']);
            Route::post('/registrations/{registration}/reject', [RegistrationController::class, 'reject']);

            Route::get('/employees', [EmployeeController::class, 'index']);
            Route::get('/employees/next-code', [EmployeeController::class, 'nextCode']);
            Route::post('/employees', [EmployeeController::class, 'store']);
            Route::put('/employees/{employee}', [EmployeeController::class, 'update']);
            Route::delete('/employees/{employee}', [EmployeeController::class, 'destroy']);
            Route::post('/employees/{employee}/reset-password', [EmployeeController::class, 'resetPassword']);
            Route::get('/employees/{employee}/leave-adjustments', [LeaveAdjustmentController::class, 'index']);
            Route::post('/employees/{employee}/leave-adjustments', [LeaveAdjustmentController::class, 'store']);
            Route::post('/employees/{employee}/assets', [AssetController::class, 'store']);
            Route::put('/assets/{asset}', [AssetController::class, 'update']);
            Route::delete('/assets/{asset}', [AssetController::class, 'destroy']);
            Route::patch('/documents/{document}', [DocumentController::class, 'update']);
            Route::delete('/documents/{document}', [DocumentController::class, 'destroy']);

            Route::get('/attendance/daily', [AttendanceController::class, 'daily']);
            Route::get('/attendance/export', [AttendanceController::class, 'export']);
            Route::get('/geofences', [GeofenceController::class, 'index']);

            Route::post('/leave-types', [LeaveTypeController::class, 'store']);
            Route::put('/leave-types/{leaveType}', [LeaveTypeController::class, 'update']);
            Route::delete('/leave-types/{leaveType}', [LeaveTypeController::class, 'destroy']);
            Route::get('/leave/requests', [LeaveRequestController::class, 'index']);

            Route::get('/departments', [DepartmentController::class, 'index']);
            Route::get('/shifts', [ShiftController::class, 'index']);
        });
    });
});

