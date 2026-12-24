<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Per-person email choices, and whether an event was also announced by email. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->json('email_prefs')->nullable()->after('avatar_path');
        });
        Schema::table('events', function (Blueprint $table) {
            $table->boolean('send_email')->default(false)->after('notify');
        });
    }

    public function down(): void
    {
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('email_prefs'));
        Schema::table('events', fn (Blueprint $table) => $table->dropColumn('send_email'));
    }
};
