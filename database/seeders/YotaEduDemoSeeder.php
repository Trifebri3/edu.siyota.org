<?php

namespace Database\Seeders;

use App\Models\Content;
use App\Models\ContentBlock;
use App\Models\EduUser;
use App\Models\Enrollment;
use App\Models\LearningPath;
use App\Models\LearningPathItem;
use App\Models\LearningProduct;
use Illuminate\Database\Seeder;

class YotaEduDemoSeeder extends Seeder
{
    public function run(): void
    {
        $adminCoreId = '01950000-0000-7000-9000-000000000124';

        EduUser::updateOrCreate(
            ['core_user_id' => $adminCoreId],
            [
                'yota_id' => 'YT-000124',
                'full_name' => 'Raka Pratama',
                'email' => 'raka@siyota.or.id',
                'role' => 'admin_edu',
                'account_status' => 'active',
            ]
        );

        // Reusable Modular Contents
        $c1 = Content::updateOrCreate(['slug' => 'pengenalan-yota'], [
            'title' => 'Pengenalan YOTA & Enam Pilar',
            'summary' => 'Memahami visi, misi, dan peran nyata relawan di ekosistem YOTA.',
            'pillar' => 'Education',
            'estimated_minutes' => 10,
            'status' => 'published',
            'created_by' => $adminCoreId,
        ]);

        if ($c1->blocks()->count() === 0) {
            ContentBlock::create(['content_id' => $c1->id, 'block_type' => 'article', 'position' => 1, 'payload' => ['text' => 'Yayasan Yota Wujudkan Asa menghubungkan manusia, pendidikan, teknologi, dan pemberdayaan masyarakat.']]);
            ContentBlock::create(['content_id' => $c1->id, 'block_type' => 'video', 'position' => 2, 'payload' => ['title' => 'Video Pengenalan YOTA (10 menit)', 'url' => 'https://edu.siyota.or.id/media/intro']]);
            ContentBlock::create(['content_id' => $c1->id, 'block_type' => 'reflection', 'position' => 3, 'payload' => ['prompt' => 'Pilar YOTA mana yang paling dekat dengan minat kontribusimu?']]);
        }

        $c2 = Content::updateOrCreate(['slug' => 'dasar-mitigasi-bencana'], [
            'title' => 'Dasar Mitigasi Bencana & EWS',
            'summary' => 'Materi reusable tentang kesiapsiagaan bencana dan pengenalan Early Warning System.',
            'pillar' => 'Disaster Resilience',
            'estimated_minutes' => 15,
            'status' => 'published',
            'created_by' => $adminCoreId,
        ]);

        if ($c2->blocks()->count() === 0) {
            ContentBlock::create(['content_id' => $c2->id, 'block_type' => 'article', 'position' => 1, 'payload' => ['text' => 'Mitigasi bencana dimulai dari pemetaan risiko berbasis komunitas dan sistem peringatan dini.']]);
            ContentBlock::create(['content_id' => $c2->id, 'block_type' => 'pdf', 'position' => 2, 'payload' => ['label' => 'Buku Saku Relawan Jaga Bencana.pdf']]);
        }

        // Learning Path 1: Volunteer Fundamental (Mandatory)
        $volPath = LearningPath::updateOrCreate(['slug' => 'volunteer-fundamental-program'], [
            'title' => 'Volunteer Fundamental Program',
            'description' => 'Program orientasi wajib bagi seluruh volunteer YOTA sebelum terjun ke lapangan.',
            'min_pass_score' => 70,
            'issue_certificate' => true,
            'status' => 'published',
            'created_by' => $adminCoreId,
        ]);

        if ($volPath->items()->count() === 0) {
            LearningPathItem::create(['learning_path_id' => $volPath->id, 'section_title' => 'Fondasi', 'item_type' => 'content', 'content_id' => $c1->id, 'title' => 'Pengenalan YOTA', 'position' => 1, 'is_required' => true]);
            LearningPathItem::create(['learning_path_id' => $volPath->id, 'section_title' => 'Kesiapsiagaan', 'item_type' => 'content', 'content_id' => $c2->id, 'title' => 'Dasar Mitigasi Bencana & EWS', 'position' => 2, 'is_required' => true]);
            LearningPathItem::create(['learning_path_id' => $volPath->id, 'section_title' => 'Evaluasi', 'item_type' => 'reflection', 'content_id' => null, 'title' => 'Tugas Refleksi Volunteer', 'position' => 3, 'is_required' => true]);
        }

        // Learning Path 2: Green Leadership (Course — reuses c2!)
        $greenPath = LearningPath::updateOrCreate(['slug' => 'green-leadership'], [
            'title' => 'Dasar-Dasar Green Leadership',
            'description' => 'Memimpin inisiatif lingkungan dan mitigasi bencana secara kolaboratif.',
            'min_pass_score' => 75,
            'issue_certificate' => true,
            'status' => 'published',
            'created_by' => $adminCoreId,
        ]);

        if ($greenPath->items()->count() === 0) {
            LearningPathItem::create(['learning_path_id' => $greenPath->id, 'section_title' => 'Modul 1', 'item_type' => 'content', 'content_id' => $c2->id, 'title' => 'Dasar Mitigasi Bencana (Reusable)', 'position' => 1, 'is_required' => true]);
            LearningPathItem::create(['learning_path_id' => $greenPath->id, 'section_title' => 'Modul 2', 'item_type' => 'quiz', 'content_id' => null, 'title' => 'Kuis Pemahaman Green Leadership', 'position' => 2, 'is_required' => true]);
        }

        // Products (4 Learning Types in One Space)
        $p1 = LearningProduct::updateOrCreate(['slug' => 'orientasi-volunteer-yota'], [
            'learning_path_id' => $volPath->id,
            'title' => 'Orientasi Volunteer YOTA',
            'learning_type' => 'learning_class',
            'pillar' => 'Community Development',
            'level' => 'beginner',
            'duration_minutes' => 45,
            'description' => 'Kelas wajib orientasi volunteer dengan pendampingan fasilitator.',
            'access_mode' => 'mandatory',
            'price_idr' => 0,
            'mandatory_for_role' => 'volunteer',
            'has_certificate' => true,
            'status' => 'published',
            'created_by' => $adminCoreId,
        ]);

        LearningProduct::updateOrCreate(['slug' => 'dasar-green-leadership'], [
            'learning_path_id' => $greenPath->id,
            'title' => 'Dasar-Dasar Green Leadership',
            'learning_type' => 'course',
            'pillar' => 'Environment',
            'level' => 'intermediate',
            'duration_minutes' => 120,
            'description' => 'Program terstruktur untuk membangun kepemimpinan berwawasan lingkungan.',
            'access_mode' => 'paid',
            'price_idr' => 150000,
            'has_certificate' => true,
            'status' => 'published',
            'created_by' => $adminCoreId,
        ]);

        LearningProduct::updateOrCreate(['slug' => 'short-course-mitigasi-bencana'], [
            'learning_path_id' => $greenPath->id,
            'title' => 'Dasar Mitigasi Bencana',
            'learning_type' => 'short_course',
            'pillar' => 'Disaster Resilience',
            'level' => 'beginner',
            'duration_minutes' => 30,
            'description' => 'Short course singkat fokus pada kesiapsiagaan bencana di tingkat desa.',
            'access_mode' => 'paid',
            'price_idr' => 25000,
            'has_certificate' => true,
            'status' => 'published',
            'created_by' => $adminCoreId,
        ]);

        LearningProduct::updateOrCreate(['slug' => 'self-learning-modul-lingkungan'], [
            'learning_path_id' => $volPath->id,
            'title' => 'Modul Dasar Lingkungan',
            'learning_type' => 'self_learning',
            'pillar' => 'Environment',
            'level' => 'beginner',
            'duration_minutes' => 25,
            'description' => 'Belajar mandiri kapan saja sesuai kecepatanmu sendiri.',
            'access_mode' => 'free',
            'price_idr' => 0,
            'has_certificate' => false,
            'status' => 'published',
            'created_by' => $adminCoreId,
        ]);

        // Auto-enroll demo user into mandatory Volunteer class
        Enrollment::firstOrCreate(
            ['learning_product_id' => $p1->id, 'core_user_id' => $adminCoreId],
            ['source' => 'mandatory_sync', 'status' => 'in_progress', 'progress_percent' => 33]
        );
    }
}
