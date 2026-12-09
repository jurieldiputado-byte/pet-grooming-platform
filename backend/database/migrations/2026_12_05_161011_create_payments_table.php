<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            // Each appointment can have one payment record.
            $table->foreignId('appointment_id')
                ->unique()
                ->constrained('appointments')
                ->cascadeOnDelete();

            // Amount actually recorded as paid.
            $table->decimal('amount', 10, 2);

            // unpaid or paid
            $table->string('status')->default('unpaid');

            // cash, gcash, bank_transfer, or other
            $table->string('payment_method')->nullable();

            // Reference number for GCash or bank transfers.
            $table->string('reference_number')->nullable();

            // Date and time the payment was recorded.
            $table->timestamp('paid_at')->nullable();

            // Optional notes from the admin.
            $table->text('notes')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
