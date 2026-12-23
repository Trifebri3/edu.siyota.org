<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('edu_users', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('core_user_id')->unique();
            $table->string('yota_id', 30)->unique();
            $table->string('full_name', 150);
            $table->string('email', 190)->index();
            $table->string('role', 30)->default('learner');
            $table->string('account_status', 30)->default('active');
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('contents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('title', 190);
            $table->string('slug', 190)->unique();
            $table->text('summary')->nullable();
            $table->string('pillar', 80)->nullable();
            $table->unsignedInteger('estimated_minutes')->default(10);
            $table->string('status', 30)->default('published');
            $table->uuid('created_by');
            $table->timestamps();
        });

        Schema::create('content_blocks', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('content_id');
            $table->string('block_type', 40);
            $table->unsignedInteger('position')->default(0);
            $table->json('payload');
            $table->timestamps();

            $table->index(['content_id', 'position']);
            $table->foreign('content_id')->references('id')->on('contents')->cascadeOnDelete();
        });

        Schema::create('learning_paths', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('title', 190);
            $table->string('slug', 190)->unique();
            $table->text('description')->nullable();
            $table->unsignedTinyInteger('min_pass_score')->default(70);
            $table->boolean('issue_certificate')->default(true);
            $table->string('status', 30)->default('published');
            $table->uuid('created_by');
            $table->timestamps();
        });

        Schema::create('learning_path_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('learning_path_id');
            $table->string('section_title', 150)->nullable();
            $table->string('item_type', 40)->default('content');
            $table->uuid('content_id')->nullable();
            $table->string('title', 190);
            $table->unsignedInteger('position')->default(0);
            $table->boolean('is_required')->default(true);
            $table->uuid('prerequisite_item_id')->nullable();
            $table->unsignedTinyInteger('weight_percent')->default(0);
            $table->unsignedInteger('due_days_after_enroll')->nullable();
            $table->timestamps();

            $table->index(['learning_path_id', 'position']);
            $table->foreign('learning_path_id')->references('id')->on('learning_paths')->cascadeOnDelete();
            $table->foreign('content_id')->references('id')->on('contents')->nullOnDelete();
        });

        Schema::create('learning_products', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('learning_path_id');
            $table->string('title', 190);
            $table->string('slug', 190)->unique();
            $table->string('learning_type', 40);
            $table->string('pillar', 80);
            $table->string('level', 30)->default('beginner');
            $table->unsignedInteger('duration_minutes')->default(60);
            $table->text('description')->nullable();
            $table->string('access_mode', 30)->default('free');
            $table->unsignedBigInteger('price_idr')->default(0);
            $table->string('mandatory_for_role', 60)->nullable();
            $table->boolean('has_certificate')->default(true);
            $table->string('status', 30)->default('published');
            $table->uuid('created_by');
            $table->timestamps();

            $table->index(['learning_type', 'status']);
            $table->foreign('learning_path_id')->references('id')->on('learning_paths')->restrictOnDelete();
        });

        Schema::create('enrollments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('learning_product_id');
            $table->uuid('core_user_id');
            $table->string('source', 30)->default('self');
            $table->string('status', 30)->default('not_started');
            $table->unsignedTinyInteger('progress_percent')->default(0);
            $table->timestamp('enrolled_at')->useCurrent();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->unique(['learning_product_id', 'core_user_id']);
            $table->foreign('learning_product_id')->references('id')->on('learning_products')->cascadeOnDelete();
        });

        Schema::create('content_progress', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('enrollment_id');
            $table->uuid('learning_path_item_id');
            $table->string('status', 30)->default('viewed');
            $table->decimal('score', 5, 2)->nullable();
            $table->timestamps();

            $table->unique(['enrollment_id', 'learning_path_item_id']);
            $table->foreign('enrollment_id')->references('id')->on('enrollments')->cascadeOnDelete();
            $table->foreign('learning_path_item_id')->references('id')->on('learning_path_items')->cascadeOnDelete();
        });

        Schema::create('submissions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('enrollment_id');
            $table->uuid('learning_path_item_id');
            $table->string('submission_type', 30)->default('essay');
            $table->text('answer_text')->nullable();
            $table->text('attachment_url')->nullable();
            $table->string('status', 30)->default('submitted');
            $table->decimal('score', 5, 2)->nullable();
            $table->text('facilitator_feedback')->nullable();
            $table->uuid('graded_by')->nullable();
            $table->timestamp('submitted_at')->useCurrent();
            $table->timestamp('graded_at')->nullable();
            $table->timestamps();

            $table->foreign('enrollment_id')->references('id')->on('enrollments')->cascadeOnDelete();
            $table->foreign('learning_path_item_id')->references('id')->on('learning_path_items')->cascadeOnDelete();
        });

        Schema::create('certificates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('enrollment_id');
            $table->uuid('core_user_id');
            $table->string('certificate_number', 60)->unique();
            $table->string('verification_code', 80)->unique();
            $table->string('program_title', 190);
            $table->timestamp('issued_at')->useCurrent();
            $table->timestamps();

            $table->foreign('enrollment_id')->references('id')->on('enrollments')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        foreach ([
            'certificates', 'submissions', 'content_progress', 'enrollments',
            'learning_products', 'learning_path_items', 'learning_paths',
            'content_blocks', 'contents', 'edu_users',
        ] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
