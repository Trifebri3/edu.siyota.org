<?php

namespace App\Services;

use App\Models\AssessmentSubmission;
use App\Models\ClassAssessment;
use App\Models\EduClass;
use App\Models\EduUser;
use App\Models\MentorAssignment;

class AssessmentEngineService
{
    public function validateClassWeights(EduClass $eduClass): bool
    {
        $totalWeight = (int) ClassAssessment::where('edu_class_id', $eduClass->id)->sum('weight_percent');

        return $totalWeight === 100;
    }

    public function computeFinalScore(string $coreUserId, EduClass $eduClass): float
    {
        $assessments = ClassAssessment::where('edu_class_id', $eduClass->id)->get();
        if ($assessments->isEmpty()) {
            return 100.0;
        }

        $total = 0.0;

        foreach ($assessments as $assessment) {
            $bestScore = AssessmentSubmission::where('class_assessment_id', $assessment->id)
                ->where('core_user_id', $coreUserId)
                ->whereIn('status', ['auto_graded', 'graded', 'approved'])
                ->max('score');

            $numericScore = $bestScore !== null ? (float) $bestScore : 0.0;
            $total += ($numericScore * $assessment->weight_percent) / 100;
        }

        return round($total, 2);
    }

    public function gradeSubmission(
        EduUser $grader,
        AssessmentSubmission $submission,
        float $score,
        ?string $feedback = null,
        string $status = 'graded',
    ): AssessmentSubmission {
        $assessment = $submission->assessment;
        abort_unless($assessment !== null, 404);

        if ($grader->role !== 'super_admin') {
            $isAssigned = MentorAssignment::where('mentor_core_user_id', $grader->core_user_id)
                ->where('learner_core_user_id', $submission->core_user_id)
                ->where('edu_class_id', $assessment->edu_class_id)
                ->exists();

            abort_unless($isAssigned, 403, 'Mentor hanya dapat menilai peserta yang ditugaskan kepadanya.');
        }

        $boundedScore = max(0, min(100, $score));

        $submission->update([
            'score' => $boundedScore,
            'feedback' => $feedback,
            'graded_by' => $grader->core_user_id,
            'graded_at' => now(),
            'status' => $status,
        ]);

        return $submission->fresh();
    }
}
