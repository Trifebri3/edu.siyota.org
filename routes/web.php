<?php

use App\Http\Controllers\Auth\KeycloakEduBffController;
use App\Http\Controllers\EduController;
use App\Http\Controllers\StudioController;
use Illuminate\Support\Facades\Route;

// Keycloak OIDC BFF
Route::get('/login', [KeycloakEduBffController::class, 'redirect'])->name('login');
Route::get('/auth/login', [KeycloakEduBffController::class, 'redirect'])->name('edu.login');
Route::get('/auth/callback', [KeycloakEduBffController::class, 'callback'])->name('edu.callback');
Route::post('/auth/backchannel-logout', [KeycloakEduBffController::class, 'backchannelLogout'])->name('edu.backchannel-logout');
Route::post('/auth/logout', [KeycloakEduBffController::class, 'logout'])->name('edu.logout');
Route::post('/auth/demo-login', [KeycloakEduBffController::class, 'demoLogin'])->name('edu.demo-login');

// Public Free Seminars & Live Classes API (consumed by YOTA HUB as gateway)
Route::get('/api/public/free-seminars', [\App\Http\Controllers\PublicSeminarController::class, 'index'])->name('edu.api.free-seminars');
Route::post('/api/public/free-seminars/enroll', [\App\Http\Controllers\PublicSeminarController::class, 'enroll'])
    ->withoutMiddleware([\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class])
    ->name('edu.api.free-seminars.enroll');

// Disaster Resilience Readiness Gate API (consumed by YOTA OS)
Route::get('/api/ecosystem/readiness/{coreUserId}', [\App\Http\Controllers\WorkspaceController::class, 'disasterReadiness'])->name('edu.api.readiness');

// Protected YOTA EDU 2.0 Routes (Wajib Login SSO)
Route::middleware('auth')->group(function (): void {
    // 5 Menu Utama Peserta YOTA EDU
    Route::get('/', [EduController::class, 'home'])->name('edu.home');
    Route::get('/jelajahi', [EduController::class, 'explore'])->name('edu.explore');
    Route::get('/pembelajaran-saya', [EduController::class, 'myLearning'])->name('edu.my-learning');
    Route::get('/agenda', [EduController::class, 'agenda'])->name('edu.agenda');
    Route::get('/profil', [EduController::class, 'profile'])->name('edu.profile');
    Route::post('/profil/avatar', [EduController::class, 'updateAvatar'])->name('edu.profile.avatar');

    // Enrollment & Progress
    Route::post('/pembelajaran/{product}/daftar', [EduController::class, 'enroll'])->name('edu.enroll');
    Route::post('/enrollment/{enrollment}/item/{item}/selesai', [EduController::class, 'completeItem'])->name('edu.item.complete');
    Route::post('/pembelajaran/activity/{activity}/selesai', [EduController::class, 'completeActivity'])->name('edu.activity.complete');
    Route::post('/pembelajaran/assessment/{assessment}/submit', [EduController::class, 'submitAssessment'])->name('edu.assessment.submit');

    // Admin Edu: Content Studio & Learning Path Builder
    Route::get('/studio', [StudioController::class, 'index'])->name('edu.studio');
    Route::post('/studio/konten', [StudioController::class, 'storeContent'])->name('edu.studio.content.store');
    Route::post('/studio/path/{path}/item', [StudioController::class, 'addPathItem'])->name('edu.studio.path.item.store');

    // Workspace Role Switch
    Route::post('/workspace/switch-role', [\App\Http\Controllers\WorkspaceController::class, 'switchRole'])->name('edu.workspace.switch');

    // Phase 7 — Disaster Resilience Academy
    Route::get('/disaster-resilience', [EduController::class, 'disasterResilience'])->name('edu.disaster-resilience');
    Route::post('/disaster-resilience/forum', [EduController::class, 'storeForumPost'])->name('edu.disaster-resilience.forum');

    // Phase 3 & 4 — Class Manager Workspace
    Route::get('/manager', [\App\Http\Controllers\WorkspaceController::class, 'managerOverview'])->name('edu.manager.overview');
    Route::get('/manager/paths', [\App\Http\Controllers\WorkspaceController::class, 'managerPaths'])->name('edu.manager.paths');
    Route::post('/manager/paths', [\App\Http\Controllers\WorkspaceController::class, 'storeCareerPath'])->name('edu.manager.paths.store');
    Route::post('/manager/paths/attach-class', [\App\Http\Controllers\WorkspaceController::class, 'attachClassToTrack'])->name('edu.manager.paths.attach');
    Route::get('/manager/classes', [\App\Http\Controllers\WorkspaceController::class, 'managerClasses'])->name('edu.manager.classes');
    Route::post('/manager/classes', [\App\Http\Controllers\WorkspaceController::class, 'storeClass'])->name('edu.manager.classes.store');
    Route::post('/manager/classes/{eduClass}/clone-version', [\App\Http\Controllers\WorkspaceController::class, 'cloneClassVersion'])->name('edu.manager.classes.clone');
    Route::patch('/manager/classes/{eduClass}/publish', [\App\Http\Controllers\WorkspaceController::class, 'publishClass'])->name('edu.manager.classes.publish');
    Route::get('/manager/classes/{eduClass}/edit', [\App\Http\Controllers\WorkspaceController::class, 'editClass'])->name('edu.manager.classes.edit');
    Route::post('/manager/classes/{eduClass}/modules', [\App\Http\Controllers\WorkspaceController::class, 'storeModule'])->name('edu.manager.modules.store');
    Route::post('/manager/modules/{module}/activities', [\App\Http\Controllers\WorkspaceController::class, 'storeActivity'])->name('edu.manager.activities.store');
    Route::post('/manager/classes/{eduClass}/assessments', [\App\Http\Controllers\WorkspaceController::class, 'storeAssessment'])->name('edu.manager.assessments.store');

    // Phase 3 & 6 — Mentor Studio Workspace
    Route::get('/mentor', [\App\Http\Controllers\WorkspaceController::class, 'mentorDashboard'])->name('edu.mentor.dashboard');
    Route::get('/mentor/review', [\App\Http\Controllers\WorkspaceController::class, 'mentorReview'])->name('edu.mentor.review');
    Route::post('/mentor/review/{submission}/grade', [\App\Http\Controllers\WorkspaceController::class, 'gradeSubmission'])->name('edu.mentor.grade');

    // Phase 3 & 10 — Super Admin Workspace
    Route::get('/admin', [\App\Http\Controllers\WorkspaceController::class, 'adminCommandCenter'])->name('edu.admin.command');
    Route::get('/admin/governance', [\App\Http\Controllers\WorkspaceController::class, 'adminGovernance'])->name('edu.admin.governance');
    Route::patch('/admin/users/{eduUser}/role', [\App\Http\Controllers\WorkspaceController::class, 'updateUserRole'])->name('edu.admin.users.role');
    Route::patch('/admin/classes/{eduClass}/qa-approve', [\App\Http\Controllers\WorkspaceController::class, 'approveClassQa'])->name('edu.admin.classes.qa');
});
