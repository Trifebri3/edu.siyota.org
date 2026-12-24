import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import EduLayout from '../Layouts/EduLayout';
import {
    BookOpen,
    ClipboardList,
    FileText,
    GripVertical,
    HelpCircle,
    Layers,
    Link2,
    MessageSquare,
    Mic,
    Plus,
    Presentation,
    Sparkles,
    Video,
} from 'lucide-react';

const componentPalette = [
    { type: 'content', label: 'Video / Materi', desc: 'Unggah atau tautkan video', icon: Video, color: 'bg-sky-50 text-sky-700' },
    { type: 'content', label: 'Article', desc: 'Tulis materi langsung', icon: FileText, color: 'bg-emerald-50 text-emerald-700' },
    { type: 'assignment', label: 'Assignment', desc: 'Tugas / unggah jawaban', icon: ClipboardList, color: 'bg-amber-50 text-amber-700' },
    { type: 'quiz', label: 'Quiz', desc: 'Kuis pilihan ganda & evaluasi', icon: HelpCircle, color: 'bg-purple-50 text-purple-700' },
    { type: 'live_session', label: 'Live Session', desc: 'Pertemuan langsung fasilitator', icon: Mic, color: 'bg-rose-50 text-rose-700' },
    { type: 'reflection', label: 'Reflection', desc: 'Refleksi pembelajaran', icon: Sparkles, color: 'bg-teal-50 text-teal-700' },
    { type: 'survey', label: 'Survey', desc: 'Survei atau umpan balik', icon: MessageSquare, color: 'bg-indigo-50 text-indigo-700' },
];

export default function Studio({ contents = [], paths = [] }) {
    const [studioTab, setStudioTab] = useState('path');
    const [selectedPathId, setSelectedPathId] = useState(paths[0]?.id ?? '');

    const contentForm = useForm({
        title: '',
        pillar: 'Education',
        estimated_minutes: 15,
        blocks: [{ block_type: 'article', payload: { text: '' } }],
    });

    const pathItemForm = useForm({
        title: '',
        item_type: 'content',
        content_id: '',
        is_required: true,
    });

    const activePath = paths.find((p) => p.id === selectedPathId) ?? paths[0] ?? null;

    const addBlock = (blockType) => {
        contentForm.setData('blocks', [
            ...contentForm.data.blocks,
            { block_type: blockType, payload: { text: '' } },
        ]);
    };

    const submitContent = (e) => {
        e.preventDefault();
        contentForm.post('/studio/konten', {
            preserveScroll: true,
            onSuccess: () => contentForm.reset(),
        });
    };

    const submitPathItem = (e) => {
        e.preventDefault();
        if (!activePath) return;
        pathItemForm.post(`/studio/path/${activePath.id}/item`, {
            preserveScroll: true,
            onSuccess: () => pathItemForm.reset('title', 'content_id'),
        });
    };

    return (
        <EduLayout>
            <Head title="Learning Path Builder & Content Studio" />
            <div className="space-y-6">
                {/* Top Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#144D29]">Admin Edu Studio</p>
                        <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
                            {studioTab === 'path' ? 'Learning Path Builder' : 'Content Studio'}
                        </h1>
                        <p className="text-sm text-slate-600 mt-0.5">
                            Susun alur pembelajaran modular seperti menyusun blok &amp; gunakan kembali materi di banyak kelas.
                        </p>
                    </div>

                    <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 self-start">
                        <button
                            onClick={() => setStudioTab('path')}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                                studioTab === 'path' ? 'bg-[#144D29] text-white' : 'text-slate-600'
                            }`}
                        >
                            Learning Path Builder
                        </button>
                        <button
                            onClick={() => setStudioTab('content')}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                                studioTab === 'content' ? 'bg-[#144D29] text-white' : 'text-slate-600'
                            }`}
                        >
                            Content Studio ({contents.length})
                        </button>
                    </div>
                </div>

                {/* TAB 1: 2-Pane Learning Path Builder (Matching Mockup #4) */}
                {studioTab === 'path' && (
                    <div className="grid lg:grid-cols-12 gap-5 items-start">
                        {/* Main Path Canvas */}
                        <section className="lg:col-span-8 rounded-2xl bg-white border border-slate-200/80 p-6 space-y-5 shadow-2xs">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                                <div>
                                    <p className="text-[11px] font-semibold uppercase text-slate-400">Nama Learning Path</p>
                                    <select
                                        value={selectedPathId}
                                        onChange={(e) => setSelectedPathId(e.target.value)}
                                        className="mt-1 font-bold text-lg text-slate-900 bg-transparent focus:outline-none cursor-pointer"
                                    >
                                        {paths.map((p) => (
                                            <option key={p.id} value={p.id}>{p.title}</option>
                                        ))}
                                    </select>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#144D29] text-xs font-semibold self-start">
                                    {(activePath?.items ?? []).length} Komponen · Publik
                                </span>
                            </div>

                            {/* Numbered Block List */}
                            <div className="space-y-2.5">
                                {(activePath?.items ?? []).map((item, idx) => (
                                    <div
                                        key={item.id}
                                        className="rounded-xl bg-[#F4F6F3] hover:bg-emerald-50/60 border border-slate-200/60 px-4 py-3.5 flex items-center justify-between gap-3 transition"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                                            <span className="text-xs font-mono font-bold text-slate-400">
                                                {String(idx + 1).padStart(2, '0')}
                                            </span>
                                            <div className="h-8 w-8 rounded-lg bg-white border border-slate-200/80 text-[#144D29] flex items-center justify-center shrink-0">
                                                <BookOpen className="w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-semibold text-sm text-slate-900 truncate">{item.title}</p>
                                                <p className="text-xs text-slate-500 capitalize">
                                                    {item.item_type} {item.content ? `· Reuse: ${item.content.title}` : ''}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                                                item.item_type === 'assignment'
                                                    ? 'bg-teal-100 text-teal-800'
                                                    : item.item_type === 'quiz'
                                                        ? 'bg-purple-100 text-purple-800'
                                                        : 'bg-amber-100 text-amber-800'
                                            }`}
                                        >
                                            {item.is_required ? 'Wajib' : 'Opsional'}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {/* Inline Add Component Form */}
                            <form onSubmit={submitPathItem} className="pt-4 border-t border-slate-100 grid sm:grid-cols-12 gap-2.5">
                                <input
                                    type="text"
                                    required
                                    placeholder="Judul komponen baru..."
                                    value={pathItemForm.data.title}
                                    onChange={(e) => pathItemForm.setData('title', e.target.value)}
                                    className="sm:col-span-5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-[#144D29] focus:outline-none"
                                />
                                <select
                                    value={pathItemForm.data.item_type}
                                    onChange={(e) => pathItemForm.setData('item_type', e.target.value)}
                                    className="sm:col-span-3 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
                                >
                                    <option value="content">Materi</option>
                                    <option value="assignment">Tugas</option>
                                    <option value="quiz">Kuis</option>
                                    <option value="reflection">Refleksi</option>
                                    <option value="live_session">Live Session</option>
                                    <option value="survey">Survei</option>
                                </select>
                                <select
                                    value={pathItemForm.data.content_id}
                                    onChange={(e) => pathItemForm.setData('content_id', e.target.value)}
                                    className="sm:col-span-4 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                                >
                                    <option value="">Materi Reusable (opsional)</option>
                                    {contents.map((c) => (
                                        <option key={c.id} value={c.id}>{c.title}</option>
                                    ))}
                                </select>
                                <button
                                    type="submit"
                                    disabled={pathItemForm.processing}
                                    className="sm:col-span-12 py-2.5 rounded-xl bg-[#144D29] text-white text-xs font-semibold hover:bg-[#0D381E] transition"
                                >
                                    + Tambah Komponen ke Learning Path
                                </button>
                            </form>
                        </section>

                        {/* Right Component Palette (Matching Mockup #4) */}
                        <aside className="lg:col-span-4 rounded-2xl bg-white border border-slate-200/80 p-5 space-y-3 shadow-2xs">
                            <h2 className="font-bold text-sm text-slate-900">Tambah Komponen</h2>
                            <div className="space-y-2">
                                {componentPalette.map((comp) => {
                                    const Icon = comp.icon;
                                    return (
                                        <button
                                            key={comp.label}
                                            type="button"
                                            onClick={() => {
                                                pathItemForm.setData('item_type', comp.type);
                                                if (!pathItemForm.data.title) {
                                                    pathItemForm.setData('title', `${comp.label} Baru`);
                                                }
                                            }}
                                            className="w-full text-left p-2.5 rounded-xl hover:bg-[#F4F6F3] border border-transparent hover:border-slate-200/80 flex items-center gap-3 transition"
                                        >
                                            <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${comp.color}`}>
                                                <Icon className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-slate-900">{comp.label}</p>
                                                <p className="text-[11px] text-slate-500">{comp.desc}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </aside>
                    </div>
                )}

                {/* TAB 2: Content Studio (Modular Editor) */}
                {studioTab === 'content' && (
                    <section className="rounded-2xl bg-white p-6 border border-slate-200/80 space-y-5 shadow-2xs">
                        <div className="flex items-center gap-2">
                            <Layers className="w-5 h-5 text-[#144D29]" />
                            <h2 className="font-bold text-base text-slate-900">Buat Materi Modular Baru</h2>
                        </div>

                        <form onSubmit={submitContent} className="space-y-4">
                            <div className="grid sm:grid-cols-3 gap-3">
                                <input
                                    type="text"
                                    required
                                    placeholder="Judul Materi (misal: Pengantar Mitigasi Bencana)"
                                    value={contentForm.data.title}
                                    onChange={(e) => contentForm.setData('title', e.target.value)}
                                    className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                />
                                <input
                                    type="number"
                                    min={1}
                                    value={contentForm.data.estimated_minutes}
                                    onChange={(e) => contentForm.setData('estimated_minutes', Number(e.target.value))}
                                    className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                />
                            </div>

                            <div className="space-y-2.5">
                                {contentForm.data.blocks.map((block, idx) => (
                                    <div key={idx} className="rounded-xl bg-[#F4F6F3] p-4 space-y-2 border border-slate-200/60">
                                        <span className="text-[11px] font-bold uppercase text-[#144D29]">
                                            Blok {idx + 1} · {block.block_type}
                                        </span>
                                        <textarea
                                            rows={2}
                                            required
                                            placeholder="Isi teks materi, URL video, ringkasan PDF, atau pertanyaan refleksi..."
                                            value={block.payload.text ?? ''}
                                            onChange={(e) => {
                                                const next = [...contentForm.data.blocks];
                                                next[idx] = { ...next[idx], payload: { text: e.target.value } };
                                                contentForm.setData('blocks', next);
                                            }}
                                            className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm"
                                        />
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap gap-1.5">
                                    {['article', 'video', 'image', 'pdf', 'quiz', 'reflection', 'discussion'].map((t) => (
                                        <button
                                            key={t}
                                            type="button"
                                            onClick={() => addBlock(t)}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F4F6F3] hover:bg-emerald-100 text-[#144D29] text-xs font-semibold transition"
                                        >
                                            <Plus className="w-3.5 h-3.5" /> {t}
                                        </button>
                                    ))}
                                </div>
                                <button
                                    type="submit"
                                    disabled={contentForm.processing}
                                    className="px-5 py-2.5 rounded-xl bg-[#144D29] text-white text-sm font-semibold hover:bg-[#0D381E] transition"
                                >
                                    Simpan &amp; Publikasikan Materi
                                </button>
                            </div>
                        </form>
                    </section>
                )}
            </div>
        </EduLayout>
    );
}
