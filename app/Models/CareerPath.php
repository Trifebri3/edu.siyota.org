<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CareerPath extends Model
{
    use HasUuids;

    protected $fillable = [
        'title', 'slug', 'description', 'pillar',
        'is_mandatory', 'mandatory_for_role', 'status', 'created_by',
    ];

    protected function casts(): array
    {
        return ['is_mandatory' => 'boolean'];
    }

    public function subPaths(): HasMany
    {
        return $this->hasMany(SubPath::class, 'career_path_id')->orderBy('position');
    }
}
