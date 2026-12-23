<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ContentProgress extends Model
{
    use HasUuids;

    protected $table = 'content_progress';

    protected $fillable = [
        'enrollment_id', 'learning_path_item_id', 'status', 'score',
    ];
}
