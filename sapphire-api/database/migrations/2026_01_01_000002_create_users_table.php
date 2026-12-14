<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('employee_code', 20)->unique();
            $table->string('login_id', 30)->unique();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('personal_email')->nullable();
            $table->string('password');
            $table->enum('role', ['admin', 'employee'])->default('employee');
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->string('phone', 30)->nullable();
            $table->string('cnic', 30)->nullable();
            $table->date('date_of_birth')->nullable();
            $table->enum('gender', ['male', 'female', 'other'])->nullable();
            $table->string('marital_status', 20)->nullable();
            $table->string('address')->nullable();
            $table->foreignId('department_id')->nullable()->constrained()->nullOnDelete();
            $table->string('designation')->nullable();
            $table->string('employment_type')->default('Permanent (Confirmed)');
            $table->string('pay_type')->default('Per Month');
            $table->foreignId('shift_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('geofence_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('manager_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('hire_date')->nullable();
            $table->date('joining_date')->nullable();
            $table->decimal('gross_salary', 12, 2)->nullable();
            $table->decimal('recurring_allowance', 12, 2)->nullable();
            $table->string('bank_name')->nullable();
            $table->string('iban', 40)->nullable();
            $table->string('avatar_path')->nullable();
            $table->timestamp('last_login_at')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('personal_access_tokens', function (Blueprint $table) {
            $table->id();
            $table->morphs('tokenable');
            $table->text('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('personal_access_tokens');
        Schema::dropIfExists('users');
    }
};
