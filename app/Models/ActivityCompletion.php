<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ActivityCompletion extends Model
{
    use HasUuids;

    protected $fillable = [
        'core_user_id', 'learning_activity_id', 'status',
        'watch_percent', 'listen_percent', 'reading_confirmed',
        'score', 'xp_awarded', 'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'reading_confirmed' => 'boolean',
            'completed_at' => 'datetime',
        ];
    }
}
