<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LearningActivity extends Model
{
    use HasUuids;

    protected $fillable = [
        'module_id', 'title', 'activity_type', 'position', 'is_required',
        'min_watch_percent', 'min_listen_percent', 'requires_reading_confirmation',
        'requires_submission', 'min_score', 'requires_mentor_approval',
        'estimated_minutes', 'xp_reward', 'prerequisite_activity_id', 'status', 'payload',
    ];

    protected function casts(): array
    {
        return [
            'is_required' => 'boolean',
            'requires_reading_confirmation' => 'boolean',
            'requires_submission' => 'boolean',
            'requires_mentor_approval' => 'boolean',
            'payload' => 'array',
        ];
    }

    public function module(): BelongsTo
    {
        return $this->belongsTo(ClassModule::class, 'module_id');
    }
}
