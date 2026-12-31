import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import EduWorkspaceLayout from '@/Layouts/EduWorkspaceLayout';
import { ButtonPrimary, ChipStatus, EmptyState } from '@/Components/EduUI';
import { Award } from 'lucide-react';

export default function WeightedReview({ submissions = [] }) {
    const [selectedId, setSelectedId] = useState(submissions[0]?.id || '');
    const active = submissions.find((s) => s.id === selectedId) || submissions[0] || null;

    const [score, setScore] = useState(active?.score ?? 85);
    const [feedback, setFeedback] = useState(active?.feedback ?? '');

    const submitGrade = (status) => {
        if (!active) return;
        router.post(`/mentor/review/${active.id}/grade`, {
            score: Number(score),
            feedback,
            status,
        }, { preserveScroll: true });
    };

    return (
        <EduWorkspaceLayout workspace="mentor" breadcrumb="Review & Feedback">
            <Head title="Weighted Review · YOTA EDU 2.0" />

            <div className="space-y-1">
                <ChipStatus variant="mint">MENTOR REVIEW</ChipStatus>
                <h1 className="text-[28px] font-extrabold tracking-tight text-[#142d29]">Review kompetensi peserta</h1>
                <p className="text-[13px] text-[#647972]">
                    Penilaian berbasis rubrik terboboti. Hanya peserta yang ditugaskan kepada Anda yang dapat dinilai.
                </p>
            </div>

            {submissions.length === 0 ? (
                <EmptyState
                    icon={Award}
                    title="Belum ada submisi tugas"
                    description="Submisi tugas atau proyek dari peserta bimbingan akan muncul di halaman ini."
                    actionLabel="Kembali ke Mentor Studio"
                    actionHref="/mentor"
                />
            ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                    {/* Rubrik & Form Penilaian (Figma 22:3587) */}
                    <div className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-[18px] font-extrabold text-[#142d29]">{active.assessment_title}</h2>
                                <p className="text-[12px] text-[#647972]">
                                    {active.learner_name} · Bobot {active.weight_percent}% · Attempt {active.attempt_number}
                                </p>
                            </div>
                            <select
                                value={active.id}
                                onChange={(e) => setSelectedId(e.target.value)}
                                className="rounded-[10px] border border-[#dce6df] px-3 py-1.5 text-[12px] font-bold"
                            >
                                {submissions.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.learner_name} — {s.assessment_title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {active.submission_file_url && (
                            <div className="rounded-[12px] bg-[#f4f7f4] p-3.5">
                                <p className="text-[11px] font-bold text-[#647972]">File peserta</p>
                                <a href={active.submission_file_url} target="_blank" rel="noreferrer" className="text-[13px] font-bold text-[#117b63] underline">
                                    {active.submission_file_url}
                                </a>
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="rounded-[12px] border border-[#dce6df] p-3.5 sm:col-span-1">
                                <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Skor (0–100)</label>
                                <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={score}
                                    onChange={(e) => setScore(e.target.value)}
                                    className="w-full rounded-[10px] border border-[#dce6df] px-3 py-2 text-[16px] font-extrabold text-[#117b63]"
                                />
                            </div>
                            <div className="rounded-[12px] border border-[#dce6df] p-3.5 sm:col-span-2">
                                <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Feedback Mentor</label>
                                <textarea
                                    rows="2"
                                    value={feedback}
                                    onChange={(e) => setFeedback(e.target.value)}
                                    placeholder="Berikan catatan perbaikan atau apresiasi untuk peserta..."
                                    className="w-full rounded-[10px] border border-[#dce6df] px-3 py-2 text-[13px]"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            <ButtonPrimary onClick={() => submitGrade('approved')}>Approve & publish nilai</ButtonPrimary>
                            <button
                                type="button"
                                onClick={() => submitGrade('rejected')}
                                className="inline-flex h-[44px] items-center rounded-[12px] border border-[#dce6df] px-5 text-[13px] font-bold text-[#647972] hover:border-rose-400 hover:text-rose-700"
                            >
                                Minta revisi
                            </button>
                            <Link
                                href="/mentor"
                                className="inline-flex h-[44px] items-center rounded-[12px] border border-[#dce6df] px-5 text-[13px] font-bold text-[#117b63]"
                            >
                                Kembali ke mentor
                            </Link>
                        </div>
                    </div>

                    {/* Ringkasan Kelulusan */}
                    <div className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4 h-fit">
                        <h3 className="text-[18px] font-extrabold text-[#142d29]">Ringkasan kelulusan</h3>
                        <p className="text-[12px] text-[#647972]">Bobot diambil dari versi kelas aktif.</p>
                        <div className="rounded-[12px] bg-[#f4f7f4] p-3.5">
                            <p className="text-[11px] font-semibold text-[#647972]">Status submisi</p>
                            <p className="mt-1 text-[15px] font-extrabold text-[#142d29] uppercase">{active.status}</p>
                        </div>
                        <div className="rounded-[12px] bg-[#f4f7f4] p-3.5">
                            <p className="text-[11px] font-semibold text-[#647972]">Kontribusi ke Nilai Akhir</p>
                            <p className="mt-1 text-[16px] font-extrabold text-[#117b63]">
                                {((Number(score || 0) * Number(active.weight_percent || 0)) / 100).toFixed(1)} poin
                            </p>
                        </div>
                        <div className="rounded-[12px] bg-[#e2f4e9] p-3.5 text-[12px] text-[#123f37]">
                            Mentor dapat meminta revisi atau menyetujui hasil. Audit perubahan nilai tersimpan otomatis.
                        </div>
                    </div>
                </div>
            )}
        </EduWorkspaceLayout>
    );
}
