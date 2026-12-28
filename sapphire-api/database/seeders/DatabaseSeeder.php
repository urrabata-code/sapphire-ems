<?php

namespace Database\Seeders;

use App\Models\Attendance;
use App\Models\CompanyProfile;
use App\Models\Department;
use App\Models\Event;
use App\Models\Geofence;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\Shift;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        CompanyProfile::create([
            'name' => 'Sapphire Technologies',
            'description' => 'Enterprise software engineering, cloud infrastructure, and digital product delivery.',
            'registration_no' => 'REG #ST-2019',
            'primary_office' => 'Sapphire Office, Lahore',
            'work_domain' => 'sapphiretechnologies.us',
            'payroll_cycle' => 'Monthly (1st – Last Day)',
            'work_week' => 'Monday – Friday',
            'standard_shift' => '12:00 – 20:00',
            'is_verified' => true,
        ]);

        $it = Department::create(['name' => 'IT', 'code' => 'IT']);
        $hrDept = Department::create(['name' => 'Human Resources', 'code' => 'HR']);
        $mgmt = Department::create(['name' => 'Management', 'code' => 'MGT']);

        $shift = Shift::create(['name' => 'General Shift', 'start_time' => '12:00', 'end_time' => '20:00']);

        $office = Geofence::create(['name' => 'Sapphire Office — Lahore', 'address' => 'Lahore, Pakistan', 'latitude' => 31.4455196, 'longitude' => 74.2959531, 'radius_m' => 50, 'grace_minutes' => 20]);
        Geofence::create(['name' => 'Remote Exempt', 'address' => 'Anywhere', 'radius_m' => 50000, 'grace_minutes' => 20, 'is_remote_exempt' => true]);

        // Migrations pre-insert WFH / Half Day for existing installs; recreate in display order.
        LeaveType::whereIn('code', ['wfh', 'half_day'])->delete();
        $annual = LeaveType::create(['name' => 'Annual Leave', 'code' => 'annual', 'days_per_year' => 12, 'unit_label' => '/ yr', 'tag_label' => 'Paid',
            'description' => '12 days per year. Approved by HR Manager. Missed days can be turned into Annual Leave within the same month. Every 2 Work From Home / Half Days also use 1 annual day.', 'notice_hours' => 0, 'carry_over_max' => 0]);
        $sick = LeaveType::create(['name' => 'Sick Leave', 'code' => 'sick', 'days_per_year' => 10, 'unit_label' => '/ yr', 'tag_label' => 'Paid',
            'description' => '10 days per year. Approved by your Team Lead. Medical document required for more than 2 consecutive days. Unused days carry over to next year.',
            'requires_document_after_days' => 3, 'carry_over_max' => 365]);
        LeaveType::create(['name' => 'Work From Home', 'code' => 'wfh', 'days_per_year' => 0, 'unit_label' => 'per day', 'tag_label' => 'WFH',
            'description' => 'Approved by HR Manager. Every 2 Work From Home / Half Days (not necessarily consecutive) count as 1 Annual Leave day; with no annual leave left, 1 day salary is deducted.']);
        LeaveType::create(['name' => 'Half Day', 'code' => 'half_day', 'days_per_year' => 0, 'unit_label' => 'per half day', 'tag_label' => 'Half',
            'description' => 'Approved by HR Manager. Every 2 Half Days / Work From Home days (not necessarily consecutive) count as 1 Annual Leave day; with no annual leave left, 1 day salary is deducted.']);

        $base = ['shift_id' => $shift->id, 'geofence_id' => $office->id, 'status' => 'active', 'hire_date' => '2025-01-01', 'joining_date' => '2025-01-01', 'address' => 'Lahore, Pakistan'];

        // Super Admin — no attendance, no leave.
        $super = User::create(['status' => 'active'] + [
            'employee_code' => '001', 'login_id' => '10001', 'name' => 'Usman Nadeem', 'email' => 'usman@sapphiretechnologies.us',
            'password' => 'Admin@123', 'role' => 'superadmin', 'designation' => 'Super Admin', 'department_id' => $mgmt->id,
        ]);

        $hr = User::create($base + [
            'employee_code' => '002', 'login_id' => '10002', 'name' => 'HR Manager', 'email' => 'hr@sapphiretechnologies.us',
            'password' => 'Manager@123', 'role' => 'hr_manager', 'designation' => 'HR Manager', 'department_id' => $hrDept->id,
            'gross_salary' => 150000,
        ]);

        $lead = User::create($base + [
            'employee_code' => '003', 'login_id' => '10003', 'name' => 'Sarfraz Ahmed', 'email' => 'sarfraz.ahmed@sapphiretechnologies.us',
            'password' => 'Lead@1234', 'role' => 'team_lead', 'designation' => 'IT Team Lead', 'department_id' => $it->id,
            'manager_id' => $hr->id, 'gender' => 'male', 'gross_salary' => 200000,
        ]);

        $employees = [];
        foreach ([['004', '10004', 'Khurraim', 'khurraim'], ['005', '10005', 'Hammad', 'hammad'], ['006', '10006', 'Talha', 'talha']] as [$code, $login, $name, $mail]) {
            $employees[] = User::create($base + [
                'employee_code' => $code, 'login_id' => $login, 'name' => $name, 'email' => "{$mail}@sapphiretechnologies.us",
                'password' => 'Employee@123', 'role' => 'employee', 'designation' => 'Software Engineer', 'department_id' => $it->id,
                'manager_id' => $lead->id, 'gender' => 'male', 'gross_salary' => 120000,
            ]);
        }

        // A few days of attendance for everyone except the Super Admin.
        $staff = [[$hr, 0], [$lead, 5], [$employees[0], 12], [$employees[1], 25], [$employees[2], 18]];
        $done = 0;
        for ($i = 1; $done < 3 && $i < 10; $i++) {
            $day = Carbon::today()->subDays($i);
            if ($day->isWeekend()) {
                continue;
            }
            foreach ($staff as [$u, $minutes]) {
                $in = $day->copy()->setTime(12, 0)->addMinutes($minutes);
                $late = $in->copy()->startOfMinute()->gt($day->copy()->setTime(12, 20));
                Attendance::create([
                    'user_id' => $u->id, 'work_date' => $day->toDateString(), 'geofence_id' => $office->id,
                    'check_in_at' => $in, 'check_in_lat' => 31.4455196, 'check_in_lng' => 74.2959531, 'check_in_distance_m' => 10 + $minutes % 30,
                    'check_out_at' => $day->copy()->setTime(20, 2),
                    'status' => $late ? 'late' : 'on_time', 'late_minutes' => $late ? $minutes : 0,
                ]);
            }
            $done++;
        }

        // One pending request on each approval route.
        $nextMon = Carbon::today()->next(Carbon::MONDAY);
        LeaveRequest::create(['user_id' => $employees[1]->id, 'leave_type_id' => $sick->id, 'duration_type' => 'full',
            'start_date' => $nextMon->toDateString(), 'end_date' => $nextMon->toDateString(), 'days' => 1,
            'reason' => 'Fever.', 'policy_check' => 'No document needed · Balance OK', 'approver_role' => 'team_lead', 'approver_id' => $lead->id, 'status' => 'pending']);
        LeaveRequest::create(['user_id' => $employees[2]->id, 'leave_type_id' => $annual->id, 'duration_type' => 'full',
            'start_date' => $nextMon->copy()->addWeek()->toDateString(), 'end_date' => $nextMon->copy()->addWeek()->addDays(1)->toDateString(), 'days' => 2,
            'reason' => 'Family event.', 'policy_check' => '48h notice met · Balance OK', 'approver_role' => 'hr', 'status' => 'pending']);

        $year = (int) Carbon::today()->year;
        Event::create(['title' => 'Quaid-e-Azam Day / Public Holiday', 'category' => 'holiday', 'event_date' => "{$year}-12-25", 'location' => 'Office Closed',
            'description' => 'Geo-fenced attendance paused per company holiday calendar.', 'attendance_impact' => 'paused', 'require_rsvp' => false,
            'audience' => 'all', 'notify' => false, 'created_by' => $super->id]);
    }
}
