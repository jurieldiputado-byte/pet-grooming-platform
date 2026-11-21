<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('groomer_profiles', function (Blueprint $table) {
            if (!Schema::hasColumn('groomer_profiles', 'user_id')) {
                $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            }

            if (!Schema::hasColumn('groomer_profiles', 'phone')) {
                $table->string('phone')->nullable();
            }

            if (!Schema::hasColumn('groomer_profiles', 'specialization')) {
                $table->string('specialization')->nullable();
            }

            if (!Schema::hasColumn('groomer_profiles', 'bio')) {
                $table->text('bio')->nullable();
            }

            if (!Schema::hasColumn('groomer_profiles', 'is_available')) {
                $table->boolean('is_available')->default(true);
            }
        });
    }

    public function down(): void
    {
        // Keep existing data safe.
    }
};