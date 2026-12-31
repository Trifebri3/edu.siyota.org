<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Track extends Model
{
    use HasUuids;

    protected $fillable = ['sub_path_id', 'title', 'slug', 'position', 'status'];

    public function subPath(): BelongsTo
    {
        return $this->belongsTo(SubPath::class, 'sub_path_id');
    }

    public function classes(): BelongsToMany
    {
        return $this->belongsToMany(EduClass::class, 'track_class', 'track_id', 'edu_class_id')
            ->withPivot(['position', 'prerequisite_class_id', 'is_required'])
            ->orderByPivot('position')
            ->withTimestamps();
    }
}
