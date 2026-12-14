<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * - Work From Home + Half Day leave types (2 of them = 1 annual day, or 1 day salary if no annual left)
 * - Early check-out tracking (late + early = 2 late points)
 * - 6-digit password reset codes
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('attendances', function (Blueprint $table) {
            $table->boolean('early_leave')->default(false)->after('late_minutes');
            $table->unsignedInteger('early_minutes')->default(0)->after('early_leave');
        });

        Schema::table('leave_requests', function (Blueprint $table) {
            $table->decimal('annual_days_charged', 5, 1)->default(0)->after('decision_note');
            $table->decimal('salary_days_charged', 5, 1)->default(0)->after('annual_days_charged');
        });

        Schema::create('password_reset_codes', function (Blueprint $table) {
            $table->id();
            $table->string('email')->index();
            $table->string('code_hash');
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->timestamp('expires_at');
            $table->timestamps();
        });

        $now = now();
        if (! DB::table('leave_types')->where('code', 'wfh')->exists()) {
            DB::table('leave_types')->insert([
                'name' => 'Work From Home', 'code' => 'wfh', 'days_per_year' => 0, 'unit_label' => 'per day', 'is_paid' => true,
                'tag_label' => 'WFH', 'notice_hours' => 0, 'carry_over_max' => 0, 'is_active' => true, 'created_at' => $now, 'updated_at' => $now,
                'description' => 'Approved by HR Manager. Every 2 Work From Home / Half Days (not necessarily consecutive) count as 1 Annual Leave day; with no annual leave left, 1 day salary is deducted.',
            ]);
        }
        if (! DB::table('leave_types')->where('code', 'half_day')->exists()) {
            DB::table('leave_types')->insert([
                'name' => 'Half Day', 'code' => 'half_day', 'days_per_year' => 0, 'unit_label' => 'per half day', 'is_paid' => true,
                'tag_label' => 'Half', 'notice_hours' => 0, 'carry_over_max' => 0, 'is_active' => true, 'created_at' => $now, 'updated_at' => $now,
                'description' => 'Approved by HR Manager. Every 2 Half Days / Work From Home days (not necessarily consecutive) count as 1 Annual Leave day; with no annual leave left, 1 day salary is deducted.',
            ]);
        }
        // Half days now have their own leave type.
        DB::table('leave_types')->where('code', 'annual')->update([
            'description' => '12 days per year. Approved by HR Manager. 48h advance notice required. Every 2 Work From Home / Half Days also use 1 annual day.',
        ]);
    }

    public function down(): void
    {
        DB::table('leave_types')->whereIn('code', ['wfh', 'half_day'])->delete();
        Schema::dropIfExists('password_reset_codes');
        Schema::table('leave_requests', fn (Blueprint $t) => $t->dropColumn(['annual_days_charged', 'salary_days_charged']));
        Schema::table('attendances', fn (Blueprint $t) => $t->dropColumn(['early_leave', 'early_minutes']));
    }
};
