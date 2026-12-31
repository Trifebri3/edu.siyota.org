<?php

namespace App\Services;

use App\Models\CareerPath;
use App\Models\ClassEnrollment;
use App\Models\EduClass;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class EduEcosystemSyncService
{
    public function syncClassPassedToHub(string $coreUserId, EduClass $eduClass, float $finalScore): bool
    {
        $hubBase = rtrim((string) env('YOTA_HUB_URL', 'https://hub.siyota.or.id'), '/');
        $key = (string) env('ECOSYSTEM_SYNC_KEY', 'siyota-ecosystem-sync');

        $competency = is_array($eduClass->competency_mapping) && count($eduClass->competency_mapping) > 0
            ? (string) ($eduClass->competency_mapping[0] ?? 'Continuous Learning')
            : 'Continuous Learning';

        try {
            $resp = Http::withHeaders(['X-Ecosystem-Key' => $key])
                ->acceptJson()
                ->timeout(5)
                ->post($hubBase.'/api/ecosystem/sync', [
                    'idempotency_key' => "edu-class-passed-{$coreUserId}-{$eduClass->id}-v{$eduClass->version}",
                    'source_platform' => 'edu',
                    'event_type' => 'class_passed',
                    'global_user_id' => $coreUserId,
                    'title' => "Lulus Kelas: {$eduClass->title}",
                    'description' => "Skor akhir tervalidasi {$finalScore}/100 di YOTA EDU.",
                    'category' => 'Pembelajaran EDU',
                    'skill_name' => $competency,
                    'skill_delta' => 15,
                    'payload' => [
                        'edu_class_id' => $eduClass->id,
                        'class_code' => $eduClass->code,
                        'version' => $eduClass->version,
                        'final_score' => $finalScore,
                    ],
                ]);

            return $resp->successful();
        } catch (\Throwable $e) {
            Log::warning('EduEcosystemSyncService gagal sync ke HUB', ['error' => $e->getMessage()]);

            return false;
        }
    }

    /**
     * Evaluate whether a volunteer has completed all mandatory Disaster Resilience classes.
     *
     * @return array{ready: bool, required_count: int, passed_count: int, missing_class_ids: array<int, string>}
     */
    public function checkDisasterResilienceReadiness(string $coreUserId): array
    {
        $mandatoryPaths = CareerPath::where('is_mandatory', true)
            ->where(function ($q): void {
                $q->where('pillar', 'like', '%Disaster%')
                    ->orWhere('slug', 'like', '%disaster%');
            })
            ->with('subPaths.tracks.classes')
            ->get();

        $requiredClassIds = $mandatoryPaths
            ->flatMap(fn ($p) => $p->subPaths)
            ->flatMap(fn ($sp) => $sp->tracks)
            ->flatMap(fn ($t) => $t->classes)
            ->filter(fn ($c) => (bool) ($c->pivot?->is_required ?? true))
            ->pluck('id')
            ->unique()
            ->values();

        if ($requiredClassIds->isEmpty()) {
            return [
                'ready' => true,
                'required_count' => 0,
                'passed_count' => 0,
                'missing_class_ids' => [],
            ];
        }

        $passedIds = ClassEnrollment::where('core_user_id', $coreUserId)
            ->whereIn('edu_class_id', $requiredClassIds)
            ->where('status', 'passed')
            ->pluck('edu_class_id');

        $missing = $requiredClassIds->diff($passedIds)->values()->all();

        return [
            'ready' => count($missing) === 0,
            'required_count' => $requiredClassIds->count(),
            'passed_count' => $passedIds->count(),
            'missing_class_ids' => $missing,
        ];
    }
}
