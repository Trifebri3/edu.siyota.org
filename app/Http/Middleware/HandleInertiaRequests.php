<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $user = $request->user();

        if ($user && empty($user->avatar_url) && ! empty($user->yota_id)) {
            $cacheKey = "edu_avatar_sync:{$user->yota_id}";
            $syncedAvatar = Cache::get($cacheKey);

            if (! is_string($syncedAvatar) || $syncedAvatar === '') {
                try {
                    $hubBase = rtrim((string) config('yota.hub_url', 'https://hub.siyota.or.id'), '/');
                    $res = Http::timeout(2)->acceptJson()->get("{$hubBase}/api/public/avatar/".urlencode($user->yota_id));
                    if ($res->successful()) {
                        $url = $res->json('avatar_url');
                        if (is_string($url) && $url !== '') {
                            $syncedAvatar = $url;
                            Cache::put($cacheKey, $syncedAvatar, 300);
                        }
                    }
                } catch (\Throwable) {
                }
            }

            if (is_string($syncedAvatar) && $syncedAvatar !== '') {
                $user->forceFill(['avatar_url' => $syncedAvatar])->save();
            }
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'core_user_id' => $user->core_user_id,
                    'yota_id' => $user->yota_id,
                    'full_name' => $user->full_name,
                    'email' => $user->email,
                    'avatar_url' => $user->avatar_url,
                    'role' => $user->role,
                    'can_access_studio' => $user->canAccessStudio(),
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('flash_success'),
                'error' => fn () => $request->session()->get('flash_error'),
            ],
            'demoAuthEnabled' => app()->environment(['local', 'testing']),
        ];
    }
}
