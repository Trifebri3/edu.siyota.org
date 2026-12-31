<?php

namespace App\Services;

use App\Models\ActivityCompletion;
use App\Models\ClassEnrollment;
use App\Models\EduClass;
use App\Models\LearningActivity;
use App\Models\Track;

class ActivityGatingService
{
    public function __construct(
        private readonly AssessmentEngineService $assessmentEngine,
    ) {}

    /**
     * @return array{allowed: bool, reason: string|null}
     */
    public function canAccessActivity(string $coreUserId, LearningActivity $activity): array
    {
        if (! $activity->prerequisite_activity_id) {
            return ['allowed' => true, 'reason' => null];
        }

        $prereqDone = ActivityCompletion::where('core_user_id', $coreUserId)
            ->where('learning_activity_id', $activity->prerequisite_activity_id)
            ->where('status', 'completed')
            ->exists();

        if (! $prereqDone) {
            return ['allowed' => false, 'reason' => 'Selesaikan aktivitas prasyarat terlebih dahulu.'];
        }

        return ['allowed' => true, 'reason' => null];
    }

    /**
     * @return array{allowed: bool, reason: string|null}
     */
    public function canAccessClass(string $coreUserId, Track $track, EduClass $eduClass): array
    {
        $pivot = $track->classes()->where('edu_classes.id', $eduClass->id)->first()?->pivot;
        if (! $pivot || ! $pivot->prerequisite_class_id) {
            return ['allowed' => true, 'reason' => null];
        }

        $passedPrereq = ClassEnrollment::where('core_user_id', $coreUserId)
            ->where('edu_class_id', $pivot->prerequisite_class_id)
            ->where('status', 'passed')
            ->exists();

        if (! $passedPrereq) {
            return ['allowed' => false, 'reason' => 'Kelas ini terkunci hingga kelas prasyarat dinyatakan lulus.'];
        }

        return ['allowed' => true, 'reason' => null];
    }

    /**
     * @return array{passed: bool, final_score: float, missing_required_count: int, reason: string|null}
     */
    public function evaluateClassCompletion(string $coreUserId, EduClass $eduClass): array
    {
        $requiredActivityIds = LearningActivity::query()
            ->whereHas('module', fn ($q) => $q->where('edu_class_id', $eduClass->id))
            ->where('is_required', true)
            ->where('status', 'published')
            ->pluck('id');

        $completedCount = ActivityCompletion::where('core_user_id', $coreUserId)
            ->whereIn('learning_activity_id', $requiredActivityIds)
            ->where('status', 'completed')
            ->count();

        $missingRequired = max(0, $requiredActivityIds->count() - $completedCount);
        $finalScore = $this->assessmentEngine->computeFinalScore($coreUserId, $eduClass);

        $enrollment = ClassEnrollment::firstOrCreate(
            ['core_user_id' => $coreUserId, 'edu_class_id' => $eduClass->id],
            ['status' => 'in_progress']
        );

        if ($missingRequired > 0) {
            $enrollment->update(['final_score' => $finalScore, 'status' => 'in_progress']);

            return [
                'passed' => false,
                'final_score' => $finalScore,
                'missing_required_count' => $missingRequired,
                'reason' => 'Masih ada aktivitas wajib yang belum diselesaikan.',
            ];
        }

        if ($finalScore < $eduClass->passing_grade) {
            $enrollment->update(['final_score' => $finalScore, 'status' => 'failed']);

            return [
                'passed' => false,
                'final_score' => $finalScore,
                'missing_required_count' => 0,
                'reason' => 'Nilai akhir belum memenuhi passing grade kelas.',
            ];
        }

        if ($eduClass->requires_mentor_approval && ! $enrollment->mentor_approved) {
            $enrollment->update(['final_score' => $finalScore, 'status' => 'pending_approval']);

            return [
                'passed' => false,
                'final_score' => $finalScore,
                'missing_required_count' => 0,
                'reason' => 'Menunggu persetujuan mentor.',
            ];
        }

        $enrollment->update([
            'final_score' => $finalScore,
            'status' => 'passed',
            'passed_at' => now(),
        ]);

        return [
            'passed' => true,
            'final_score' => $finalScore,
            'missing_required_count' => 0,
            'reason' => null,
        ];
    }
}
