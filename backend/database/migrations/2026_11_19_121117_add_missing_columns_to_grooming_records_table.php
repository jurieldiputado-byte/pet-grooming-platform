<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The original table contains grooming_details/products_used/recommendations.
        // The current API model uses these normalized fields instead.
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
    }

    public function down(): void
    {
        // Keep added columns to avoid deleting presentation records on rollback.
    }
};
