<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Per-employee leave changes made by HR / Super Admin. Every row is kept as the audit log.
 *  - kind "allowance": custom yearly allowance from `year` onward (days NULL = back to the company policy)
 *  - kind "adjust":    add (+) or remove (−) days for `year` only
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leave_adjustments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('leave_type_id')->constrained()->cascadeOnDelete();
            $table->enum('kind', ['allowance', 'adjust']);
            $table->unsignedSmallInteger('year');
            $table->decimal('days', 5, 1)->nullable();
            $table->string('reason', 500);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index(['user_id', 'leave_type_id', 'year']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leave_adjustments');
    }
};
