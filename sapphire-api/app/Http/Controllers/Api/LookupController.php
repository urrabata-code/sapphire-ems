<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Models\Geofence;
use App\Models\LeaveType;
use App\Models\Shift;
use App\Models\User;

class LookupController extends Controller
{
    public function index()
    {
        return response()->json([
            'departments' => Department::orderBy('name')->get(['id', 'name', 'code']),
            'shifts' => Shift::orderBy('id')->get()->map->toApi(),
            'geofences' => Geofence::orderBy('is_remote_exempt')->orderBy('id')->get()->map->toApi(),
            'leave_types' => LeaveType::where('is_active', true)->orderBy('id')->get(),
            'colleagues' => User::with('department')->where('status', 'active')->orderBy('name')->get()->map(fn (User $u) => [...$u->toCard(), 'role' => $u->role]),
        ]);
    }
}
