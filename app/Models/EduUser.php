<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Foundation\Auth\User as Authenticatable;

class EduUser extends Authenticatable
{
    use HasUuids;

    protected $table = 'edu_users';

    protected $fillable = [
        'core_user_id', 'yota_id', 'full_name', 'email', 'role', 'account_status',
    ];

    public function canAccessStudio(): bool
    {
        return in_array($this->role, ['super_admin', 'admin_edu', 'facilitator'], true);
    }
}
