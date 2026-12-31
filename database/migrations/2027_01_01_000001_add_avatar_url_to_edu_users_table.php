<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('edu_users') && ! Schema::hasColumn('edu_users', 'avatar_url')) {
            Schema::table('edu_users', function (Blueprint $table): void {
                $table->text('avatar_url')->nullable()->after('email');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('edu_users') && Schema::hasColumn('edu_users', 'avatar_url')) {
            Schema::table('edu_users', function (Blueprint $table): void {
                $table->dropColumn('avatar_url');
            });
        }
    }
};
