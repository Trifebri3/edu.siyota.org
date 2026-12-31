<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('career_paths')) {
            Schema::create('career_paths', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->string('title', 190);
                $table->string('slug', 190)->unique();
                $table->text('description')->nullable();
                $table->string('pillar', 80)->default('General');
                $table->boolean('is_mandatory')->default(false);
                $table->string('mandatory_for_role', 60)->nullable();
                $table->string('status', 30)->default('draft');
                $table->uuid('created_by');
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('sub_paths')) {
            Schema::create('sub_paths', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('career_path_id');
                $table->string('title', 190);
                $table->string('slug', 190);
                $table->unsignedInteger('position')->default(0);
                $table->string('status', 30)->default('published');
                $table->timestamps();

                $table->foreign('career_path_id')->references('id')->on('career_paths')->cascadeOnDelete();
            });
        }

        if (! Schema::hasTable('tracks')) {
            Schema::create('tracks', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('sub_path_id');
                $table->string('title', 190);
                $table->string('slug', 190);
                $table->unsignedInteger('position')->default(0);
                $table->string('status', 30)->default('published');
                $table->timestamps();

                $table->foreign('sub_path_id')->references('id')->on('sub_paths')->cascadeOnDelete();
            });
        }

        if (! Schema::hasTable('edu_classes')) {
            Schema::create('edu_classes', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->string('code', 60);
                $table->unsignedInteger('version')->default(1);
                $table->uuid('parent_class_id')->nullable();
                $table->string('title', 190);
                $table->string('slug', 190)->unique();
                $table->text('summary')->nullable();
                $table->json('learning_objectives')->nullable();
                $table->json('learning_outcomes')->nullable();
                $table->json('competency_mapping')->nullable();
                $table->text('assessment_criteria')->nullable();
                $table->decimal('estimated_hours', 5, 2)->default(1.0);
                $table->unsignedTinyInteger('passing_grade')->default(70);
                $table->boolean('requires_mentor_approval')->default(false);
                $table->string('qa_status', 30)->default('pending');
                $table->uuid('reviewed_by')->nullable();
                $table->string('status', 30)->default('draft');
                $table->uuid('created_by');
                $table->timestamps();

                $table->index(['code', 'version']);
            });
        }

        if (! Schema::hasTable('track_class')) {
            Schema::create('track_class', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('track_id');
                $table->uuid('edu_class_id');
                $table->unsignedInteger('position')->default(0);
                $table->uuid('prerequisite_class_id')->nullable();
                $table->boolean('is_required')->default(true);
                $table->timestamps();

                $table->unique(['track_id', 'edu_class_id']);
                $table->foreign('track_id')->references('id')->on('tracks')->cascadeOnDelete();
                $table->foreign('edu_class_id')->references('id')->on('edu_classes')->cascadeOnDelete();
            });
        }

        if (! Schema::hasTable('class_modules')) {
            Schema::create('class_modules', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('edu_class_id');
                $table->string('title', 190);
                $table->text('description')->nullable();
                $table->unsignedInteger('position')->default(0);
                $table->timestamps();

                $table->foreign('edu_class_id')->references('id')->on('edu_classes')->cascadeOnDelete();
            });
        }

        if (! Schema::hasTable('learning_activities')) {
            Schema::create('learning_activities', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('module_id');
                $table->string('title', 190);
                $table->string('activity_type', 40);
                $table->unsignedInteger('position')->default(0);
                $table->boolean('is_required')->default(true);
                $table->unsignedTinyInteger('min_watch_percent')->nullable();
                $table->unsignedTinyInteger('min_listen_percent')->nullable();
                $table->boolean('requires_reading_confirmation')->default(false);
                $table->boolean('requires_submission')->default(false);
                $table->unsignedTinyInteger('min_score')->nullable();
                $table->boolean('requires_mentor_approval')->default(false);
                $table->unsignedInteger('estimated_minutes')->default(10);
                $table->unsignedInteger('xp_reward')->default(15);
                $table->uuid('prerequisite_activity_id')->nullable();
                $table->string('status', 30)->default('published');
                $table->json('payload')->nullable();
                $table->timestamps();

                $table->index(['module_id', 'position']);
                $table->foreign('module_id')->references('id')->on('class_modules')->cascadeOnDelete();
            });
        }

        if (! Schema::hasTable('activity_completions')) {
            Schema::create('activity_completions', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('core_user_id');
                $table->uuid('learning_activity_id');
                $table->string('status', 30)->default('not_started');
                $table->unsignedTinyInteger('watch_percent')->default(0);
                $table->unsignedTinyInteger('listen_percent')->default(0);
                $table->boolean('reading_confirmed')->default(false);
                $table->decimal('score', 5, 2)->nullable();
                $table->unsignedInteger('xp_awarded')->default(0);
                $table->timestamp('completed_at')->nullable();
                $table->timestamps();

                $table->unique(['core_user_id', 'learning_activity_id']);
                $table->foreign('learning_activity_id')->references('id')->on('learning_activities')->cascadeOnDelete();
            });
        }

        if (! Schema::hasTable('class_enrollments')) {
            Schema::create('class_enrollments', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('core_user_id');
                $table->uuid('edu_class_id');
                $table->string('status', 30)->default('enrolled');
                $table->decimal('final_score', 5, 2)->nullable();
                $table->boolean('mentor_approved')->default(false);
                $table->uuid('mentor_id')->nullable();
                $table->timestamp('passed_at')->nullable();
                $table->timestamps();

                $table->unique(['core_user_id', 'edu_class_id']);
                $table->foreign('edu_class_id')->references('id')->on('edu_classes')->cascadeOnDelete();
            });
        }

        if (! Schema::hasTable('class_assessments')) {
            Schema::create('class_assessments', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('edu_class_id');
                $table->uuid('learning_activity_id')->nullable();
                $table->string('title', 190);
                $table->string('assessment_type', 40);
                $table->string('grading_mode', 20)->default('auto');
                $table->unsignedTinyInteger('weight_percent');
                $table->unsignedTinyInteger('max_attempts')->default(3);
                $table->json('rubric')->nullable();
                $table->json('questions')->nullable();
                $table->timestamps();

                $table->foreign('edu_class_id')->references('id')->on('edu_classes')->cascadeOnDelete();
            });
        }

        if (! Schema::hasTable('assessment_submissions')) {
            Schema::create('assessment_submissions', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('class_assessment_id');
                $table->uuid('core_user_id');
                $table->unsignedTinyInteger('attempt_number')->default(1);
                $table->json('answers')->nullable();
                $table->string('submission_file_url', 300)->nullable();
                $table->decimal('score', 5, 2)->nullable();
                $table->text('feedback')->nullable();
                $table->uuid('graded_by')->nullable();
                $table->timestamp('graded_at')->nullable();
                $table->string('status', 30)->default('submitted');
                $table->timestamps();

                $table->foreign('class_assessment_id')->references('id')->on('class_assessments')->cascadeOnDelete();
            });
        }

        if (! Schema::hasTable('mentor_assignments')) {
            Schema::create('mentor_assignments', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('mentor_core_user_id');
                $table->uuid('learner_core_user_id');
                $table->uuid('edu_class_id');
                $table->uuid('assigned_by');
                $table->timestamps();

                $table->unique(['mentor_core_user_id', 'learner_core_user_id', 'edu_class_id'], 'mentor_learner_class_unique');
            });
        }

        if (! Schema::hasTable('edu_audit_logs')) {
            Schema::create('edu_audit_logs', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->uuid('actor_core_user_id')->nullable();
                $table->string('action', 160);
                $table->string('target_type', 80)->nullable();
                $table->string('target_id', 80)->nullable();
                $table->json('details')->nullable();
                $table->timestamp('created_at')->useCurrent();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('edu_audit_logs');
        Schema::dropIfExists('mentor_assignments');
        Schema::dropIfExists('assessment_submissions');
        Schema::dropIfExists('class_assessments');
        Schema::dropIfExists('class_enrollments');
        Schema::dropIfExists('activity_completions');
        Schema::dropIfExists('learning_activities');
        Schema::dropIfExists('class_modules');
        Schema::dropIfExists('track_class');
        Schema::dropIfExists('edu_classes');
        Schema::dropIfExists('tracks');
        Schema::dropIfExists('sub_paths');
        Schema::dropIfExists('career_paths');
    }
};
