<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EduClass extends Model
{
    use HasUuids;

    protected $table = 'edu_classes';

    protected $fillable = [
        'code', 'version', 'parent_class_id', 'title', 'slug', 'summary',
        'learning_objectives', 'learning_outcomes', 'competency_mapping',
        'assessment_criteria', 'estimated_hours', 'passing_grade',
        'requires_mentor_approval', 'qa_status', 'reviewed_by', 'status', 'created_by',
    ];

    protected function casts(): array
    {
        return [
            'learning_objectives' => 'array',
            'learning_outcomes' => 'array',
            'competency_mapping' => 'array',
            'requires_mentor_approval' => 'boolean',
        ];
    }

    public function modules(): HasMany
    {
        return $this->hasMany(ClassModule::class, 'edu_class_id')->orderBy('position');
    }

    public function assessments(): HasMany
    {
        return $this->hasMany(ClassAssessment::class, 'edu_class_id');
    }

    public function tracks(): BelongsToMany
    {
        return $this->belongsToMany(Track::class, 'track_class', 'edu_class_id', 'track_id')
            ->withPivot(['position', 'prerequisite_class_id', 'is_required'])
            ->withTimestamps();
    }
}
