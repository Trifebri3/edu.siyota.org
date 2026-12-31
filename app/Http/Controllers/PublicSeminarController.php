<?php

namespace App\Http\Controllers;

use App\Models\Enrollment;
use App\Models\LearningProduct;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicSeminarController extends Controller
{
    public function index(): JsonResponse
    {
        $eduBase = rtrim((string) config('app.url', 'https://edu.siyota.or.id'), '/');

        $items = LearningProduct::query()
            ->where('status', 'published')
            ->where(function ($q): void {
                $q->whereNull('price_idr')
                    ->orWhere('price_idr', '<=', 0)
                    ->orWhere('access_mode', 'free');
            })
            ->latest()
            ->limit(24)
            ->get()
            ->map(fn (LearningProduct $item) => [
                'id' => $item->id,
                'title' => $item->title,
                'slug' => $item->slug,
                'learning_type' => $item->learning_type ?: 'seminar',
                'pillar' => $item->pillar ?: 'Umum',
                'level' => $item->level ?: 'Pemula',
                'duration_minutes' => $item->duration_minutes ?? 60,
                'description' => $item->description ?: 'Seminar atau kelas live gratis resmi dari YOTA EDU.',
                'has_certificate' => (bool) $item->has_certificate,
                'edu_url' => $eduBase.'/pembelajaran-saya',
            ])
            ->values();

        return response()->json(['data' => $items]);
    }

    public function enroll(Request $request): JsonResponse
    {
        $expectedKey = (string) env('ECOSYSTEM_SYNC_KEY', 'siyota-ecosystem-sync');
        $providedKey = (string) $request->header('X-Ecosystem-Key', '');
        abort_unless($expectedKey !== '' && hash_equals($expectedKey, $providedKey), 401, 'Unauthorized ecosystem key.');

        $validated = $request->validate([
            'product_id' => ['required', 'uuid'],
            'core_user_id' => ['required', 'uuid'],
        ]);

        $product = LearningProduct::where('id', $validated['product_id'])
            ->where('status', 'published')
            ->firstOrFail();

        $isFree = $product->price_idr === null || (int) $product->price_idr <= 0 || $product->access_mode === 'free';
        abort_unless($isFree, 403, 'Kelas berbayar harus didaftarkan langsung melalui YOTA EDU.');

        $enrollment = Enrollment::firstOrCreate(
            [
                'learning_product_id' => $product->id,
                'core_user_id' => $validated['core_user_id'],
            ],
            [
                'source' => 'hub',
                'status' => 'enrolled',
                'progress_percent' => 0,
                'enrolled_at' => now(),
            ]
        );

        $eduBase = rtrim((string) config('app.url', 'https://edu.siyota.or.id'), '/');

        return response()->json([
            'ok' => true,
            'enrollment_id' => $enrollment->id,
            'edu_url' => $eduBase.'/pembelajaran-saya',
        ]);
    }
}
