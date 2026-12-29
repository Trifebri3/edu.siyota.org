<?php

namespace Tests\Feature;

use App\Models\EduUser;
use Database\Seeders\YotaEduDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class YotaEduSecuritySsoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(YotaEduDemoSeeder::class);
    }

    public function test_login_redirects_to_keycloak_with_google_idp_hint_pkce_and_nonce(): void
    {
        $response = $this->get('/auth/login');
        $response->assertRedirect();

        $location = (string) $response->headers->get('Location');
        $this->assertStringContainsString('kc_idp_hint=google', $location);
        $this->assertStringContainsString('code_challenge_method=S256', $location);
        $this->assertStringContainsString('nonce=', $location);
    }

    public function test_backchannel_logout_revokes_active_edu_session(): void
    {
        $user = EduUser::firstOrFail();

        $header = rtrim(strtr(base64_encode(json_encode(['alg' => 'RS256'])), '+/', '-_'), '=');
        $payload = rtrim(strtr(base64_encode(json_encode([
            'iss' => 'https://id.siyota.or.id/realms/yota',
            'sub' => 'kc-sub-edu-1',
            'sid' => 'kc-sid-edu-1',
            'events' => ['http://schemas.openid.net/event/backchannel-logout' => (object) []],
        ])), '+/', '-_'), '=');

        $this->post('/auth/backchannel-logout', ['logout_token' => "{$header}.{$payload}.sig"])
            ->assertNoContent();

        $this->actingAs($user)
            ->withSession(['edu_oidc_sid' => 'kc-sid-edu-1', 'edu_oidc_sub' => 'kc-sub-edu-1'])
            ->get('/profil')
            ->assertRedirect(route('edu.home'));

        $this->assertGuest();
    }
}
