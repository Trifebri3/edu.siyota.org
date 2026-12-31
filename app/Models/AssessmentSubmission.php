<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AssessmentSubmission extends Model
{
    use HasUuids;

    protected $fillable = [
        'class_assessment_id', 'core_user_id', 'attempt_number',
        'answers', 'submission_file_url', 'score', 'feedback',
        'graded_by', 'graded_at', 'status',
    ];

    protected function casts(): array
    {
        return [
            'answers' => 'array',
            'graded_at' => 'datetime',
        ];
    }

    public function assessment(): BelongsTo
    {
        return $this->belongsTo(ClassAssessment::class, 'class_assessment_id');
    }
}
