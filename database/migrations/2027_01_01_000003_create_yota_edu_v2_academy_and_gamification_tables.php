<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('academy_resources')) {
            Schema::create('academy_resources', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->string('academy_slug', 80)->default('disaster-resilience');
                $table->string('resource_type', 40); // material, podcast, publication, article, forum_topic
                $table->string('title', 190);
                $table->string('slug', 190)->unique();
                $table->text('summary')->nullable();
                $table->longText('content_html')->nullable();
                $table->string('media_url', 300)->nullable();
                $table->string('author_name', 120)->nullable();
                $table->string('status', 30)->default('published');
                $table->uuid('created_by');
                $table->timestamps();

                $table->index(['academy_slug', 'resource_type', 'status']);
            });
        }

        if (! Schema::hasTable('academy_forum_posts')) {
            Schema::create('academy_forum_posts', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('resource_id');
                $table->uuid('core_user_id');
                $table->string('author_name', 150);
                $table->text('body');
                $table->timestamps();

                $table->foreign('resource_id')->references('id')->on('academy_resources')->cascadeOnDelete();
            });
        }

        if (! Schema::hasTable('edu_xp_ledgers')) {
            Schema::create('edu_xp_ledgers', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('core_user_id');
                $table->string('source_type', 60);
                $table->string('source_id', 100);
                $table->integer('xp_delta');
                $table->timestamp('created_at')->useCurrent();

                $table->unique(['core_user_id', 'source_type', 'source_id'], 'xp_idempotent_unique');
            });
        }

        if (! Schema::hasTable('edu_badges')) {
            Schema::create('edu_badges', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->string('code', 60)->unique();
                $table->string('name', 150);
                $table->text('description')->nullable();
                $table->string('icon', 60)->default('award');
                $table->boolean('is_special')->default(false);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('edu_user_badges')) {
            Schema::create('edu_user_badges', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('core_user_id');
                $table->uuid('badge_id');
                $table->timestamp('awarded_at')->useCurrent();

                $table->unique(['core_user_id', 'badge_id']);
                $table->foreign('badge_id')->references('id')->on('edu_badges')->cascadeOnDelete();
            });
        }

        if (! Schema::hasTable('edu_learning_goals')) {
            Schema::create('edu_learning_goals', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('core_user_id')->unique();
                $table->string('target_pillar', 80)->nullable();
                $table->unsignedTinyInteger('weekly_hours_target')->default(4);
                $table->uuid('last_activity_id')->nullable();
                $table->unsignedInteger('current_streak')->default(0);
                $table->unsignedInteger('longest_streak')->default(0);
                $table->date('last_active_date')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('edu_learning_goals');
        Schema::dropIfExists('edu_user_badges');
        Schema::dropIfExists('edu_badges');
        Schema::dropIfExists('edu_xp_ledgers');
        Schema::dropIfExists('academy_forum_posts');
        Schema::dropIfExists('academy_resources');
    }
};
