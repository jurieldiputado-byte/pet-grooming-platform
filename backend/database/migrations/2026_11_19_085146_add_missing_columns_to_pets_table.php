<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('pets', function (Blueprint $table) {
            if (!Schema::hasColumn('pets', 'user_id')) {
                $table->foreignId('user_id')
                    ->after('id')
                    ->constrained('users')
                    ->cascadeOnDelete();
            }

            if (!Schema::hasColumn('pets', 'name')) {
                $table->string('name');
            }

            if (!Schema::hasColumn('pets', 'species')) {
                $table->string('species');
            }

            if (!Schema::hasColumn('pets', 'breed')) {
                $table->string('breed')->nullable();
            }

            if (!Schema::hasColumn('pets', 'gender')) {
                $table->string('gender')->nullable();
            }

            if (!Schema::hasColumn('pets', 'birth_date')) {
                $table->date('birth_date')->nullable();
            }

            if (!Schema::hasColumn('pets', 'notes')) {
                $table->text('notes')->nullable();
            }
        });
    }

    public function down(): void
    {
        // No automatic rollback to protect existing data.
    }
};