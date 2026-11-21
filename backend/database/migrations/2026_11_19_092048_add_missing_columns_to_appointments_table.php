<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {

            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('pet_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('service_id')
                ->constrained()
                ->restrictOnDelete();

            $table->foreignId('groomer_profile_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();

            $table->date('appointment_date');
            $table->time('start_time');
            $table->time('end_time');

            $table->string('status')->default('pending');
            $table->decimal('total_price', 10, 2);
            $table->text('notes')->nullable();

        });
    }

    public function down(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->dropForeign(['pet_id']);
            $table->dropForeign(['service_id']);
            $table->dropForeign(['groomer_profile_id']);

            $table->dropColumn([
                'user_id',
                'pet_id',
                'service_id',
                'groomer_profile_id',
                'appointment_date',
                'start_time',
                'end_time',
                'status',
                'total_price',
                'notes',
            ]);
        });
    }
};