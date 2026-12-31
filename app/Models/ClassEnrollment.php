<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ClassEnrollment extends Model
{
    use HasUuids;

    protected $fillable = [
        'core_user_id', 'edu_class_id', 'status',
        'final_score', 'mentor_approved', 'mentor_id', 'passed_at',
    ];

    protected function casts(): array
    {
        return [
            'mentor_approved' => 'boolean',
            'passed_at' => 'datetime',
        ];
    }
}
