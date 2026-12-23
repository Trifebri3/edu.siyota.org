<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LearningProduct extends Model
{
    use HasUuids;

    protected $fillable = [
        'learning_path_id', 'title', 'slug', 'learning_type', 'pillar',
        'level', 'duration_minutes', 'description', 'access_mode',
        'price_idr', 'mandatory_for_role', 'has_certificate', 'status', 'created_by',
    ];

    protected function casts(): array
    {
        return [
            'has_certificate' => 'boolean',
        ];
    }

    public function learningPath(): BelongsTo
    {
        return $this->belongsTo(LearningPath::class);
    }
}
