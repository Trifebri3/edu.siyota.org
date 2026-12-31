<?php

namespace Tests\Feature;

use App\Models\ActivityCompletion;
use App\Models\AssessmentSubmission;
use App\Models\CareerPath;
use App\Models\ClassAssessment;
use App\Models\ClassEnrollment;
use App\Models\ClassModule;
use App\Models\EduClass;
use App\Models\EduUser;
use App\Models\LearningActivity;
use App\Models\MentorAssignment;
use App\Models\SubPath;
use App\Models\Track;
use App\Services\ActivityGatingService;
use App\Services\AssessmentEngineService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Tests\TestCase;

class YotaEduV2CoreTest extends TestCase
{
    use RefreshDatabase;

    public function test_reusable_class_referenced_by_multiple_tracks_without_duplication(): void
    {
        $creatorId = (string) Str::uuid();

        $pathA = CareerPath::create(['title' => 'Tech Path', 'slug' => 'tech-path', 'created_by' => $creatorId]);
        $subA = SubPath::create(['career_path_id' => $pathA->id, 'title' => 'Core', 'slug' => 'core-a']);
        $trackA = Track::create(['sub_path_id' => $subA->id, 'title' => 'Track A', 'slug' => 'track-a']);

        $pathB = CareerPath::create(['title' => 'Resilience Path', 'slug' => 'resilience-path', 'created_by' => $creatorId]);
        $subB = SubPath::create(['career_path_id' => $pathB->id, 'title' => 'Core', 'slug' => 'core-b']);
        $trackB = Track::create(['sub_path_id' => $subB->id, 'title' => 'Track B', 'slug' => 'track-b']);

        $sharedClass = EduClass::create([
            'code' => 'CLS-ETHICS',
            'version' => 1,
            'title' => 'Etika & Kolaborasi YOTA',
            'slug' => 'etika-kolaborasi-v1',
            'created_by' => $creatorId,
        ]);

        $trackA->classes()->attach($sharedClass->id, ['id' => (string) Str::uuid(), 'position' => 1]);
        $trackB->classes()->attach($sharedClass->id, ['id' => (string) Str::uuid(), 'position' => 1]);

        $this->assertSame(1, EduClass::where('code', 'CLS-ETHICS')->count());
        $this->assertSame(2, $sharedClass->tracks()->count());
    }

    public function test_assessment_weights_must_total_100_percent(): void
    {
        $creatorId = (string) Str::uuid();
        $cls = EduClass::create([
            'code' => 'CLS-101',
            'version' => 1,
            'title' => 'Test Class',
            'slug' => 'test-class-1',
            'created_by' => $creatorId,
        ]);

        ClassAssessment::create([
            'edu_class_id' => $cls->id,
            'title' => 'Quiz',
            'assessment_type' => 'quiz',
            'weight_percent' => 20,
        ]);
        ClassAssessment::create([
            'edu_class_id' => $cls->id,
            'title' => 'Assignment',
            'assessment_type' => 'assignment',
            'weight_percent' => 50,
        ]);

        $engine = app(AssessmentEngineService::class);
        $this->assertFalse($engine->validateClassWeights($cls));

        ClassAssessment::create([
            'edu_class_id' => $cls->id,
            'title' => 'Final Assessment',
            'assessment_type' => 'final_assessment',
            'weight_percent' => 30,
        ]);

        $this->assertTrue($engine->validateClassWeights($cls));
    }

    public function test_optional_activity_does_not_block_graduation_and_passing_grade_is_enforced(): void
    {
        $creatorId = (string) Str::uuid();
        $learnerId = (string) Str::uuid();

        $cls = EduClass::create([
            'code' => 'CLS-202',
            'version' => 1,
            'title' => 'Disaster Readiness',
            'slug' => 'disaster-readiness',
            'passing_grade' => 75,
            'created_by' => $creatorId,
        ]);

        $module = ClassModule::create(['edu_class_id' => $cls->id, 'title' => 'Module 1', 'position' => 1]);
        $reqAct = LearningActivity::create([
            'module_id' => $module->id,
            'title' => 'Materi Wajib',
            'activity_type' => 'rich_text',
            'position' => 1,
            'is_required' => true,
        ]);
        LearningActivity::create([
            'module_id' => $module->id,
            'title' => 'Materi Tambahan Opsional',
            'activity_type' => 'podcast',
            'position' => 2,
            'is_required' => false,
        ]);

        $quiz = ClassAssessment::create(['edu_class_id' => $cls->id, 'title' => 'Quiz', 'assessment_type' => 'quiz', 'weight_percent' => 40]);
        $final = ClassAssessment::create(['edu_class_id' => $cls->id, 'title' => 'Final', 'assessment_type' => 'final_assessment', 'weight_percent' => 60]);

        ActivityCompletion::create([
            'core_user_id' => $learnerId,
            'learning_activity_id' => $reqAct->id,
            'status' => 'completed',
            'completed_at' => now(),
        ]);

        // Weighted score: (50 * 0.4) + (60 * 0.6) = 20 + 36 = 56 (< 75) -> FAIL
        AssessmentSubmission::create(['class_assessment_id' => $quiz->id, 'core_user_id' => $learnerId, 'score' => 50, 'status' => 'auto_graded']);
        AssessmentSubmission::create(['class_assessment_id' => $final->id, 'core_user_id' => $learnerId, 'score' => 60, 'status' => 'auto_graded']);

        $gating = app(ActivityGatingService::class);
        $resFail = $gating->evaluateClassCompletion($learnerId, $cls);
        $this->assertFalse($resFail['passed']);
        $this->assertSame(56.0, $resFail['final_score']);

        // Retake Final with 95 -> (50 * 0.4) + (95 * 0.6) = 20 + 57 = 77 (>= 75) -> PASS even though optional podcast is untouched!
        AssessmentSubmission::create(['class_assessment_id' => $final->id, 'core_user_id' => $learnerId, 'attempt_number' => 2, 'score' => 95, 'status' => 'auto_graded']);

        $resPass = $gating->evaluateClassCompletion($learnerId, $cls);
        $this->assertTrue($resPass['passed']);
        $this->assertSame(77.0, $resPass['final_score']);
    }

    public function test_mentor_can_only_grade_assigned_learners(): void
    {
        $mentor = EduUser::create([
            'core_user_id' => (string) Str::uuid(),
            'yota_id' => 'YT-M01',
            'full_name' => 'Mentor A',
            'email' => 'mentor@siyota.or.id',
            'role' => 'mentor',
        ]);
        $unassignedLearnerId = (string) Str::uuid();
        $cls = EduClass::create([
            'code' => 'CLS-303',
            'version' => 1,
            'title' => 'Mentoring Class',
            'slug' => 'mentoring-class',
            'created_by' => $mentor->core_user_id,
        ]);
        $assessment = ClassAssessment::create([
            'edu_class_id' => $cls->id,
            'title' => 'Project',
            'assessment_type' => 'project',
            'grading_mode' => 'manual',
            'weight_percent' => 100,
        ]);
        $sub = AssessmentSubmission::create([
            'class_assessment_id' => $assessment->id,
            'core_user_id' => $unassignedLearnerId,
            'status' => 'submitted',
        ]);

        $engine = app(AssessmentEngineService::class);

        $this->expectException(HttpException::class);
        $engine->gradeSubmission($mentor, $sub, 90, 'Good');
    }

    public function test_locked_prerequisite_class_cannot_be_accessed_until_prerequisite_passed(): void
    {
        $creatorId = (string) Str::uuid();
        $learnerId = (string) Str::uuid();

        $path = CareerPath::create(['title' => 'Academy', 'slug' => 'academy', 'created_by' => $creatorId]);
        $sub = SubPath::create(['career_path_id' => $path->id, 'title' => 'Sub', 'slug' => 'sub']);
        $track = Track::create(['sub_path_id' => $sub->id, 'title' => 'Track', 'slug' => 'track']);

        $c1 = EduClass::create(['code' => 'C1', 'version' => 1, 'title' => 'Class 1', 'slug' => 'c1', 'created_by' => $creatorId]);
        $c2 = EduClass::create(['code' => 'C2', 'version' => 1, 'title' => 'Class 2', 'slug' => 'c2', 'created_by' => $creatorId]);

        $track->classes()->attach($c1->id, ['id' => (string) Str::uuid(), 'position' => 1]);
        $track->classes()->attach($c2->id, ['id' => (string) Str::uuid(), 'position' => 2, 'prerequisite_class_id' => $c1->id]);

        $gating = app(ActivityGatingService::class);
        $this->assertFalse($gating->canAccessClass($learnerId, $track, $c2)['allowed']);

        ClassEnrollment::create(['core_user_id' => $learnerId, 'edu_class_id' => $c1->id, 'status' => 'passed', 'final_score' => 90, 'passed_at' => now()]);
        $this->assertTrue($gating->canAccessClass($learnerId, $track, $c2)['allowed']);
    }
}
