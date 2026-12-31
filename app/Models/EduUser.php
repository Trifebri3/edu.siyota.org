<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Foundation\Auth\User as Authenticatable;

class EduUser extends Authenticatable
{
    use HasUuids;

    protected $table = 'edu_users';

    protected $fillable = [
        'core_user_id', 'yota_id', 'full_name', 'email', 'avatar_url', 'role', 'account_status',
    ];

    public function isSuperAdmin(): bool
    {
        return $this->role === 'super_admin';
    }

    public function isClassManager(): bool
    {
        return in_array($this->role, ['super_admin', 'class_manager', 'admin_edu'], true);
    }

    public function isMentor(): bool
    {
        return in_array($this->role, ['super_admin', 'mentor', 'facilitator'], true);
    }

    public function canSwitchToLearner(): bool
    {
        return $this->isClassManager() || $this->isMentor() || $this->isSuperAdmin();
    }

    public function canAccessStudio(): bool
    {
        return $this->isClassManager() || $this->isMentor();
    }
}
