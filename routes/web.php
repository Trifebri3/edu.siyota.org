<?php

use App\Http\Controllers\Auth\KeycloakEduBffController;
use App\Http\Controllers\EduController;
use App\Http\Controllers\StudioController;
use Illuminate\Support\Facades\Route;

// Keycloak OIDC BFF
Route::get('/auth/login', [KeycloakEduBffController::class, 'redirect'])->name('edu.login');
Route::get('/auth/callback', [KeycloakEduBffController::class, 'callback'])->name('edu.callback');
Route::post('/auth/backchannel-logout', [KeycloakEduBffController::class, 'backchannelLogout'])->name('edu.backchannel-logout');
Route::post('/auth/logout', [KeycloakEduBffController::class, 'logout'])->name('edu.logout');
Route::post('/auth/demo-login', [KeycloakEduBffController::class, 'demoLogin'])->name('edu.demo-login');

// 5 Menu Utama Peserta YOTA EDU
Route::get('/', [EduController::class, 'home'])->name('edu.home');
Route::get('/jelajahi', [EduController::class, 'explore'])->name('edu.explore');
Route::get('/pembelajaran-saya', [EduController::class, 'myLearning'])->name('edu.my-learning');
Route::get('/agenda', [EduController::class, 'agenda'])->name('edu.agenda');
Route::get('/profil', [EduController::class, 'profile'])->name('edu.profile');

// Enrollment & Progress
Route::post('/pembelajaran/{product}/daftar', [EduController::class, 'enroll'])->name('edu.enroll');
Route::post('/enrollment/{enrollment}/item/{item}/selesai', [EduController::class, 'completeItem'])->name('edu.item.complete');

// Admin Edu: Content Studio & Learning Path Builder
Route::get('/studio', [StudioController::class, 'index'])->name('edu.studio');
Route::post('/studio/konten', [StudioController::class, 'storeContent'])->name('edu.studio.content.store');
Route::post('/studio/path/{path}/item', [StudioController::class, 'addPathItem'])->name('edu.studio.path.item.store');

// Public Free Seminars & Live Classes API (consumed by YOTA HUB as gateway)
Route::get('/api/public/free-seminars', [\App\Http\Controllers\PublicSeminarController::class, 'index'])->name('edu.api.free-seminars');
Route::post('/api/public/free-seminars/enroll', [\App\Http\Controllers\PublicSeminarController::class, 'enroll'])
    ->withoutMiddleware([\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class])
    ->name('edu.api.free-seminars.enroll');

// Workspace Role Switch & Disaster Resilience Readiness Gate API (consumed by YOTA OS)
Route::post('/workspace/switch-role', [\App\Http\Controllers\WorkspaceController::class, 'switchRole'])->name('edu.workspace.switch');
Route::get('/api/ecosystem/readiness/{coreUserId}', [\App\Http\Controllers\WorkspaceController::class, 'disasterReadiness'])->name('edu.api.readiness');
