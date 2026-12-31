<?php

namespace App\Http\Controllers;

use App\Services\EduEcosystemSyncService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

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

        // Returning to own role never escalates beyond actual DB role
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
}
