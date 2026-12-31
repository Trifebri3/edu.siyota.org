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
    public function home(Request $request, \App\Services\SmartLearningService $smart): Response
    {
        $user = $request->user();
        $enrollments = $user
            ? Enrollment::where('core_user_id', $user->core_user_id)
                ->with('product.learningPath.items')
                ->latest('updated_at')
                ->get()
            : collect();

        $xpTotal = $user ? $smart->totalXp($user->core_user_id) : 0;
        $goal = $user && \Illuminate\Support\Facades\Schema::hasTable('edu_learning_goals')
            ? \Illuminate\Support\Facades\DB::table('edu_learning_goals')->where('core_user_id', $user->core_user_id)->first()
            : null;

        $chapters = $enrollments->take(4)->values()->map(function ($e, $idx) {
            return [
                'code' => 'CHAPTER 0'.($idx + 1),
                'title' => $e->product?->title ?? 'Pembelajaran',
                'status' => $e->status === 'completed' ? 'Selesai' : 'Lanjutkan',
                'tone' => $e->status === 'completed' ? 'bg-[#e2f4e9]' : 'bg-[#e4f0ff]',
                'textTone' => $e->status === 'completed' ? 'text-[#117b63]' : 'text-[#1d5bbf]',
                'locked' => false,
            ];
        })->all();

        return Inertia::render('Beranda', [
            'xpTotal' => $xpTotal,
            'streakDays' => $goal?->current_streak ?? 0,
            'weeklyProgress' => (int) ($enrollments->avg('progress_percent') ?? 0),
            'chapters' => $chapters,
            'recommendations' => LearningProduct::where('status', 'published')->limit(4)->get(),
        ]);
    }

    public function explore(
        Request $request,
        \App\Services\ActivityGatingService $gating,
        \App\Services\SmartLearningService $smart,
    ): Response {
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

        $careerPaths = \Illuminate\Support\Facades\Schema::hasTable('career_paths')
            ? \App\Models\CareerPath::with('subPaths.tracks.classes')->get()->map(function ($cp) use ($user, $gating) {
                $cpArr = $cp->toArray();
                $cpArr['sub_paths'] = $cp->subPaths->map(function ($sp) use ($user, $gating) {
                    $spArr = $sp->toArray();
                    $spArr['tracks'] = $sp->tracks->map(function ($tr) use ($user, $gating) {
                        $trArr = $tr->toArray();
                        $trArr['classes'] = $tr->classes->map(function ($cls) use ($user, $tr, $gating) {
                            $gateStatus = 'active';
                            if ($user) {
                                $passed = \App\Models\ClassEnrollment::where('core_user_id', $user->core_user_id)
                                    ->where('edu_class_id', $cls->id)
                                    ->where('status', 'passed')
                                    ->exists();
                                if ($passed) {
                                    $gateStatus = 'passed';
                                } elseif (! $gating->canAccessClass($user->core_user_id, $tr, $cls)['allowed']) {
                                    $gateStatus = 'locked';
                                }
                            }
                            return [...$cls->toArray(), 'gate_status' => $gateStatus];
                        })->values();
                        return $trArr;
                    })->values();
                    return $spArr;
                })->values();
                return $cpArr;
            })
            : collect();

        return Inertia::render('Jelajahi', [
            'products' => $products,
            'careerPaths' => $careerPaths,
            'smartRecommendations' => $user ? $smart->getSmartRecommendations($user->core_user_id) : [],
            'xpTotal' => $user ? $smart->totalXp($user->core_user_id) : 0,
        ]);
    }

    public function disasterResilience(Request $request, \App\Services\EduEcosystemSyncService $syncService): Response
    {
        $user = $request->user();
        $readiness = $user
            ? $syncService->checkDisasterResilienceReadiness($user->core_user_id)
            : ['ready' => false, 'required_count' => 0, 'passed_count' => 0, 'missing_class_ids' => []];

        $resources = \Illuminate\Support\Facades\Schema::hasTable('academy_resources')
            ? \Illuminate\Support\Facades\DB::table('academy_resources')
                ->where('academy_slug', 'disaster-resilience')
                ->where('status', 'published')
                ->latest()
                ->get()
            : collect();

        $forumPosts = \Illuminate\Support\Facades\Schema::hasTable('academy_forum_posts')
            ? \Illuminate\Support\Facades\DB::table('academy_forum_posts')->latest()->limit(30)->get()
            : collect();

        $classes = \Illuminate\Support\Facades\Schema::hasTable('edu_classes')
            ? \App\Models\EduClass::where('status', 'published')->limit(10)->get()->map(function ($c) use ($user) {
                $passed = $user
                    ? \App\Models\ClassEnrollment::where('core_user_id', $user->core_user_id)
                        ->where('edu_class_id', $c->id)
                        ->where('status', 'passed')
                        ->exists()
                    : false;
                return ['id' => $c->id, 'title' => $c->title, 'passed' => $passed];
            })
            : collect();

        return Inertia::render('DisasterResilience', [
            'readiness' => $readiness,
            'resources' => $resources,
            'forumPosts' => $forumPosts,
            'classes' => $classes,
        ]);
    }

    public function storeForumPost(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user !== null, 401);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:190'],
            'body' => ['required', 'string', 'max:2000'],
        ]);

        $topicId = (string) Str::uuid();
        \Illuminate\Support\Facades\DB::table('academy_resources')->insert([
            'id' => $topicId,
            'academy_slug' => 'disaster-resilience',
            'resource_type' => 'forum_topic',
            'title' => $validated['title'],
            'slug' => Str::slug($validated['title']).'-'.Str::lower(Str::random(5)),
            'status' => 'published',
            'created_by' => $user->core_user_id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        \Illuminate\Support\Facades\DB::table('academy_forum_posts')->insert([
            'id' => (string) Str::uuid(),
            'resource_id' => $topicId,
            'core_user_id' => $user->core_user_id,
            'author_name' => $user->full_name,
            'body' => \App\Support\HtmlSanitizer::clean($validated['body']),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('flash_success', 'Diskusi berhasil dipublikasikan.');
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
