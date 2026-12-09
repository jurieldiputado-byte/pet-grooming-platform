<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The original create_appointments_table migration already creates
        // these columns. Keep this compatibility migration safe for older DBs.
        Schema::table('appointments', function (Blueprint $table) {
            if (!Schema::hasColumn('appointments', 'user_id')) {
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            }
            if (!Schema::hasColumn('appointments', 'pet_id')) {
                $table->foreignId('pet_id')->constrained()->cascadeOnDelete();
            }
            if (!Schema::hasColumn('appointments', 'service_id')) {
                $table->foreignId('service_id')->constrained()->restrictOnDelete();
            }
            if (!Schema::hasColumn('appointments', 'groomer_profile_id')) {
                $table->foreignId('groomer_profile_id')->nullable()->constrained()->nullOnDelete();
            }
            if (!Schema::hasColumn('appointments', 'appointment_date')) {
                $table->date('appointment_date');
            }
            if (!Schema::hasColumn('appointments', 'start_time')) {
                $table->time('start_time');
            }
            if (!Schema::hasColumn('appointments', 'end_time')) {
                $table->time('end_time');
            }
            if (!Schema::hasColumn('appointments', 'status')) {
                $table->string('status')->default('pending');
            }
            if (!Schema::hasColumn('appointments', 'total_price')) {
                $table->decimal('total_price', 10, 2)->default(0);
            }
            if (!Schema::hasColumn('appointments', 'notes')) {
                $table->text('notes')->nullable();
            }
        });
    }

    public function down(): void
    {
        // Intentionally non-destructive: this migration only repairs legacy schemas.
    }
};
