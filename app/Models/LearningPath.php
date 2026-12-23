<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LearningPath extends Model
{
    use HasUuids;

    protected $fillable = [
        'title', 'slug', 'description', 'min_pass_score', 'issue_certificate', 'status', 'created_by',
    ];

    protected function casts(): array
    {
        return [
            'issue_certificate' => 'boolean',
        ];
    }

    public function items(): HasMany
    {
        return $this->hasMany(LearningPathItem::class)->orderBy('position');
    }
}
