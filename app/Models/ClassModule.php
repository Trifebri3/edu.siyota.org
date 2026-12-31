<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ClassModule extends Model
{
    use HasUuids;

    protected $fillable = ['edu_class_id', 'title', 'description', 'position'];

    public function eduClass(): BelongsTo
    {
        return $this->belongsTo(EduClass::class, 'edu_class_id');
    }

    public function activities(): HasMany
    {
        return $this->hasMany(LearningActivity::class, 'module_id')->orderBy('position');
    }
}
