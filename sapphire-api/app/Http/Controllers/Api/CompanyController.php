<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CompanyProfile;
use App\Models\Department;
use App\Models\Geofence;
use App\Models\LeaveType;
use App\Models\User;
use App\Services\LateDeductionService;
use Illuminate\Http\Request;

class CompanyController extends Controller
{
    public function show()
    {
        $company = CompanyProfile::current();
        $mainZone = Geofence::where('is_remote_exempt', false)->orderBy('id')->first();
        $types = LeaveType::where('is_active', true)->orderBy('id')->get();
        $annual = $types->firstWhere('code', 'annual');

        $leaveText = $types->whereIn('code', ['annual', 'sick', 'casual'])
            ->map(fn ($t) => "{$t->days_per_year} ".explode(' ', $t->name)[0])->implode(', ');

        return response()->json([
            'company' => $company,
            'stats' => [
                'active_employees' => User::where('status', 'active')->count(),
                'departments' => Department::count(),
                'geofence_zones' => Geofence::where('is_remote_exempt', false)->count(),
                'standard_shift' => $company->standard_shift,
            ],
            'policies' => array_values(array_filter([
                $mainZone ? [
                    'icon' => 'my_location',
                    'title' => 'Geo-Fenced Attendance',
                    'body' => "Check-in and check-out only within {$mainZone->radius_m}m of the office. Attendance outside the geofence is not registered.",
                ] : null,
                [
                    'icon' => 'schedule',
                    'title' => 'Timing & Punctuality',
                    'body' => 'Office hours '.($company->standard_shift ?: '12:00 – 20:00').($mainZone ? ". Grace period {$mainZone->grace_minutes} min; after that a check-in is late." : '.').' '.LateDeductionService::STREAK.' consecutive late days deduct 1 day of salary.',
                ],
                $types->isNotEmpty() ? [
                    'icon' => 'event_available',
                    'title' => 'Leave & Approval Policy',
                    'body' => trim($leaveText.' days per year.'.($annual && $annual->notice_hours ? " Planned leave requires {$annual->notice_hours}h notice." : '').' Sick leave is approved by your Team Lead; more than 2 consecutive sick days needs a medical document. Unused sick leave carries over.'),
                ] : null,
            ])),
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:2000'],
            'registration_no' => ['nullable', 'string', 'max:60'],
            'primary_office' => ['nullable', 'string', 'max:191'],
            'work_domain' => ['nullable', 'string', 'max:120'],
            'payroll_cycle' => ['nullable', 'string', 'max:120'],
            'work_week' => ['nullable', 'string', 'max:120'],
            'standard_shift' => ['nullable', 'string', 'max:60'],
            'cover_image_url' => ['nullable', 'url:https', 'max:1000'],
        ]);

        $company = CompanyProfile::current();
        $company->update($data);

        return response()->json(['company' => $company, 'message' => 'Company profile saved.']);
    }
}
