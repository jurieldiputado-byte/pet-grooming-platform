<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('inquiries', function (Blueprint $table) {
            if (!Schema::hasColumn('inquiries', 'user_id')) {
                $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            }
            if (!Schema::hasColumn('inquiries', 'subject')) {
                $table->string('subject');
            }
            if (!Schema::hasColumn('inquiries', 'message')) {
                $table->text('message');
            }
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
        // Intentionally non-destructive for existing presentation data.
    }
};
