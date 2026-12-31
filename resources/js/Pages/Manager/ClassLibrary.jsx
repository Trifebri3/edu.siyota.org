import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import EduWorkspaceLayout from '@/Layouts/EduWorkspaceLayout';
import { ButtonPrimary, ChipStatus, EmptyState } from '@/Components/EduUI';
import { Copy, FolderKanban, Plus } from 'lucide-react';

export default function ClassLibrary({ classes = [] }) {
    const [form, setForm] = useState({
        code: '',
        title: '',
        summary: '',
        passing_grade: 75,
        estimated_hours: 2,
        requires_mentor_approval: false,
        learning_objectives: 'Memahami konsep dasar dan praktik lapangan',
        competency_mapping: 'Disaster Preparedness',
    });

    const submitClass = (e) => {
        e.preventDefault();
        router.post('/manager/classes', {
            ...form,
            learning_objectives: form.learning_objectives.split(',').map((s) => s.trim()).filter(Boolean),
            competency_mapping: form.competency_mapping.split(',').map((s) => s.trim()).filter(Boolean),
        }, {
            preserveScroll: true,
            onSuccess: () => setForm({ ...form, code: '', title: '', summary: '' }),
        });
    };

    const cloneVersion = (classId) => {
        router.post(`/manager/classes/${classId}/clone-version`, {}, { preserveScroll: true });
    };

    const publishClass = (classId) => {
        router.patch(`/manager/classes/${classId}/publish`, {}, { preserveScroll: true });
    };

    return (
        <EduWorkspaceLayout workspace="class_manager" breadcrumb="Reusable Class Library">
            <Head title="Reusable Class Library · YOTA EDU 2.0" />

            <div>
                <h1 className="text-[28px] font-extrabold tracking-tight text-[#142d29]">Reusable Class Library</h1>
                <p className="text-[13px] text-[#647972]">
                    Buat kelas modular dengan versi (`v1`, `v2`), objectives, passing grade, dan gunakan ulang di berbagai Track.
                </p>
            </div>

            <form onSubmit={submitClass} className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                <h2 className="text-[16px] font-extrabold text-[#142d29]">Buat Kelas Baru</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Kode Kelas *</label>
                        <input
                            type="text"
                            required
                            value={form.code}
                            onChange={(e) => setForm({ ...form, code: e.target.value })}
                            placeholder="DR-101"
                            className="w-full rounded-[10px] border border-[#dce6df] px-3.5 py-2 text-[13px]"
                        />
                    </div>
                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Judul Kelas *</label>
                        <input
                            type="text"
                            required
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            placeholder="Dasar Kesiapsiagaan Bencana"
                            className="w-full rounded-[10px] border border-[#dce6df] px-3.5 py-2 text-[13px]"
                        />
                    </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Passing Grade (%)</label>
                        <input
                            type="number"
                            min="1"
                            max="100"
                            value={form.passing_grade}
                            onChange={(e) => setForm({ ...form, passing_grade: Number(e.target.value) })}
                            className="w-full rounded-[10px] border border-[#dce6df] px-3.5 py-2 text-[13px]"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Estimasi Jam Belajar</label>
                        <input
                            type="number"
                            step="0.5"
                            min="0.5"
                            value={form.estimated_hours}
                            onChange={(e) => setForm({ ...form, estimated_hours: Number(e.target.value) })}
                            className="w-full rounded-[10px] border border-[#dce6df] px-3.5 py-2 text-[13px]"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Mapping Kompetensi</label>
                        <input
                            type="text"
                            value={form.competency_mapping}
                            onChange={(e) => setForm({ ...form, competency_mapping: e.target.value })}
                            className="w-full rounded-[10px] border border-[#dce6df] px-3.5 py-2 text-[13px]"
                        />
                    </div>
                </div>
                <div>
                    <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Ringkasan & Learning Objectives</label>
                    <textarea
                        rows="2"
                        value={form.summary}
                        onChange={(e) => setForm({ ...form, summary: e.target.value })}
                        placeholder="Tujuan pembelajaran dan kriteria kelulusan kelas..."
                        className="w-full rounded-[10px] border border-[#dce6df] px-3.5 py-2 text-[13px]"
                    />
                </div>
                <label className="flex items-center gap-2 text-[13px] font-semibold text-[#142d29]">
                    <input
                        type="checkbox"
                        checked={form.requires_mentor_approval}
                        onChange={(e) => setForm({ ...form, requires_mentor_approval: e.target.checked })}
                        className="rounded border-[#dce6df] text-[#117b63]"
                    />
                    <span>Wajib persetujuan Mentor sebelum lulus</span>
                </label>
                <ButtonPrimary type="submit">
                    <Plus className="h-4 w-4" />
                    <span>Simpan ke Class Library</span>
                </ButtonPrimary>
            </form>

            <section className="space-y-3">
                <h2 className="text-[18px] font-extrabold text-[#142d29]">Daftar Kelas ({classes.length})</h2>
                {classes.length === 0 ? (
                    <EmptyState icon={FolderKanban} title="Class Library kosong" description="Buat kelas pertama Anda di atas." />
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {classes.map((cls) => (
                            <div key={cls.id} className="flex flex-col justify-between rounded-[18px] border border-[#dce6df] bg-white p-5 space-y-3">
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-bold text-[#117b63]">{cls.code} · v{cls.version}</span>
                                        <ChipStatus variant={cls.status === 'published' ? 'mint' : 'amber'}>{cls.status}</ChipStatus>
                                    </div>
                                    <h3 className="text-[16px] font-extrabold text-[#142d29]">{cls.title}</h3>
                                    <p className="text-[12px] text-[#647972]">{cls.summary || 'Belum ada ringkasan.'}</p>
                                    <p className="text-[11px] font-semibold text-[#647972]">
                                        Passing grade {cls.passing_grade}% · {cls.estimated_hours} jam · QA: {cls.qa_status}
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 border-t border-[#eef2f0] pt-3">
                                    <Link
                                        href={`/manager/classes/${cls.id}/edit`}
                                        className="rounded-[10px] border border-[#117b63] px-3 py-1.5 text-[12px] font-bold text-[#117b63] hover:bg-[#e2f4e9]"
                                    >
                                        Kelola Modul & Bobot
                                    </Link>
                                    {cls.status !== 'published' && (
                                        <button
                                            type="button"
                                            onClick={() => publishClass(cls.id)}
                                            className="rounded-[10px] bg-[#117b63] px-3 py-1.5 text-[12px] font-bold text-white hover:bg-[#123f37]"
                                        >
                                            Publish
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => cloneVersion(cls.id)}
                                        className="inline-flex items-center gap-1 rounded-[10px] border border-[#dce6df] px-3 py-1.5 text-[12px] font-bold text-[#142d29] hover:border-[#117b63]"
                                    >
                                        <Copy className="h-3.5 w-3.5" />
                                        <span>Duplikat Versi Baru</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </EduWorkspaceLayout>
    );
}
