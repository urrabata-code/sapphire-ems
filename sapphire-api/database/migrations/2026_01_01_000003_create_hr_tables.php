<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leave_types', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code', 30)->unique();
            $table->unsignedInteger('days_per_year');
            $table->string('unit_label', 20)->default('/ yr');
            $table->boolean('is_paid')->default(true);
            $table->string('tag_label', 30)->default('Paid');
            $table->text('description')->nullable();
            $table->unsignedInteger('notice_hours')->default(0);
            $table->unsignedInteger('requires_document_after_days')->nullable();
            $table->unsignedInteger('carry_over_max')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('leave_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('leave_type_id')->constrained()->restrictOnDelete();
            $table->enum('duration_type', ['full', 'first_half', 'second_half'])->default('full');
            $table->date('start_date');
            $table->date('end_date');
            $table->decimal('days', 5, 1);
            $table->text('reason');
            $table->foreignId('backup_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('emergency_contact', 30)->nullable();
            $table->string('document_path')->nullable();
            $table->string('document_name')->nullable();
            $table->string('policy_check')->nullable();
            $table->enum('status', ['pending', 'approved', 'declined', 'cancelled'])->default('pending');
            $table->foreignId('decided_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('decided_at')->nullable();
            $table->string('decision_note')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'status']);
        });

        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('work_date');
            $table->foreignId('geofence_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamp('check_in_at')->nullable();
            $table->decimal('check_in_lat', 10, 7)->nullable();
            $table->decimal('check_in_lng', 10, 7)->nullable();
            $table->unsignedInteger('check_in_distance_m')->nullable();
            $table->timestamp('check_out_at')->nullable();
            $table->decimal('check_out_lat', 10, 7)->nullable();
            $table->decimal('check_out_lng', 10, 7)->nullable();
            $table->unsignedInteger('check_out_distance_m')->nullable();
            $table->enum('status', ['on_time', 'late', 'outside', 'remote'])->default('on_time');
            $table->unsignedInteger('late_minutes')->default(0);
            $table->timestamps();
            $table->unique(['user_id', 'work_date']);
        });

        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->enum('category', ['all_hands', 'training', 'holiday', 'offsite'])->default('all_hands');
            $table->date('event_date');
            $table->time('start_time')->nullable();
            $table->time('end_time')->nullable();
            $table->text('description')->nullable();
            $table->string('location')->nullable();
            $table->string('audience', 40)->default('all');
            $table->enum('attendance_impact', ['normal', 'paused', 'remote'])->default('normal');
            $table->boolean('require_rsvp')->default(true);
            $table->boolean('notify')->default(true);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index('event_date');
        });

        Schema::create('event_rsvps', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['event_id', 'user_id']);
        });

        Schema::create('employee_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('file_path');
            $table->string('original_name');
            $table->string('mime', 100)->nullable();
            $table->unsignedInteger('size_bytes')->default(0);
            $table->enum('status', ['pending', 'verified', 'rejected'])->default('pending');
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('assets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('asset_tag', 60)->unique();
            $table->enum('status', ['assigned', 'returned', 'repair'])->default('assigned');
            $table->date('assigned_on')->nullable();
            $table->timestamps();
        });

        Schema::create('app_notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('body', 500)->nullable();
            $table->string('link', 60)->nullable();
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'read_at']);
        });
    }

    public function down(): void
    {
        foreach (['app_notifications', 'assets', 'employee_documents', 'event_rsvps', 'events', 'attendances', 'leave_requests', 'leave_types'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};
