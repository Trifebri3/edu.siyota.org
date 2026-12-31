import React from 'react';
import { Head, Link } from '@inertiajs/react';
import EduWorkspaceLayout from '@/Layouts/EduWorkspaceLayout';
import { ButtonPrimary, CardMetric, ChipStatus, EmptyState } from '@/Components/EduUI';
import { Award } from 'lucide-react';

export default function Dashboard({
    stats = { assigned_learners: 0, need_review: 0, sessions: 0, avg_progress: 0 },
    reviewQueue = [],
    learnersNeedingSupport = [],
}) {
    return (
        <EduWorkspaceLayout workspace="mentor" breadcrumb="Mentor Studio">
            <Head title="Mentor Studio · YOTA EDU 2.0" />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#142d29]">Mentor Studio</h1>
                    <p className="text-[14px] font-medium text-[#647972]">
                        Fokus pada pembimbingan, umpan balik, dan perkembangan learner yang ditugaskan.
                    </p>
                </div>
                <ButtonPrimary href="/mentor/review">Review tugas</ButtonPrimary>
            </div>

            {/* 4 KPI Metrics (Figma 5:123) */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <CardMetric label="Assigned learners" value={String(stats.assigned_learners).padStart(2, '0')} note="Peserta bimbingan" />
                <CardMetric label="Need review" value={String(stats.need_review).padStart(2, '0')} note="Prioritas hari ini" />
                <CardMetric label="Mentoring sessions" value={String(stats.sessions).padStart(2, '0')} note="Minggu ini" />
                <CardMetric label="Learner progress" value={`${stats.avg_progress}%`} note="Rata-rata cohort" />
            </section>

            {/* Review Queue + Cohort Foundation */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                    <h2 className="text-[18px] font-extrabold text-[#142d29]">Review queue</h2>
                    {reviewQueue.length === 0 ? (
                        <EmptyState
                            icon={Award}
                            title="Antrean review kosong"
                            description="Semua submisi tugas peserta bimbingan Anda sudah dinilai."
                        />
                    ) : (
                        <div className="space-y-3">
                            {reviewQueue.map((item) => (
                                <div key={item.id} className="flex items-center justify-between gap-3 rounded-[14px] border border-[#dce6df] p-4">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fdf1d6] text-[12px] font-extrabold text-[#946200]">
                                            {(item.learner_name || 'LP').slice(0, 2).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate text-[14px] font-bold text-[#142d29]">{item.learner_name}</p>
                                            <p className="text-[12px] text-[#647972]">{item.assessment_title} · Attempt {item.attempt_number}</p>
                                        </div>
                                    </div>
                                    <Link
                                        href={`/mentor/review?submission=${item.id}`}
                                        className="rounded-[10px] bg-[#fdf1d6] px-3 py-1.5 text-[12px] font-bold text-[#946200]"
                                    >
                                        Review
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                    <Link
                        href="/mentor/review"
                        className="inline-flex h-[42px] w-full items-center justify-center rounded-[12px] border border-[#dce6df] text-[13px] font-bold text-[#117b63] hover:border-[#117b63]"
                    >
                        Lihat semua tugas
                    </Link>
                </div>

                <div className="flex flex-col justify-between rounded-[20px] border border-[#dce6df] bg-[#e2f4e9] p-6 space-y-4">
                    <div className="space-y-3">
                        <ChipStatus variant="mint" className="bg-white">TODAY · SESI MENTORING</ChipStatus>
                        <h2 className="text-[20px] font-extrabold text-[#142d29]">Cohort Foundation</h2>
                        <p className="text-[13px] text-[#647972]">Live discussion: kesiapsiagaan keluarga & peta risiko</p>
                        <p className="text-[13px] font-bold text-[#117b63]">15:00 WIB · 60 menit</p>
                    </div>
                    <ButtonPrimary href="/mentor/review" className="w-full">Buka sesi</ButtonPrimary>
                </div>
            </section>

            {/* Learners Needing Support */}
            <section className="space-y-3">
                <div>
                    <h2 className="text-[18px] font-extrabold text-[#142d29]">Learners needing support</h2>
                    <p className="text-[12px] text-[#647972]">Berikan pendampingan, bukan label permanen terhadap kemampuan peserta.</p>
                </div>
                {learnersNeedingSupport.length === 0 ? (
                    <p className="text-[13px] text-[#647972]">Belum ada peserta yang memerlukan pendampingan khusus.</p>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {learnersNeedingSupport.map((l) => (
                            <div key={l.id} className="rounded-[18px] border border-[#dce6df] bg-white p-5 space-y-3">
                                <ChipStatus variant="amber">{l.note || 'Butuh pendampingan'}</ChipStatus>
                                <h3 className="text-[16px] font-extrabold text-[#142d29]">{l.full_name}</h3>
                                <div className="space-y-1">
                                    <div className="flex justify-between text-[12px]">
                                        <span className="text-[#647972]">Foundation progress</span>
                                        <span className="font-bold text-[#117b63]">{l.progress}%</span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e2f4e9]">
                                        <div className="h-full rounded-full bg-[#117b63]" style={{ width: `${l.progress}%` }} />
                                    </div>
                                </div>
                                <Link
                                    href="/mentor/review"
                                    className="inline-flex h-[38px] w-full items-center justify-center rounded-[10px] border border-[#dce6df] text-[12px] font-bold text-[#117b63] hover:border-[#117b63]"
                                >
                                    Buka learner
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </EduWorkspaceLayout>
    );
}
