<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\EduUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class KeycloakEduBffController extends Controller
{
    public function redirect(Request $request): RedirectResponse
    {
        $state = Str::random(40);
        $nonce = Str::random(40);
        $codeVerifier = Str::random(64);
        $codeChallenge = rtrim(strtr(base64_encode(hash('sha256', $codeVerifier, true)), '+/', '-_'), '=');

        $request->session()->put([
            'edu_oidc_state' => $state,
            'edu_oidc_nonce' => $nonce,
            'edu_oidc_code_verifier' => $codeVerifier,
        ]);

        $kc = config('yota.keycloak');
        $params = [
            'client_id' => $kc['client_id'],
            'redirect_uri' => $kc['redirect_uri'],
            'response_type' => 'code',
            'scope' => 'openid profile email',
            'state' => $state,
            'nonce' => $nonce,
            'code_challenge' => $codeChallenge,
            'code_challenge_method' => 'S256',
        ];

        if (! empty($kc['idp_hint'])) {
            $params['kc_idp_hint'] = $kc['idp_hint'];
        }

        $authUrl = sprintf(
            '%s/realms/%s/protocol/openid-connect/auth?%s',
            $kc['base_url'],
            $kc['realm'],
            http_build_query($params)
        );

        return redirect()->away($authUrl);
    }

    public function callback(Request $request): RedirectResponse
    {
        $expectedState = $request->session()->pull('edu_oidc_state');
        $expectedNonce = $request->session()->pull('edu_oidc_nonce');
        $codeVerifier = $request->session()->pull('edu_oidc_code_verifier');

        abort_if(! $expectedState || $request->query('state') !== $expectedState, 403, 'Invalid OIDC state.');
        abort_if(! $request->filled('code'), 400, 'Missing authorization code.');

        $kc = config('yota.keycloak');
        $tokenResponse = Http::asForm()->timeout(10)->post(
            sprintf('%s/realms/%s/protocol/openid-connect/token', $kc['base_url'], $kc['realm']),
            [
                'grant_type' => 'authorization_code',
                'client_id' => $kc['client_id'],
                'client_secret' => $kc['client_secret'],
                'redirect_uri' => $kc['redirect_uri'],
                'code' => $request->query('code'),
                'code_verifier' => $codeVerifier,
            ]
        );

        abort_unless($tokenResponse->successful(), 401, 'OIDC token exchange failed.');

        $tokens = $tokenResponse->json();
        $accessToken = (string) ($tokens['access_token'] ?? '');
        $idToken = (string) ($tokens['id_token'] ?? '');
        $idClaims = $this->decodeJwtPayload($idToken);

        if ($expectedNonce && isset($idClaims['nonce']) && $idClaims['nonce'] !== $expectedNonce) {
            abort(403, 'Invalid OIDC nonce.');
        }

        $info = Http::withToken($accessToken)->timeout(5)
            ->get(sprintf('%s/realms/%s/protocol/openid-connect/userinfo', $kc['base_url'], $kc['realm']))
            ->throw()
            ->json();

        $coreSync = Http::withToken($accessToken)->acceptJson()->timeout(5)
            ->post(config('yota.core_api_url').'/users', [
                'keycloak_sub' => (string) $info['sub'],
                'full_name' => (string) ($info['name'] ?? $info['email']),
                'email' => (string) $info['email'],
                'avatar_url' => ! empty($info['picture']) ? (string) $info['picture'] : null,
                'email_verified' => (bool) ($info['email_verified'] ?? false),
            ]);

        $coreData = $coreSync->successful() ? $coreSync->json('data') : [];
        $coreUserId = (string) ($coreData['id'] ?? Str::uuid());

        $user = EduUser::updateOrCreate(
            ['core_user_id' => $coreUserId],
            [
                'yota_id' => (string) ($coreData['yota_id'] ?? 'YT-PENDING'),
                'full_name' => (string) ($coreData['full_name'] ?? $info['name'] ?? $info['email']),
                'email' => (string) ($coreData['email'] ?? $info['email']),
                'avatar_url' => ! empty($coreData['avatar_url'])
                    ? (string) $coreData['avatar_url']
                    : (! empty($info['picture']) ? (string) $info['picture'] : null),
                'account_status' => (string) ($coreData['account_status'] ?? 'active'),
            ]
        );

        Auth::login($user, remember: true);
        $request->session()->regenerate();
        $request->session()->put([
            'edu_oidc_sub' => (string) $info['sub'],
            'edu_oidc_sid' => (string) ($idClaims['sid'] ?? ''),
            'edu_oidc_id_token_enc' => $idToken !== '' ? Crypt::encryptString($idToken) : null,
            'edu_oidc_access_token_enc' => $accessToken !== '' ? Crypt::encryptString($accessToken) : null,
        ]);

        return redirect()->route('edu.home');
    }

    public function backchannelLogout(Request $request): Response
    {
        $logoutToken = (string) $request->input('logout_token', '');
        abort_if($logoutToken === '', 400, 'Missing logout_token.');

        $claims = $this->decodeJwtPayload($logoutToken);
        $events = $claims['events'] ?? [];

        abort_if(isset($claims['nonce']), 400, 'Logout token must not contain nonce.');
        abort_unless(
            is_array($events) && array_key_exists('http://schemas.openid.net/event/backchannel-logout', $events),
            400,
            'Invalid backchannel logout event.'
        );

        $expectedIssuer = sprintf('%s/realms/%s', config('yota.keycloak.base_url'), config('yota.keycloak.realm'));
        abort_unless(($claims['iss'] ?? null) === $expectedIssuer, 400, 'Invalid issuer.');

        if (! empty($claims['sid'])) {
            Cache::put("oidc_revoked_sid:{$claims['sid']}", true, now()->addHours(12));
        }

        if (! empty($claims['sub'])) {
            Cache::put("oidc_revoked_sub:{$claims['sub']}", true, now()->addHours(12));
        }

        return response()->noContent();
    }

    public function demoLogin(Request $request): RedirectResponse
    {
        abort_unless(app()->environment(['local', 'testing']), 404);
        $user = EduUser::firstOrFail();

        Auth::login($user, remember: true);
        $request->session()->regenerate();

        return redirect()->route('edu.home');
    }

    public function logout(Request $request): RedirectResponse
    {
        $encIdToken = $request->session()->get('edu_oidc_id_token_enc');
        $idToken = $encIdToken ? Crypt::decryptString($encIdToken) : null;

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        if ($idToken) {
            $kc = config('yota.keycloak');
            $logoutUrl = sprintf(
                '%s/realms/%s/protocol/openid-connect/logout?%s',
                $kc['base_url'],
                $kc['realm'],
                http_build_query([
                    'id_token_hint' => $idToken,
                    'post_logout_redirect_uri' => url('/'),
                ])
            );

            return redirect()->away($logoutUrl);
        }

        return redirect()->route('edu.home');
    }

    /**
     * @return array<string, mixed>
     */
    private function decodeJwtPayload(string $jwt): array
    {
        $parts = explode('.', $jwt);
        if (count($parts) !== 3) {
            return [];
        }

        $decoded = base64_decode(strtr($parts[1], '-_', '+/'), true);

        return is_string($decoded) ? (json_decode($decoded, true) ?? []) : [];
    }
}
