<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SubPath extends Model
{
    use HasUuids;

    protected $fillable = ['career_path_id', 'title', 'slug', 'position', 'status'];

    public function careerPath(): BelongsTo
    {
        return $this->belongsTo(CareerPath::class, 'career_path_id');
    }

    public function tracks(): HasMany
    {
        return $this->hasMany(Track::class, 'sub_path_id')->orderBy('position');
    }
}
