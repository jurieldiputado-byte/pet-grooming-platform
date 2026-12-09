<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Ensure one grooming report per appointment. The check avoids a
        // duplicate index when upgrading databases created from older snapshots.
        if (!Schema::hasIndex('grooming_records', ['appointment_id'], 'unique')) {
            Schema::table('grooming_records', function (Blueprint $table) {
                $table->unique('appointment_id');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasIndex('grooming_records', ['appointment_id'], 'unique')) {
            Schema::table('grooming_records', function (Blueprint $table) {
                $table->dropUnique(['appointment_id']);
            });
        }
    }
};
