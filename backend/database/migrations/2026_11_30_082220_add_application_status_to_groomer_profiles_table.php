<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('groomer_profiles', function (Blueprint $table) {
            $table->string('application_status')
                ->default('approved')
                ->after('is_available');
        });
    }

    public function down(): void
    {
        Schema::table('groomer_profiles', function (Blueprint $table) {
            $table->dropColumn('application_status');
        });
    }
};
