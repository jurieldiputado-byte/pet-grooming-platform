<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            if (!Schema::hasColumn('services', 'name')) {
                $table->string('name');
            }

            if (!Schema::hasColumn('services', 'description')) {
                $table->text('description')->nullable();
            }

            if (!Schema::hasColumn('services', 'price')) {
                $table->decimal('price', 10, 2)->default(0);
            }

            if (!Schema::hasColumn('services', 'duration_minutes')) {
                $table->unsignedInteger('duration_minutes')->default(30);
            }

            if (!Schema::hasColumn('services', 'is_active')) {
                $table->boolean('is_active')->default(true);
            }
        });
    }

    public function down(): void
    {
        // Keep existing service data safe.
    }
};