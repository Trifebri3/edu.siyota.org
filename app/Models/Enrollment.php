<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Enrollment extends Model
{
    use HasUuids;

    protected $fillable = [
        'learning_product_id', 'core_user_id', 'source', 'status',
        'progress_percent', 'enrolled_at', 'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'enrolled_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(LearningProduct::class, 'learning_product_id');
    }

    public function progressItems(): HasMany
    {
        return $this->hasMany(ContentProgress::class);
    }
}
