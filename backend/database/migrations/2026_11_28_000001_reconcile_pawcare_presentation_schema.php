<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Safely fills columns used by the current models/controllers when upgrading
     * a local database created from an earlier project snapshot.
     */
    public function up(): void
    {
        Schema::table('availabilities', function (Blueprint $table) {
            if (!Schema::hasColumn('availabilities', 'groomer_profile_id')) {
                $table->foreignId('groomer_profile_id')->nullable()->constrained('groomer_profiles')->nullOnDelete();
            }
        });

        if (Schema::hasColumn('availabilities', 'groomer_id') && Schema::hasColumn('availabilities', 'groomer_profile_id')) {
            DB::table('availabilities')
                ->whereNull('groomer_profile_id')
                ->update(['groomer_profile_id' => DB::raw('groomer_id')]);
        }

        Schema::table('grooming_records', function (Blueprint $table) {
            if (!Schema::hasColumn('grooming_records', 'pet_id')) {
                $table->foreignId('pet_id')->nullable()->constrained()->nullOnDelete();
            }
            if (!Schema::hasColumn('grooming_records', 'services_performed')) {
                $table->text('services_performed')->nullable();
            }
            if (!Schema::hasColumn('grooming_records', 'notes')) {
                $table->text('notes')->nullable();
            }
            if (!Schema::hasColumn('grooming_records', 'grooming_date')) {
                $table->date('grooming_date')->nullable();
            }
        });

        Schema::table('appointments', function (Blueprint $table) {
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

        Schema::table('inquiries', function (Blueprint $table) {
            if (!Schema::hasColumn('inquiries', 'status')) {
                $table->string('status')->default('open');
            }
            if (!Schema::hasColumn('inquiries', 'admin_reply')) {
                $table->text('admin_reply')->nullable();
            }
        });
    }

    public function down(): void
    {
        // Non-destructive repair migration; intentionally leaves data intact.
    }
};
