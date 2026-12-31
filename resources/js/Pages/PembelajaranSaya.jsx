import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import EduWorkspaceLayout from '@/Layouts/EduWorkspaceLayout';
import { ButtonPrimary, ChipStatus, EmptyState } from '@/Components/EduUI';
import { BookOpen, CheckCircle2, Lock } from 'lucide-react';

export default function PembelajaranSaya({ enrollments = [], modularClasses = [] }) {
    const [selectedClassId, setSelectedClassId] = useState(modularClasses[0]?.id || '');
    const activeClass = modularClasses.find((c) => c.id === selectedClassId) || modularClasses[0] || null;

    const allActivities = activeClass
        ? (activeClass.modules || []).flatMap((m) => (m.activities || []).map((a) => ({ ...a, module_title: m.title })))
        : [];

    const [selectedActId, setSelectedActId] = useState(allActivities[0]?.id || '');
    const activeActivity = allActivities.find((a) => a.id === selectedActId) || allActivities[0] || null;

    const [assessmentScore, setAssessmentScore] = useState(90);
    const [submissionUrl, setSubmissionUrl] = useState('');

    const markActivityDone = (activityId) => {
        router.post(`/pembelajaran/activity/${activityId}/selesai`, { watch_percent: 100, listen_percent: 100 }, { preserveScroll: true });
    };

    const submitAssessment = (assessmentId) => {
        router.post(`/pembelajaran/assessment/${assessmentId}/submit`, {
            score: Number(assessmentScore),
            submission_file_url: submissionUrl || null,
        }, { preserveScroll: true });
    };

    return (
        <EduWorkspaceLayout workspace="learner" breadcrumb={activeClass ? activeClass.title : 'My Learning'}>
            <Head title="My Learning · YOTA EDU 2.0" />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <ChipStatus variant="mint">SELF LEARNING · MODULAR PLAYER</ChipStatus>
                    <h1 className="mt-2 text-[28px] font-extrabold tracking-tight text-[#142d29]">
                        {activeClass ? activeClass.title : 'Pembelajaran Saya'}
                    </h1>
                </div>
                {modularClasses.length > 1 && (
                    <select
                        value={activeClass?.id || ''}
                        onChange={(e) => {
                            setSelectedClassId(e.target.value);
                            setSelectedActId('');
                        }}
                        className="rounded-[12px] border border-[#dce6df] bg-white px-4 py-2 text-[13px] font-bold"
                    >
                        {modularClasses.map((c) => (
                            <option key={c.id} value={c.id}>{c.code} · {c.title}</option>
                        ))}
                    </select>
                )}
            </div>

            {!activeClass && enrollments.length === 0 ? (
                <EmptyState
                    icon={BookOpen}
                    title="Belum ada kelas aktif"
                    description="Jelajahi Career Path atau katalog kelas untuk memulai pembelajaran."
                    actionLabel="Explore Worlds"
                    actionHref="/jelajahi"
                />
            ) : activeClass ? (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                    {/* Left: Modular Activity Player (Figma 22:2295) */}
                    <div className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-5">
                        {activeActivity ? (
                            <>
                                <div>
                                    <h2 className="text-[18px] font-extrabold text-[#142d29]">{activeActivity.module_title}</h2>
                                    <p className="text-[12px] text-[#647972]">
                                        {activeActivity.activity_type} · {activeActivity.is_required ? 'Wajib' : 'Opsional'} · estimasi {activeActivity.estimated_minutes} menit · +{activeActivity.xp_reward} XP
                                    </p>
                                </div>

                                <div className="rounded-[18px] bg-[#123f37] p-6 text-white space-y-4">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#d8f68b]">
                                        {activeActivity.activity_type}
                                    </p>
                                    <h3 className="text-[22px] font-extrabold leading-snug">{activeActivity.title}</h3>
                                    {activeActivity.payload?.content_html ? (
                                        <div
                                            className="prose prose-invert prose-sm max-w-none text-[#e2f4e9]"
                                            dangerouslySetInnerHTML={{ __html: activeActivity.payload.content_html }}
                                        />
                                    ) : (
                                        <p className="text-[13px] text-[#e2f4e9]">
                                            Selesaikan aktivitas ini untuk membuka aktivitas berikutnya dan mengumpulkan XP.
                                        </p>
                                    )}
                                    {activeActivity.payload?.media_url && (
                                        <a
                                            href={activeActivity.payload.media_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-block text-[12px] font-bold text-[#d8f68b] underline"
                                        >
                                            Buka media / dokumen eksternal →
                                        </a>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    {activeActivity.my_status === 'completed' ? (
                                        <ChipStatus variant="mint">
                                            <span className="inline-flex items-center gap-1">
                                                <CheckCircle2 className="h-3.5 w-3.5" /> Aktivitas Selesai
                                            </span>
                                        </ChipStatus>
                                    ) : (
                                        <ButtonPrimary onClick={() => markActivityDone(activeActivity.id)}>
                                            Tandai selesai
                                        </ButtonPrimary>
                                    )}
                                    <Link
                                        href="/jelajahi"
                                        className="inline-flex h-[44px] items-center rounded-[12px] border border-[#dce6df] px-4 text-[13px] font-bold text-[#117b63]"
                                    >
                                        Kembali ke Career Path
                                    </Link>
                                </div>
                            </>
                        ) : (
                            <p className="text-[13px] text-[#647972]">Class Manager belum menambahkan modul atau aktivitas pada kelas ini.</p>
                        )}

                        {/* Final Assessments (Figma 22:2453) */}
                        {(activeClass.assessments || []).length > 0 && (
                            <div className="border-t border-[#dce6df] pt-5 space-y-3">
                                <h3 className="text-[16px] font-extrabold text-[#142d29]">Komponen Evaluasi & Assessment</h3>
                                {activeClass.assessments.map((ass) => (
                                    <div key={ass.id} className="rounded-[14px] border border-[#dce6df] bg-[#f4f7f4] p-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-[14px] font-bold text-[#142d29]">{ass.title}</p>
                                                <p className="text-[11px] text-[#647972]">
                                                    {ass.assessment_type} · Bobot {ass.weight_percent}% · {ass.grading_mode === 'auto' ? 'Otomatis' : 'Review Mentor'}
                                                </p>
                                            </div>
                                            <ChipStatus variant="mint">{ass.weight_percent}%</ChipStatus>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            {ass.grading_mode === 'auto' ? (
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    value={assessmentScore}
                                                    onChange={(e) => setAssessmentScore(e.target.value)}
                                                    className="w-24 rounded-[10px] border border-[#dce6df] bg-white px-3 py-2 text-[12px] font-bold"
                                                    placeholder="Skor"
                                                />
                                            ) : (
                                                <input
                                                    type="text"
                                                    value={submissionUrl}
                                                    onChange={(e) => setSubmissionUrl(e.target.value)}
                                                    placeholder="Tautan file tugas / proyek..."
                                                    className="flex-1 rounded-[10px] border border-[#dce6df] bg-white px-3 py-2 text-[12px]"
                                                />
                                            )}
                                            <ButtonPrimary onClick={() => submitAssessment(ass.id)}>Kirim Assessment</ButtonPrimary>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right: Isi Kelas & Status Kelulusan */}
                    <div className="rounded-[20px] border border-[#dce6df] bg-white p-5 space-y-4 h-fit">
                        <div>
                            <h3 className="text-[18px] font-extrabold text-[#142d29]">Isi kelas</h3>
                            <p className="text-[12px] text-[#647972]">
                                Wajib harus selesai berurutan. Opsional tidak mengunci kemajuan.
                            </p>
                        </div>

                        {activeClass.my_enrollment && (
                            <div className="rounded-[12px] bg-[#e2f4e9] p-3 text-[12px] text-[#123f37]">
                                Status: <strong className="uppercase">{activeClass.my_enrollment.status}</strong>
                                {activeClass.my_enrollment.final_score !== null && ` · Skor ${activeClass.my_enrollment.final_score}/100`}
                            </div>
                        )}

                        <div className="space-y-2">
                            {allActivities.map((act, idx) => (
                                <button
                                    key={act.id}
                                    type="button"
                                    onClick={() => setSelectedActId(act.id)}
                                    className={`flex w-full items-center justify-between gap-2 rounded-[12px] border p-3 text-left transition ${
                                        activeActivity?.id === act.id
                                            ? 'border-[#117b63] bg-[#f4f7f4]'
                                            : 'border-[#dce6df] bg-white hover:border-[#117b63]'
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-[13px] font-bold text-[#142d29]">
                                            {String(idx + 1).padStart(2, '0')} · {act.title}
                                        </p>
                                        <p className="text-[11px] text-[#647972]">{act.activity_type}</p>
                                    </div>
                                    <ChipStatus variant={act.my_status === 'completed' ? 'mint' : (act.is_required ? 'amber' : 'sky')}>
                                        {act.my_status === 'completed' ? 'SELESAI' : (act.is_required ? 'WAJIB' : 'OPSIONAL')}
                                    </ChipStatus>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    {enrollments.map((enr) => (
                        <div key={enr.id} className="rounded-[18px] border border-[#dce6df] bg-white p-5 flex items-center justify-between">
                            <div>
                                <p className="text-[16px] font-extrabold text-[#142d29]">{enr.product?.title}</p>
                                <p className="text-[12px] text-[#647972]">Progress: {enr.progress_percent}%</p>
                            </div>
                            <ChipStatus variant="mint">{enr.status}</ChipStatus>
                        </div>
                    ))}
                </div>
            )}
        </EduWorkspaceLayout>
    );
}
