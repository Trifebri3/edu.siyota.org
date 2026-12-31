import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import EduWorkspaceLayout from '@/Layouts/EduWorkspaceLayout';
import { ButtonPrimary, ChipStatus, EmptyState } from '@/Components/EduUI';
import { Layers, Plus } from 'lucide-react';

export default function PathBuilder({ careerPaths = [], classes = [] }) {
    const [pathForm, setPathForm] = useState({
        title: '',
        pillar: 'Disaster Resilience',
        is_mandatory: false,
        sub_path_title: 'Foundation',
        track_title: 'Track Inti',
    });

    const [attachForm, setAttachForm] = useState({
        track_id: '',
        edu_class_id: '',
        is_required: true,
    });

    const submitPath = (e) => {
        e.preventDefault();
        router.post('/manager/paths', pathForm, {
            preserveScroll: true,
            onSuccess: () => setPathForm({ ...pathForm, title: '' }),
        });
    };

    const attachClass = (e) => {
        e.preventDefault();
        if (!attachForm.track_id || !attachForm.edu_class_id) return;
        router.post('/manager/paths/attach-class', attachForm, { preserveScroll: true });
    };

    const allTracks = careerPaths.flatMap((cp) =>
        (cp.sub_paths || []).flatMap((sp) =>
            (sp.tracks || []).map((t) => ({ id: t.id, label: `${cp.title} / ${sp.title} / ${t.title}` }))
        )
    );

    return (
        <EduWorkspaceLayout workspace="class_manager" breadcrumb="Career Path Builder">
            <Head title="Career Path Builder · YOTA EDU 2.0" />

            <div>
                <h1 className="text-[28px] font-extrabold tracking-tight text-[#142d29]">Career Path Builder</h1>
                <p className="text-[13px] text-[#647972]">
                    Susun struktur Career Path → Sub-path → Track dan kaitkan kelas dari Class Library tanpa duplikasi.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <form onSubmit={submitPath} className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                    <h2 className="text-[16px] font-extrabold text-[#142d29]">Buat Career Path Baru</h2>
                    <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Nama Career Path *</label>
                        <input
                            type="text"
                            required
                            value={pathForm.title}
                            onChange={(e) => setPathForm({ ...pathForm, title: e.target.value })}
                            placeholder="Contoh: Youth Impact Leader"
                            className="w-full rounded-[10px] border border-[#dce6df] px-3.5 py-2.5 text-[13px]"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Pilar</label>
                            <input
                                type="text"
                                value={pathForm.pillar}
                                onChange={(e) => setPathForm({ ...pathForm, pillar: e.target.value })}
                                className="w-full rounded-[10px] border border-[#dce6df] px-3.5 py-2 text-[13px]"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Nama Track Awal</label>
                            <input
                                type="text"
                                value={pathForm.track_title}
                                onChange={(e) => setPathForm({ ...pathForm, track_title: e.target.value })}
                                className="w-full rounded-[10px] border border-[#dce6df] px-3.5 py-2 text-[13px]"
                            />
                        </div>
                    </div>
                    <label className="flex items-center gap-2 text-[13px] font-semibold text-[#142d29]">
                        <input
                            type="checkbox"
                            checked={pathForm.is_mandatory}
                            onChange={(e) => setPathForm({ ...pathForm, is_mandatory: e.target.checked })}
                            className="rounded border-[#dce6df] text-[#117b63]"
                        />
                        <span>Jadikan Pathway Wajib (Readiness Gate YOTA OS)</span>
                    </label>
                    <ButtonPrimary type="submit">
                        <Plus className="h-4 w-4" />
                        <span>Simpan Career Path</span>
                    </ButtonPrimary>
                </form>

                <form onSubmit={attachClass} className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                    <h2 className="text-[16px] font-extrabold text-[#142d29]">Pasang Kelas Reusable ke Track</h2>
                    <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Pilih Track</label>
                        <select
                            required
                            value={attachForm.track_id}
                            onChange={(e) => setAttachForm({ ...attachForm, track_id: e.target.value })}
                            className="w-full rounded-[10px] border border-[#dce6df] px-3.5 py-2.5 text-[13px]"
                        >
                            <option value="">-- Pilih Track --</option>
                            {allTracks.map((t) => (
                                <option key={t.id} value={t.id}>{t.label}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Pilih Kelas dari Class Library</label>
                        <select
                            required
                            value={attachForm.edu_class_id}
                            onChange={(e) => setAttachForm({ ...attachForm, edu_class_id: e.target.value })}
                            className="w-full rounded-[10px] border border-[#dce6df] px-3.5 py-2.5 text-[13px]"
                        >
                            <option value="">-- Pilih Kelas --</option>
                            {classes.map((c) => (
                                <option key={c.id} value={c.id}>{c.code} v{c.version} · {c.title}</option>
                            ))}
                        </select>
                    </div>
                    <ButtonPrimary type="submit">Pasang Kelas ke Track</ButtonPrimary>
                </form>
            </div>

            <section className="space-y-3">
                <h2 className="text-[18px] font-extrabold text-[#142d29]">Struktur Career Path Tersimpan</h2>
                {careerPaths.length === 0 ? (
                    <EmptyState icon={Layers} title="Belum ada Career Path" description="Buat Career Path baru menggunakan formulir di atas." />
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {careerPaths.map((cp) => (
                            <div key={cp.id} className="rounded-[18px] border border-[#dce6df] bg-white p-5 space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-[16px] font-extrabold text-[#142d29]">{cp.title}</h3>
                                    <ChipStatus variant={cp.is_mandatory ? 'amber' : 'mint'}>
                                        {cp.is_mandatory ? 'WAJIB' : cp.pillar}
                                    </ChipStatus>
                                </div>
                                {(cp.sub_paths || []).map((sp) => (
                                    <div key={sp.id} className="rounded-[12px] bg-[#f4f7f4] p-3 text-[12px]">
                                        <p className="font-bold text-[#142d29]">{sp.title}</p>
                                        {(sp.tracks || []).map((tr) => (
                                            <div key={tr.id} className="mt-1 pl-3 text-[#647972]">
                                                • {tr.title} ({(tr.classes || []).length} kelas terpasang)
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </EduWorkspaceLayout>
    );
}
