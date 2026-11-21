<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('availabilities', function (Blueprint $table) {
            if (!Schema::hasColumn('availabilities', 'groomer_id')) {
                $table->foreignId('groomer_id')
                    ->constrained('groomer_profiles')
                    ->cascadeOnDelete();
            }

            if (!Schema::hasColumn('availabilities', 'day_of_week')) {
                $table->unsignedTinyInteger('day_of_week');
            }

            if (!Schema::hasColumn('availabilities', 'start_time')) {
                $table->time('start_time');
            }

            if (!Schema::hasColumn('availabilities', 'end_time')) {
                $table->time('end_time');
            }

            if (!Schema::hasColumn('availabilities', 'is_available')) {
                $table->boolean('is_available')->default(true);
            }
        });
    }

    public function down(): void
    {
        // Keep existing data safe.
    }
};