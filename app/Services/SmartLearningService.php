<?php

namespace App\Services;

use App\Models\ClassEnrollment;
use App\Models\EduClass;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SmartLearningService
{
    public function awardXp(string $coreUserId, string $sourceType, string $sourceId, int $xpDelta): bool
    {
        if ($xpDelta <= 0) {
            return false;
        }

        $exists = DB::table('edu_xp_ledgers')
            ->where('core_user_id', $coreUserId)
            ->where('source_type', $sourceType)
            ->where('source_id', $sourceId)
            ->exists();

        if ($exists) {
            return false;
        }

        DB::table('edu_xp_ledgers')->insert([
            'id' => (string) Str::uuid(),
            'core_user_id' => $coreUserId,
            'source_type' => $sourceType,
            'source_id' => $sourceId,
            'xp_delta' => $xpDelta,
            'created_at' => now(),
        ]);

        return true;
    }

    public function totalXp(string $coreUserId): int
    {
        return (int) DB::table('edu_xp_ledgers')
            ->where('core_user_id', $coreUserId)
            ->sum('xp_delta');
    }

    /**
     * Recommend remedial classes for failed enrollments first, then published classes not yet passed.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getSmartRecommendations(string $coreUserId): array
    {
        $failedClassIds = ClassEnrollment::where('core_user_id', $coreUserId)
            ->where('status', 'failed')
            ->pluck('edu_class_id')
            ->all();

        $passedClassIds = ClassEnrollment::where('core_user_id', $coreUserId)
            ->where('status', 'passed')
            ->pluck('edu_class_id')
            ->all();

        $remediation = EduClass::whereIn('id', $failedClassIds)
            ->where('status', 'published')
            ->get()
            ->map(fn (EduClass $c) => [
                'id' => $c->id,
                'title' => $c->title,
                'slug' => $c->slug,
                'reason' => 'Remediasi Adaptif · Tingkatkan skor di atas passing grade',
                'priority' => 'remediation',
            ]);

        $nextClasses = EduClass::where('status', 'published')
            ->whereNotIn('id', array_merge($failedClassIds, $passedClassIds))
            ->limit(4)
            ->get()
            ->map(fn (EduClass $c) => [
                'id' => $c->id,
                'title' => $c->title,
                'slug' => $c->slug,
                'reason' => 'Rekomendasi jalur belajar berikutnya',
                'priority' => 'next',
            ]);

        return $remediation->concat($nextClasses)->values()->all();
    }
}
