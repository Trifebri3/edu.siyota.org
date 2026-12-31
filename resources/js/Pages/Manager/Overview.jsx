import React from 'react';
import { Head, Link } from '@inertiajs/react';
import EduWorkspaceLayout from '@/Layouts/EduWorkspaceLayout';
import { ButtonPrimary, CardMetric, ChipStatus, EmptyState } from '@/Components/EduUI';
import { FolderKanban, Plus } from 'lucide-react';

export default function Overview({
    stats = { programs: 0, classes: 0, learners: 0, pending_review: 0 },
    careerPaths = [],
    classes = [],
}) {
    return (
        <EduWorkspaceLayout workspace="class_manager" breadcrumb="Overview">
            <Head title="Class Management · YOTA EDU 2.0" />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#142d29]">Class Management</h1>
                    <p className="text-[14px] font-medium text-[#647972]">
                        Kelola program, kelas reusable, peserta, materi, dan jadwal dari satu workspace.
                    </p>
                </div>
                <ButtonPrimary href="/manager/paths">
                    <Plus className="h-4 w-4" />
                    <span>Buat program</span>
                </ButtonPrimary>
            </div>

            {/* 4 KPI Metrics (Figma 4:56) */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <CardMetric label="Programs" value={String(stats.programs).padStart(2, '0')} note="Career Path aktif" />
                <CardMetric label="Classes" value={String(stats.classes).padStart(2, '0')} note="Library reusable" />
                <CardMetric label="Active learners" value={String(stats.learners)} note="Terdaftar ekosistem" />
                <CardMetric label="Pending review" value={String(stats.pending_review).padStart(2, '0')} note="Perlu ditinjau QA" />
            </section>

            {/* Program Aktif + Action Center */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                    <h2 className="text-[18px] font-extrabold text-[#142d29]">Program aktif</h2>
                    {careerPaths.length === 0 ? (
                        <EmptyState
                            icon={FolderKanban}
                            title="Belum ada Career Path"
                            description="Buat Career Path pertama untuk menyusun Sub-path, Track, dan kelas reusable."
                            actionLabel="Buka Career Path Builder"
                            actionHref="/manager/paths"
                        />
                    ) : (
                        <div className="space-y-3">
                            {careerPaths.map((cp) => (
                                <div key={cp.id} className="flex items-center justify-between gap-3 rounded-[14px] border border-[#dce6df] p-4">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e2f4e9] text-[12px] font-extrabold text-[#117b63]">
                                            {cp.title.slice(0, 2).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate text-[14px] font-bold text-[#142d29]">{cp.title}</p>
                                            <p className="text-[12px] text-[#647972]">{cp.pillar} · {cp.sub_paths_count || 0} sub-path</p>
                                        </div>
                                    </div>
                                    <ChipStatus variant={cp.status === 'published' ? 'mint' : 'amber'}>{cp.status}</ChipStatus>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex flex-col justify-between rounded-[20px] border border-[#dce6df] bg-[#e2f4e9] p-6 space-y-4">
                    <div className="space-y-3">
                        <h2 className="text-[18px] font-extrabold text-[#142d29]">Action Center</h2>
                        <div className="space-y-2.5 text-[13px]">
                            <div>
                                <p className="font-bold text-[#142d29]">{stats.pending_review} kelas menunggu review</p>
                                <p className="text-[12px] text-[#647972]">Validasi materi, bobot 100%, dan outcome</p>
                            </div>
                            <div>
                                <p className="font-bold text-[#142d29]">Reusable Class Library</p>
                                <p className="text-[12px] text-[#647972]">Referensikan 1 kelas ke banyak Track tanpa duplikasi</p>
                            </div>
                        </div>
                    </div>
                    <Link
                        href="/manager/classes"
                        className="inline-flex h-[44px] w-full items-center justify-center rounded-[12px] bg-white px-4 text-[13px] font-bold text-[#117b63] border border-[#dce6df] hover:border-[#117b63]"
                    >
                        Buka Class Library
                    </Link>
                </div>
            </section>

            {/* Kelas Terbaru */}
            <section className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                <div>
                    <h2 className="text-[18px] font-extrabold text-[#142d29]">Kelas terbaru</h2>
                    <p className="text-[12px] text-[#647972]">Kelas dapat digunakan ulang lintas program melalui Class Library.</p>
                </div>
                {classes.length === 0 ? (
                    <p className="text-[13px] text-[#647972]">Belum ada kelas modular di Class Library.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-[13px]">
                            <thead>
                                <tr className="border-b border-[#dce6df] text-[#647972]">
                                    <th className="pb-2.5 font-semibold">Nama kelas</th>
                                    <th className="pb-2.5 font-semibold">Kode & Versi</th>
                                    <th className="pb-2.5 font-semibold">Passing Grade</th>
                                    <th className="pb-2.5 font-semibold">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#eef2f0]">
                                {classes.map((cls) => (
                                    <tr key={cls.id}>
                                        <td className="py-3 font-bold text-[#142d29]">{cls.title}</td>
                                        <td className="py-3 text-[#647972]">{cls.code} · v{cls.version}</td>
                                        <td className="py-3 text-[#647972]">{cls.passing_grade}%</td>
                                        <td className="py-3">
                                            <ChipStatus variant={cls.status === 'published' ? 'mint' : 'amber'}>{cls.status}</ChipStatus>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </EduWorkspaceLayout>
    );
}
