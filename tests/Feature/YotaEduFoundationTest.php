<?php

namespace Tests\Feature;

use App\Models\Certificate;
use App\Models\Content;
use App\Models\EduUser;
use App\Models\Enrollment;
use App\Models\LearningPath;
use App\Models\LearningProduct;
use Database\Seeders\YotaEduDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class YotaEduFoundationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(YotaEduDemoSeeder::class);
    }

    public function test_all_five_main_learner_pages_load_cleanly(): void
    {
        foreach (['/', '/jelajahi', '/pembelajaran-saya', '/agenda', '/profil'] as $path) {
            $this->get($path)->assertOk();
        }
    }

    public function test_oidc_login_redirects_to_keycloak_with_pkce_s256(): void
    {
        $response = $this->get('/auth/login');
        $response->assertRedirect();

        $location = (string) $response->headers->get('Location');
        $this->assertStringContainsString('/realms/yota/protocol/openid-connect/auth', $location);
        $this->assertStringContainsString('client_id=yota-edu', $location);
        $this->assertStringContainsString('code_challenge_method=S256', $location);
    }

    public function test_completing_all_required_items_marks_passed_and_issues_certificate(): void
    {
        $user = EduUser::where('yota_id', 'YT-000124')->firstOrFail();
        $product = LearningProduct::where('slug', 'dasar-green-leadership')->firstOrFail();

        $this->actingAs($user)->post("/pembelajaran/{$product->id}/daftar")->assertRedirect();

        $enrollment = Enrollment::where('learning_product_id', $product->id)
            ->where('core_user_id', $user->core_user_id)
            ->firstOrFail();

        foreach ($product->learningPath->items as $item) {
            $this->actingAs($user)
                ->post("/enrollment/{$enrollment->id}/item/{$item->id}/selesai")
                ->assertRedirect();
        }

        $enrollment->refresh();
        $this->assertSame(100, $enrollment->progress_percent);
        $this->assertSame('passed', $enrollment->status);
        $this->assertTrue(Certificate::where('enrollment_id', $enrollment->id)->exists());
    }

    public function test_admin_edu_can_create_modular_content_and_attach_to_learning_path(): void
    {
        $admin = EduUser::where('yota_id', 'YT-000124')->firstOrFail();
        $path = LearningPath::firstOrFail();

        $this->actingAs($admin)->post('/studio/konten', [
            'title' => 'Pengantar EWS Komunitas',
            'pillar' => 'Disaster Resilience',
            'estimated_minutes' => 20,
            'blocks' => [
                ['block_type' => 'article', 'payload' => ['text' => 'Pengantar sistem peringatan dini.']],
                ['block_type' => 'reflection', 'payload' => ['text' => 'Apa risiko banjir di wilayahmu?']],
            ],
        ])->assertRedirect();

        $content = Content::where('title', 'Pengantar EWS Komunitas')->firstOrFail();
        $this->assertSame(2, $content->blocks()->count());

        $this->actingAs($admin)->post("/studio/path/{$path->id}/item", [
            'title' => 'Modul Baru EWS',
            'item_type' => 'content',
            'content_id' => $content->id,
            'is_required' => true,
        ])->assertRedirect();

        $this->assertDatabaseHas('learning_path_items', [
            'learning_path_id' => $path->id,
            'content_id' => $content->id,
            'title' => 'Modul Baru EWS',
        ]);
    }
}
