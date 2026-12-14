<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Upgrades an existing Sapphire EMS database to:
 *  - 4 roles (superadmin, hr_manager, team_lead, employee)
 *  - leave approval routing (team lead / HR / super admin)
 *  - late-streak salary deductions
 *  - new company policy values (12/10 leave, 12:00–20:00 shift, 20-min grace, 50 m geofence)
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 20)->default('employee')->change();
        });
        DB::table('users')->where('role', 'admin')->update(['role' => 'superadmin']);

        Schema::table('leave_requests', function (Blueprint $table) {
            $table->string('approver_role', 20)->nullable()->after('policy_check');
            $table->foreignId('approver_id')->nullable()->after('approver_role')->constrained('users')->nullOnDelete();
        });
        DB::table('leave_requests')->whereNull('approver_role')->update(['approver_role' => 'hr']);

        Schema::create('salary_deductions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('deduction_date');
            $table->char('month', 7)->index();
            $table->decimal('days', 4, 1)->default(1);
            $table->decimal('amount', 12, 2)->default(0);
            $table->string('reason');
            $table->timestamps();
        });

        Schema::table('attendances', function (Blueprint $table) {
            $table->foreignId('salary_deduction_id')->nullable()->after('late_minutes')->constrained('salary_deductions')->nullOnDelete();
        });

        // ---- Company policy values ------------------------------------------------
        DB::table('leave_types')->where('code', 'annual')->update([
            'days_per_year' => 12,
            'carry_over_max' => 0,
            'description' => '12 days per year. Approved by HR Manager. 48h advance notice required. No carry-over.',
        ]);
        DB::table('leave_types')->where('code', 'sick')->update([
            'days_per_year' => 10,
            'requires_document_after_days' => 3,
            'carry_over_max' => 365,
            'description' => '10 days per year. Approved by your Team Lead. Medical document required for more than 2 consecutive days. Unused days carry over to next year.',
        ]);

        // Company policy only has Annual + Sick leave. Other types are archived (history kept; HR can re-activate).
        DB::table('leave_types')->whereNotIn('code', ['annual', 'sick'])->update(['is_active' => false]);

        $shiftId = DB::table('shifts')->orderBy('id')->value('id');
        if ($shiftId) {
            DB::table('shifts')->where('id', $shiftId)->update(['name' => 'General Shift', 'start_time' => '12:00:00', 'end_time' => '20:00:00']);
            DB::table('users')->whereNull('shift_id')->update(['shift_id' => $shiftId]);
        }
        DB::table('company_profiles')->update(['standard_shift' => '12:00 – 20:00']);

        $zoneId = DB::table('geofences')->where('is_remote_exempt', false)->orderBy('id')->value('id');
        if ($zoneId) {
            DB::table('geofences')->where('id', $zoneId)->update([
                'latitude' => 31.4455196,
                'longitude' => 74.2959531,
                'radius_m' => 50,
                'grace_minutes' => 20,
            ]);
        }
        DB::table('geofences')->update(['grace_minutes' => 20]);
    }

    public function down(): void
    {
        Schema::table('attendances', function (Blueprint $table) {
            $table->dropConstrainedForeignId('salary_deduction_id');
        });
        Schema::dropIfExists('salary_deductions');
        Schema::table('leave_requests', function (Blueprint $table) {
            $table->dropConstrainedForeignId('approver_id');
            $table->dropColumn('approver_role');
        });
        DB::table('users')->whereIn('role', ['superadmin', 'hr_manager'])->update(['role' => 'admin']);
        DB::table('users')->where('role', 'team_lead')->update(['role' => 'employee']);
    }
};
