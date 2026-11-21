<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('grooming_records', function (Blueprint $table) {
            $table->id();

            $table->foreignId('appointment_id')
                ->unique()
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('groomer_profile_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();

            $table->text('grooming_details')->nullable();
            $table->text('products_used')->nullable();
            $table->text('recommendations')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('grooming_records');
    }
};