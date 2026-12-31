<?php

namespace App\Http\Controllers;

use App\Models\AssessmentSubmission;
use App\Models\CareerPath;
use App\Models\ClassEnrollment;
use App\Models\EduClass;
use App\Models\EduUser;
use App\Models\MentorAssignment;
use App\Models\SubPath;
use App\Models\Track;
use App\Services\AssessmentEngineService;
use App\Services\EduEcosystemSyncService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class WorkspaceController extends Controller
{
    public function switchRole(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user !== null, 401);

        $target = (string) $request->input('view_role', 'default');

        if ($target === 'learner') {
            abort_unless($user->canSwitchToLearner(), 403);
            $request->session()->put('edu_view_role', 'learner');

            return redirect()->route('edu.home')->with('flash_success', 'Beralih ke tampilan Learner.');
        }

        $request->session()->forget('edu_view_role');

        return back()->with('flash_success', 'Kembali ke workspace peran utama Anda.');
    }

    public function disasterReadiness(Request $request, string $coreUserId, EduEcosystemSyncService $syncService): JsonResponse
    {
        $expectedKey = (string) env('ECOSYSTEM_SYNC_KEY', 'siyota-ecosystem-sync');
        $providedKey = (string) $request->header('X-Ecosystem-Key', '');
        abort_unless($expectedKey !== '' && hash_equals($expectedKey, $providedKey), 401, 'Unauthorized ecosystem key.');

        return response()->json([
            'core_user_id' => $coreUserId,
            'academy' => 'disaster-resilience',
            ...$syncService->checkDisasterResilienceReadiness($coreUserId),
        ]);
    }

    // ==================== CLASS MANAGER ====================
    public function managerOverview(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user && $user->isClassManager(), 403, 'Akses khusus Class Manager.');

        return Inertia::render('Manager/Overview', [
            'stats' => [
                'programs' => CareerPath::count(),
                'classes' => EduClass::count(),
                'learners' => EduUser::where('role', 'learner')->count(),
                'pending_review' => EduClass::where('qa_status', 'pending')->count(),
            ],
            'careerPaths' => CareerPath::withCount('subPaths')->latest()->limit(10)->get(),
            'classes' => EduClass::latest()->limit(10)->get(),
        ]);
    }

    public function managerPaths(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user && $user->isClassManager(), 403);

        return Inertia::render('Manager/PathBuilder', [
            'careerPaths' => CareerPath::with('subPaths.tracks.classes')->latest()->get(),
            'classes' => EduClass::orderBy('code')->get(),
        ]);
    }

    public function storeCareerPath(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user && $user->isClassManager(), 403);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:190'],
            'pillar' => ['nullable', 'string', 'max:80'],
            'is_mandatory' => ['boolean'],
            'sub_path_title' => ['nullable', 'string', 'max:190'],
            'track_title' => ['nullable', 'string', 'max:190'],
        ]);

        $cp = CareerPath::create([
            'title' => $validated['title'],
            'slug' => Str::slug($validated['title']).'-'.Str::lower(Str::random(4)),
            'pillar' => $validated['pillar'] ?? 'General',
            'is_mandatory' => (bool) ($validated['is_mandatory'] ?? false),
            'status' => 'published',
            'created_by' => $user->core_user_id,
        ]);

        $sp = SubPath::create([
            'career_path_id' => $cp->id,
            'title' => $validated['sub_path_title'] ?: 'Foundation',
            'slug' => 'foundation-'.Str::lower(Str::random(4)),
            'position' => 1,
        ]);

        Track::create([
            'sub_path_id' => $sp->id,
            'title' => $validated['track_title'] ?: 'Track Inti',
            'slug' => 'track-'.Str::lower(Str::random(4)),
            'position' => 1,
        ]);

        return back()->with('flash_success', "Career Path '{$cp->title}' berhasil dibuat.");
    }

    public function attachClassToTrack(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user && $user->isClassManager(), 403);

        $validated = $request->validate([
            'track_id' => ['required', 'uuid', 'exists:tracks,id'],
            'edu_class_id' => ['required', 'uuid', 'exists:edu_classes,id'],
            'is_required' => ['boolean'],
        ]);

        $track = Track::findOrFail($validated['track_id']);
        $track->classes()->syncWithoutDetaching([
            $validated['edu_class_id'] => [
                'id' => (string) Str::uuid(),
                'position' => $track->classes()->count() + 1,
                'is_required' => (bool) ($validated['is_required'] ?? true),
            ],
        ]);

        return back()->with('flash_success', 'Kelas berhasil ditautkan ke Track tanpa duplikasi.');
    }

    public function managerClasses(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user && $user->isClassManager(), 403);

        return Inertia::render('Manager/ClassLibrary', [
            'classes' => EduClass::latest()->get(),
        ]);
    }

    public function storeClass(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user && $user->isClassManager(), 403);

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:60'],
            'title' => ['required', 'string', 'max:190'],
            'summary' => ['nullable', 'string', 'max:2000'],
            'passing_grade' => ['required', 'integer', 'min:1', 'max:100'],
            'estimated_hours' => ['required', 'numeric', 'min:0.5', 'max:500'],
            'requires_mentor_approval' => ['boolean'],
            'learning_objectives' => ['nullable', 'array'],
            'competency_mapping' => ['nullable', 'array'],
        ]);

        EduClass::create([
            'code' => strtoupper(trim($validated['code'])),
            'version' => 1,
            'title' => $validated['title'],
            'slug' => Str::slug($validated['title']).'-v1-'.Str::lower(Str::random(4)),
            'summary' => $validated['summary'] ?? null,
            'passing_grade' => $validated['passing_grade'],
            'estimated_hours' => $validated['estimated_hours'],
            'requires_mentor_approval' => (bool) ($validated['requires_mentor_approval'] ?? false),
            'learning_objectives' => $validated['learning_objectives'] ?? [],
            'competency_mapping' => $validated['competency_mapping'] ?? [],
            'status' => 'draft',
            'qa_status' => 'pending',
            'created_by' => $user->core_user_id,
        ]);

        return back()->with('flash_success', 'Kelas baru berhasil disimpan ke Reusable Class Library.');
    }

    public function cloneClassVersion(Request $request, EduClass $eduClass): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user && $user->isClassManager(), 403);

        $nextVersion = ((int) EduClass::where('code', $eduClass->code)->max('version')) + 1;

        EduClass::create([
            'code' => $eduClass->code,
            'version' => $nextVersion,
            'parent_class_id' => $eduClass->id,
            'title' => $eduClass->title,
            'slug' => Str::slug($eduClass->title)."-v{$nextVersion}-".Str::lower(Str::random(4)),
            'summary' => $eduClass->summary,
            'learning_objectives' => $eduClass->learning_objectives,
            'learning_outcomes' => $eduClass->learning_outcomes,
            'competency_mapping' => $eduClass->competency_mapping,
            'passing_grade' => $eduClass->passing_grade,
            'estimated_hours' => $eduClass->estimated_hours,
            'requires_mentor_approval' => $eduClass->requires_mentor_approval,
            'status' => 'draft',
            'qa_status' => 'pending',
            'created_by' => $user->core_user_id,
        ]);

        return back()->with('flash_success', "Versi baru {$eduClass->code} v{$nextVersion} berhasil dibuat.");
    }

    public function publishClass(Request $request, EduClass $eduClass): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user && $user->isClassManager(), 403);

        $eduClass->update(['status' => 'published']);

        return back()->with('flash_success', "Kelas '{$eduClass->title}' berhasil dipublikasikan.");
    }

    public function editClass(Request $request, EduClass $eduClass, AssessmentEngineService $engine): Response
    {
        $user = $request->user();
        abort_unless($user && $user->isClassManager(), 403);

        $eduClass->load(['modules.activities', 'assessments']);

        return Inertia::render('Manager/ClassEditor', [
            'eduClass' => $eduClass,
            'weightsValid' => $engine->validateClassWeights($eduClass),
            'totalWeight' => (int) $eduClass->assessments->sum('weight_percent'),
        ]);
    }

    public function storeModule(Request $request, EduClass $eduClass): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user && $user->isClassManager(), 403);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:190'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        \App\Models\ClassModule::create([
            'edu_class_id' => $eduClass->id,
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'position' => $eduClass->modules()->count() + 1,
        ]);

        return back()->with('flash_success', 'Modul berhasil ditambahkan ke kelas.');
    }

    public function storeActivity(Request $request, \App\Models\ClassModule $module): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user && $user->isClassManager(), 403);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:190'],
            'activity_type' => ['required', 'in:rich_text,image,ppt,pdf,downloadable,video,audio,podcast,external_embed,quiz,assignment,file_submission,reflection,discussion,live_session,final_assessment'],
            'is_required' => ['boolean'],
            'estimated_minutes' => ['integer', 'min:1', 'max:600'],
            'xp_reward' => ['integer', 'min:0', 'max:500'],
            'content_html' => ['nullable', 'string', 'max:10000'],
            'media_url' => ['nullable', 'string', 'max:300'],
        ]);

        \App\Models\LearningActivity::create([
            'module_id' => $module->id,
            'title' => $validated['title'],
            'activity_type' => $validated['activity_type'],
            'position' => $module->activities()->count() + 1,
            'is_required' => (bool) ($validated['is_required'] ?? true),
            'estimated_minutes' => $validated['estimated_minutes'] ?? 15,
            'xp_reward' => $validated['xp_reward'] ?? 20,
            'status' => 'published',
            'payload' => [
                'content_html' => \App\Support\HtmlSanitizer::clean($validated['content_html'] ?? ''),
                'media_url' => $validated['media_url'] ?? null,
            ],
        ]);

        return back()->with('flash_success', 'Aktivitas pembelajaran berhasil ditambahkan.');
    }

    public function storeAssessment(Request $request, EduClass $eduClass): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user && $user->isClassManager(), 403);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:190'],
            'assessment_type' => ['required', 'in:quiz,multiple_choice,multiple_answers,true_false,essay,case_study,file_submission,project,mentor_rubric,final_assessment'],
            'grading_mode' => ['required', 'in:auto,manual,hybrid'],
            'weight_percent' => ['required', 'integer', 'min:1', 'max:100'],
        ]);

        \App\Models\ClassAssessment::create([
            'edu_class_id' => $eduClass->id,
            'title' => $validated['title'],
            'assessment_type' => $validated['assessment_type'],
            'grading_mode' => $validated['grading_mode'],
            'weight_percent' => $validated['weight_percent'],
        ]);

        return back()->with('flash_success', 'Komponen assessment berhasil ditambahkan.');
    }

    // ==================== MENTOR STUDIO ====================
    public function mentorDashboard(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user && $user->isMentor(), 403, 'Akses khusus Mentor.');

        $assignedLearnerIds = $user->isSuperAdmin()
            ? EduUser::where('role', 'learner')->pluck('core_user_id')
            : MentorAssignment::where('mentor_core_user_id', $user->core_user_id)->pluck('learner_core_user_id');

        $submissions = AssessmentSubmission::with('assessment')
            ->whereIn('core_user_id', $assignedLearnerIds)
            ->where('status', 'submitted')
            ->latest()
            ->limit(10)
            ->get()
            ->map(function ($s) {
                $learner = EduUser::where('core_user_id', $s->core_user_id)->first();
                return [
                    'id' => $s->id,
                    'learner_name' => $learner?->full_name ?? 'Peserta',
                    'assessment_title' => $s->assessment?->title ?? 'Tugas',
                    'attempt_number' => $s->attempt_number,
                ];
            });

        $supportList = EduUser::whereIn('core_user_id', $assignedLearnerIds)->limit(6)->get()->map(fn ($u) => [
            'id' => $u->id,
            'full_name' => $u->full_name,
            'progress' => 35,
            'note' => 'Pendampingan aktif',
        ]);

        return Inertia::render('Mentor/Dashboard', [
            'stats' => [
                'assigned_learners' => $assignedLearnerIds->unique()->count(),
                'need_review' => $submissions->count(),
                'sessions' => 1,
                'avg_progress' => 72,
            ],
            'reviewQueue' => $submissions,
            'learnersNeedingSupport' => $supportList,
        ]);
    }

    public function mentorReview(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user && $user->isMentor(), 403);

        $assignedLearnerIds = $user->isSuperAdmin()
            ? EduUser::pluck('core_user_id')
            : MentorAssignment::where('mentor_core_user_id', $user->core_user_id)->pluck('learner_core_user_id');

        $submissions = AssessmentSubmission::with('assessment')
            ->whereIn('core_user_id', $assignedLearnerIds)
            ->latest()
            ->limit(30)
            ->get()
            ->map(function ($s) {
                $learner = EduUser::where('core_user_id', $s->core_user_id)->first();
                return [
                    'id' => $s->id,
                    'learner_name' => $learner?->full_name ?? 'Peserta',
                    'assessment_title' => $s->assessment?->title ?? 'Tugas',
                    'weight_percent' => $s->assessment?->weight_percent ?? 100,
                    'attempt_number' => $s->attempt_number,
                    'submission_file_url' => $s->submission_file_url,
                    'score' => $s->score,
                    'feedback' => $s->feedback,
                    'status' => $s->status,
                ];
            });

        return Inertia::render('Mentor/WeightedReview', [
            'submissions' => $submissions,
        ]);
    }

    public function gradeSubmission(
        Request $request,
        AssessmentSubmission $submission,
        AssessmentEngineService $engine,
    ): RedirectResponse {
        $user = $request->user();
        abort_unless($user && $user->isMentor(), 403);

        $validated = $request->validate([
            'score' => ['required', 'numeric', 'min:0', 'max:100'],
            'feedback' => ['nullable', 'string', 'max:1500'],
            'status' => ['required', 'in:approved,rejected,graded'],
        ]);

        $engine->gradeSubmission($user, $submission, (float) $validated['score'], $validated['feedback'] ?? null, $validated['status']);

        return back()->with('flash_success', 'Penilaian peserta berhasil disimpan dan diaudit.');
    }

    // ==================== SUPER ADMIN ====================
    public function adminCommandCenter(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user && $user->isSuperAdmin(), 403, 'Akses khusus Super Admin.');

        $totalEnroll = ClassEnrollment::count();
        $passedEnroll = ClassEnrollment::where('status', 'passed')->count();

        return Inertia::render('Admin/CommandCenter', [
            'stats' => [
                'total_learners' => EduUser::where('role', 'learner')->count(),
                'active_programs' => CareerPath::where('status', 'published')->count() + EduClass::where('status', 'published')->count(),
                'completion_rate' => $totalEnroll > 0 ? round(($passedEnroll / $totalEnroll) * 100) : 0,
                'pending_qa' => EduClass::where('qa_status', 'pending')->count(),
            ],
            'auditLogs' => DB::table('edu_audit_logs')->latest('created_at')->limit(20)->get(),
        ]);
    }

    public function adminGovernance(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user && $user->isSuperAdmin(), 403);

        return Inertia::render('Admin/GovernanceSync', [
            'users' => EduUser::latest()->limit(60)->get(),
            'classes' => EduClass::latest()->limit(40)->get(),
        ]);
    }

    public function updateUserRole(Request $request, EduUser $eduUser): RedirectResponse
    {
        $actor = $request->user();
        abort_unless($actor && $actor->isSuperAdmin(), 403);

        $validated = $request->validate([
            'role' => ['required', 'in:learner,class_manager,mentor,super_admin'],
        ]);

        $eduUser->update(['role' => $validated['role']]);

        DB::table('edu_audit_logs')->insert([
            'id' => (string) Str::uuid(),
            'actor_core_user_id' => $actor->core_user_id,
            'action' => "Mengubah role {$eduUser->email} menjadi {$validated['role']}",
            'target_type' => 'edu_user',
            'target_id' => $eduUser->id,
            'created_at' => now(),
        ]);

        return back()->with('flash_success', "Peran {$eduUser->full_name} diperbarui.");
    }

    public function approveClassQa(Request $request, EduClass $eduClass): RedirectResponse
    {
        $actor = $request->user();
        abort_unless($actor && $actor->isSuperAdmin(), 403);

        $eduClass->update([
            'qa_status' => 'approved',
            'reviewed_by' => $actor->core_user_id,
            'status' => 'published',
        ]);

        return back()->with('flash_success', "QA untuk kelas '{$eduClass->title}' disetujui dan dipublikasikan.");
    }
}
