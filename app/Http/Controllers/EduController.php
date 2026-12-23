<?php

namespace App\Http\Controllers;

use App\Models\Certificate;
use App\Models\ContentProgress;
use App\Models\Enrollment;
use App\Models\LearningPathItem;
use App\Models\LearningProduct;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class EduController extends Controller
{
    public function home(Request $request): Response
    {
        $user = $request->user();
        $enrollments = $user
            ? Enrollment::where('core_user_id', $user->core_user_id)
                ->with('product.learningPath.items')
                ->latest('updated_at')
                ->get()
            : collect();

        return Inertia::render('Beranda', [
            'continueLearning' => $enrollments->firstWhere('status', 'in_progress') ?? $enrollments->first(),
            'mandatoryEnrollments' => $enrollments->filter(fn (Enrollment $e) => $e->product?->access_mode === 'mandatory')->values(),
            'recommendations' => LearningProduct::where('status', 'published')->limit(4)->get(),
        ]);
    }

    public function explore(Request $request): Response
    {
        $user = $request->user();
        $enrolledProductIds = $user
            ? Enrollment::where('core_user_id', $user->core_user_id)->pluck('learning_product_id')->all()
            : [];

        $products = LearningProduct::where('status', 'published')
            ->withCount(['learningPath'])
            ->latest()
            ->get()
            ->map(fn (LearningProduct $p) => [
                ...$p->toArray(),
                'is_enrolled' => in_array($p->id, $enrolledProductIds, true),
            ]);

        return Inertia::render('Jelajahi', [
            'products' => $products,
        ]);
    }

    public function myLearning(Request $request): Response
    {
        $user = $request->user();
        $enrollments = $user
            ? Enrollment::where('core_user_id', $user->core_user_id)
                ->with(['product.learningPath.items.content.blocks', 'progressItems'])
                ->latest('updated_at')
                ->get()
            : collect();

        return Inertia::render('PembelajaranSaya', [
            'enrollments' => $enrollments,
        ]);
    }

    public function agenda(): Response
    {
        return Inertia::render('Agenda', [
            'upcomingSessions' => [
                ['id' => '1', 'title' => 'Sesi Orientasi Volunteer YOTA Batch 2026', 'type' => 'Live Session', 'date' => now()->addDays(2)->format('d M Y · 19:30 WIB')],
                ['id' => '2', 'title' => 'Tenggat Tugas Refleksi: Green Leadership', 'type' => 'Tenggat Tugas', 'date' => now()->addDays(5)->format('d M Y · 23:59 WIB')],
            ],
        ]);
    }

    public function profile(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Profil', [
            'certificates' => $user
                ? Certificate::where('core_user_id', $user->core_user_id)->latest('issued_at')->get()
                : [],
        ]);
    }

    public function enroll(Request $request, LearningProduct $product): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user !== null, 401);

        Enrollment::firstOrCreate(
            ['learning_product_id' => $product->id, 'core_user_id' => $user->core_user_id],
            [
                'source' => $product->access_mode === 'mandatory' ? 'mandatory_sync' : 'self',
                'status' => 'in_progress',
                'progress_percent' => 0,
            ]
        );

        return redirect()->route('edu.my-learning')->with('flash_success', "Kamu mulai mengikuti {$product->title}.");
    }

    public function completeItem(Request $request, Enrollment $enrollment, LearningPathItem $item): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user !== null && $enrollment->core_user_id === $user->core_user_id, 403);

        ContentProgress::updateOrCreate(
            ['enrollment_id' => $enrollment->id, 'learning_path_item_id' => $item->id],
            ['status' => 'completed', 'score' => 100]
        );

        $requiredIds = $enrollment->product->learningPath->items()
            ->where('is_required', true)
            ->pluck('id');

        $completedCount = ContentProgress::where('enrollment_id', $enrollment->id)
            ->whereIn('learning_path_item_id', $requiredIds)
            ->whereIn('status', ['completed', 'passed'])
            ->count();

        $totalRequired = max($requiredIds->count(), 1);
        $percent = (int) min(100, round(($completedCount / $totalRequired) * 100));
        $isFinished = $percent === 100;

        $enrollment->update([
            'progress_percent' => $percent,
            'status' => $isFinished ? 'passed' : 'in_progress',
            'completed_at' => $isFinished ? now() : null,
        ]);

        if ($isFinished && $enrollment->product->has_certificate) {
            Certificate::firstOrCreate(
                ['enrollment_id' => $enrollment->id],
                [
                    'core_user_id' => $user->core_user_id,
                    'certificate_number' => 'YOTA-EDU-'.date('Y').'-'.strtoupper(Str::random(6)),
                    'verification_code' => 'cert_'.Str::random(24),
                    'program_title' => $enrollment->product->title,
                    'issued_at' => now(),
                ]
            );
        }

        return back()->with('flash_success', $isFinished
            ? 'Selamat! Pembelajaran selesai dan sertifikatmu telah diterbitkan.'
            : 'Progres materi tersimpan.');
    }
}
