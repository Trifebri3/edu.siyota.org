<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class MentorAssignment extends Model
{
    use HasUuids;

    protected $fillable = [
        'mentor_core_user_id', 'learner_core_user_id', 'edu_class_id', 'assigned_by',
    ];
}
