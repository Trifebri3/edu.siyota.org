<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClassAssessment extends Model
{
    use HasUuids;

    protected $fillable = [
        'edu_class_id', 'learning_activity_id', 'title',
        'assessment_type', 'grading_mode', 'weight_percent',
        'max_attempts', 'rubric', 'questions',
    ];

    protected function casts(): array
    {
        return [
            'rubric' => 'array',
            'questions' => 'array',
        ];
    }

    public function eduClass(): BelongsTo
    {
        return $this->belongsTo(EduClass::class, 'edu_class_id');
    }
}
