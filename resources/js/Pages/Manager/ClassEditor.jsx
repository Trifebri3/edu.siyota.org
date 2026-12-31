import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import EduWorkspaceLayout from '@/Layouts/EduWorkspaceLayout';
import { ButtonPrimary, ChipStatus } from '@/Components/EduUI';
import { Plus } from 'lucide-react';

export default function ClassEditor({ eduClass, weightsValid = false, totalWeight = 0 }) {
    const [moduleTitle, setModuleTitle] = useState('');
    const [actForm, setActForm] = useState({
        module_id: eduClass.modules?.[0]?.id || '',
        title: '',
        activity_type: 'rich_text',
        is_required: true,
        estimated_minutes: 15,
        xp_reward: 20,
        content_html: '',
        media_url: '',
    });

    const [assForm, setAssForm] = useState({
        title: '',
        assessment_type: 'quiz',
        grading_mode: 'auto',
        weight_percent: 30,
    });

    const addModule = (e) => {
        e.preventDefault();
        if (!moduleTitle.trim()) return;
        router.post(`/manager/classes/${eduClass.id}/modules`, { title: moduleTitle }, {
            preserveScroll: true,
            onSuccess: () => setModuleTitle(''),
        });
    };

    const addActivity = (e) => {
        e.preventDefault();
        const modId = actForm.module_id || eduClass.modules?.[0]?.id;
        if (!modId) return;
        router.post(`/manager/modules/${modId}/activities`, actForm, {
            preserveScroll: true,
            onSuccess: () => setActForm({ ...actForm, title: '', content_html: '', media_url: '' }),
        });
    };

    const addAssessment = (e) => {
        e.preventDefault();
        router.post(`/manager/classes/${eduClass.id}/assessments`, assForm, {
            preserveScroll: true,
            onSuccess: () => setAssForm({ ...assForm, title: '' }),
        });
    };

    return (
        <EduWorkspaceLayout workspace="class_manager" breadcrumb="Class & Module Builder">
            <Head title={`Edit ${eduClass.title} · YOTA EDU 2.0`} />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <ChipStatus variant="mint">MODULAR CONTENT</ChipStatus>
                    <h1 className="mt-2 text-[28px] font-extrabold tracking-tight text-[#142d29]">Class & Module Builder</h1>
                    <p className="text-[13px] text-[#647972]">
                        {eduClass.title} / v{eduClass.version} / {eduClass.status}
                    </p>
                </div>
                <Link
                    href="/manager/classes"
                    className="inline-flex h-[42px] items-center rounded-[12px] border border-[#dce6df] bg-white px-4 text-[13px] font-bold text-[#117b63]"
                >
                    Kembali ke Class Library
                </Link>
            </div>

            {/* Struktur Modul & Tambah Aktivitas (Figma 22:3060) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
                <div className="space-y-5">
                    <div className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                        <h2 className="text-[18px] font-extrabold text-[#142d29]">Struktur modul & aktivitas</h2>
                        <form onSubmit={addModule} className="flex gap-2">
                            <input
                                type="text"
                                required
                                value={moduleTitle}
                                onChange={(e) => setModuleTitle(e.target.value)}
                                placeholder="Nama modul baru (misal: Modul 01 · Fondasi)"
                                className="flex-1 rounded-[10px] border border-[#dce6df] px-3.5 py-2 text-[13px]"
                            />
                            <ButtonPrimary type="submit">
                                <Plus className="h-4 w-4" />
                                <span>Modul</span>
                            </ButtonPrimary>
                        </form>

                        {(eduClass.modules || []).length === 0 ? (
                            <p className="text-[13px] text-[#647972]">Belum ada modul. Tambahkan modul pertama di atas.</p>
                        ) : (
                            <div className="space-y-3">
                                {eduClass.modules.map((mod) => (
                                    <div key={mod.id} className="rounded-[14px] border border-[#dce6df] bg-[#f4f7f4] p-4 space-y-2.5">
                                        <div className="flex items-center justify-between">
                                            <p className="text-[14px] font-extrabold text-[#142d29]">{mod.title}</p>
                                            <ChipStatus variant="amber">{(mod.activities || []).length} aktivitas</ChipStatus>
                                        </div>
                                        <div className="space-y-1.5">
                                            {(mod.activities || []).map((act) => (
                                                <div key={act.id} className="flex items-center justify-between rounded-[10px] bg-white px-3.5 py-2.5 text-[12px]">
                                                    <div>
                                                        <p className="font-bold text-[#142d29]">{act.title}</p>
                                                        <p className="text-[11px] text-[#647972]">{act.activity_type} · {act.estimated_minutes} mnt · +{act.xp_reward} XP</p>
                                                    </div>
                                                    <ChipStatus variant={act.is_required ? 'amber' : 'sky'}>
                                                        {act.is_required ? 'WAJIB' : 'OPSIONAL'}
                                                    </ChipStatus>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Bobot Assessment (100% validation) */}
                    <div className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-[18px] font-extrabold text-[#142d29]">Komponen Assessment & Bobot</h2>
                                <p className="text-[12px] text-[#647972]">Total bobot komponen harus tepat 100%.</p>
                            </div>
                            <ChipStatus variant={weightsValid ? 'mint' : 'rose'}>Total Bobot: {totalWeight}%</ChipStatus>
                        </div>

                        <div className="space-y-2">
                            {(eduClass.assessments || []).map((ass) => (
                                <div key={ass.id} className="flex items-center justify-between rounded-[12px] border border-[#dce6df] px-4 py-2.5 text-[13px]">
                                    <span className="font-bold text-[#142d29]">{ass.title} ({ass.assessment_type})</span>
                                    <span className="font-extrabold text-[#117b63]">{ass.weight_percent}%</span>
                                </div>
                            ))}
                        </div>

                        <form onSubmit={addAssessment} className="grid grid-cols-1 gap-2.5 sm:grid-cols-4 pt-2 border-t border-[#eef2f0]">
                            <input
                                type="text"
                                required
                                value={assForm.title}
                                onChange={(e) => setAssForm({ ...assForm, title: e.target.value })}
                                placeholder="Nama evaluasi"
                                className="sm:col-span-2 rounded-[10px] border border-[#dce6df] px-3 py-2 text-[12px]"
                            />
                            <select
                                value={assForm.assessment_type}
                                onChange={(e) => setAssForm({ ...assForm, assessment_type: e.target.value })}
                                className="rounded-[10px] border border-[#dce6df] px-2.5 py-2 text-[12px]"
                            >
                                <option value="quiz">Quiz</option>
                                <option value="assignment">Assignment</option>
                                <option value="project">Project</option>
                                <option value="final_assessment">Final Assessment</option>
                            </select>
                            <input
                                type="number"
                                min="1"
                                max="100"
                                value={assForm.weight_percent}
                                onChange={(e) => setAssForm({ ...assForm, weight_percent: Number(e.target.value) })}
                                className="rounded-[10px] border border-[#dce6df] px-3 py-2 text-[12px]"
                                placeholder="Bobot %"
                            />
                            <div className="sm:col-span-4">
                                <ButtonPrimary type="submit">Tambah Komponen Bobot</ButtonPrimary>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Right: Tambah Aktivitas (16 Tipe) */}
                <form onSubmit={addActivity} className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-3.5 h-fit">
                    <h2 className="text-[18px] font-extrabold text-[#142d29]">Tambahkan aktivitas</h2>
                    <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Target Modul</label>
                        <select
                            required
                            value={actForm.module_id || eduClass.modules?.[0]?.id || ''}
                            onChange={(e) => setActForm({ ...actForm, module_id: e.target.value })}
                            className="w-full rounded-[10px] border border-[#dce6df] px-3 py-2 text-[12px]"
                        >
                            {(eduClass.modules || []).map((m) => (
                                <option key={m.id} value={m.id}>{m.title}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Judul Aktivitas *</label>
                        <input
                            type="text"
                            required
                            value={actForm.title}
                            onChange={(e) => setActForm({ ...actForm, title: e.target.value })}
                            placeholder="Contoh: Kenali Bahaya di Sekitarmu"
                            className="w-full rounded-[10px] border border-[#dce6df] px-3 py-2 text-[12px]"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Tipe Aktivitas (16 Tipe)</label>
                        <select
                            value={actForm.activity_type}
                            onChange={(e) => setActForm({ ...actForm, activity_type: e.target.value })}
                            className="w-full rounded-[10px] border border-[#dce6df] px-3 py-2 text-[12px]"
                        >
                            <option value="rich_text">Rich text editor</option>
                            <option value="image">Image & infographic</option>
                            <option value="ppt">PPT / PPTX</option>
                            <option value="pdf">PDF</option>
                            <option value="downloadable">Downloadable file</option>
                            <option value="video">Video</option>
                            <option value="audio">Audio</option>
                            <option value="podcast">Podcast</option>
                            <option value="external_embed">Embedded external content</option>
                            <option value="quiz">Quiz</option>
                            <option value="assignment">Assignment</option>
                            <option value="file_submission">File submission</option>
                            <option value="reflection">Reflection</option>
                            <option value="discussion">Discussion</option>
                            <option value="live_session">Live learning session</option>
                            <option value="final_assessment">Final assessment</option>
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#142d29]">Materi / Instruksi (HTML aman)</label>
                        <textarea
                            rows="3"
                            value={actForm.content_html}
                            onChange={(e) => setActForm({ ...actForm, content_html: e.target.value })}
                            placeholder="Tuliskan isi materi atau instruksi aktivitas..."
                            className="w-full rounded-[10px] border border-[#dce6df] px-3 py-2 text-[12px]"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#142d29]">URL Video / PDF / Media (Opsional)</label>
                        <input
                            type="text"
                            value={actForm.media_url}
                            onChange={(e) => setActForm({ ...actForm, media_url: e.target.value })}
                            placeholder="https://..."
                            className="w-full rounded-[10px] border border-[#dce6df] px-3 py-2 text-[12px]"
                        />
                    </div>
                    <label className="flex items-center gap-2 text-[12px] font-semibold text-[#142d29]">
                        <input
                            type="checkbox"
                            checked={actForm.is_required}
                            onChange={(e) => setActForm({ ...actForm, is_required: e.target.checked })}
                            className="rounded border-[#dce6df] text-[#117b63]"
                        />
                        <span>Aktivitas Wajib (Mengunci kelulusan)</span>
                    </label>
                    <ButtonPrimary type="submit" className="w-full">Simpan Aktivitas</ButtonPrimary>
                </form>
            </div>
        </EduWorkspaceLayout>
    );
}
