import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import EduLayout from '../Layouts/EduLayout';
import { Layers, Plus } from 'lucide-react';

export default function Studio({ contents = [], paths = [] }) {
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
        if (!selectedPathId) return;
        pathItemForm.post(`/studio/path/${selectedPathId}/item`, {
            preserveScroll: true,
            onSuccess: () => pathItemForm.reset('title', 'content_id'),
        });
    };

    const activePath = paths.find((p) => p.id === selectedPathId);

    return (
        <EduLayout>
            <Head title="Content Studio & Learning Path Builder" />
            <div className="space-y-8">
                <div>
                    <p className="text-xs font-semibold uppercase text-[#144D29]">Admin Edu & Fasilitator</p>
                    <h1 className="text-2xl font-bold mt-1">Content Studio & Learning Path Builder</h1>
                    <p className="text-sm text-slate-600 mt-1">
                        Buat materi modular sekali, lalu susun ulang secara bebas di berbagai Learning Path.
                    </p>
                </div>

                {/* Content Studio */}
                <section className="rounded-2xl bg-white p-6 border border-slate-200/70 space-y-4">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Layers className="w-5 h-5 text-[#144D29]" /> Content Studio (Materi Modular)
                    </h2>

                    <form onSubmit={submitContent} className="space-y-4">
                        <div className="grid sm:grid-cols-3 gap-3">
                            <input
                                type="text"
                                required
                                placeholder="Judul Materi (misal: Pengantar EWS)"
                                value={contentForm.data.title}
                                onChange={(e) => contentForm.setData('title', e.target.value)}
                                className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                            />
                            <input
                                type="number"
                                min={1}
                                value={contentForm.data.estimated_minutes}
                                onChange={(e) => contentForm.setData('estimated_minutes', Number(e.target.value))}
                                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            {contentForm.data.blocks.map((block, idx) => (
                                <div key={idx} className="rounded-xl bg-[#F2F5F0] p-3 space-y-2">
                                    <span className="text-[11px] font-bold uppercase text-[#144D29]">
                                        Blok {idx + 1} · {block.block_type}
                                    </span>
                                    <textarea
                                        rows={2}
                                        required
                                        placeholder="Isi teks / tautan video / pertanyaan refleksi..."
                                        value={block.payload.text ?? ''}
                                        onChange={(e) => {
                                            const next = [...contentForm.data.blocks];
                                            next[idx] = { ...next[idx], payload: { text: e.target.value } };
                                            contentForm.setData('blocks', next);
                                        }}
                                        className="w-full rounded-lg border border-slate-200 bg-white p-2 text-sm"
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-1.5">
                                {['article', 'video', 'pdf', 'quiz', 'reflection'].map((t) => (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => addBlock(t)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F2F5F0] text-[#144D29] text-xs font-medium"
                                    >
                                        <Plus className="w-3.5 h-3.5" /> {t}
                                    </button>
                                ))}
                            </div>
                            <button
                                type="submit"
                                disabled={contentForm.processing}
                                className="px-4 py-2 rounded-xl bg-[#144D29] text-white text-sm font-medium"
                            >
                                Simpan Materi
                            </button>
                        </div>
                    </form>
                </section>

                {/* Learning Path Builder */}
                <section className="rounded-2xl bg-white p-6 border border-slate-200/70 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <h2 className="text-lg font-semibold">Learning Path Builder</h2>
                        <select
                            value={selectedPathId}
                            onChange={(e) => setSelectedPathId(e.target.value)}
                            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                        >
                            {paths.map((p) => (
                                <option key={p.id} value={p.id}>{p.title}</option>
                            ))}
                        </select>
                    </div>

                    {activePath && (
                        <div className="space-y-3">
                            {(activePath.items ?? []).map((item, idx) => (
                                <div key={item.id} className="rounded-xl bg-[#F2F5F0] px-4 py-3 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-sm">
                                            {String(idx + 1).padStart(2, '0')} · {item.title}
                                        </p>
                                        <p className="text-xs text-slate-500 capitalize">
                                            {item.item_type} · {item.is_required ? 'Wajib' : 'Opsional'}
                                        </p>
                                    </div>
                                </div>
                            ))}

                            <form onSubmit={submitPathItem} className="grid sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100">
                                <input
                                    type="text"
                                    required
                                    placeholder="Nama komponen..."
                                    value={pathItemForm.data.title}
                                    onChange={(e) => pathItemForm.setData('title', e.target.value)}
                                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                />
                                <select
                                    value={pathItemForm.data.item_type}
                                    onChange={(e) => pathItemForm.setData('item_type', e.target.value)}
                                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                >
                                    <option value="content">Materi</option>
                                    <option value="assignment">Tugas</option>
                                    <option value="quiz">Kuis</option>
                                    <option value="reflection">Refleksi</option>
                                    <option value="live_session">Live Session</option>
                                </select>
                                <select
                                    value={pathItemForm.data.content_id}
                                    onChange={(e) => pathItemForm.setData('content_id', e.target.value)}
                                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                >
                                    <option value="">-- Pilih Materi Reusable (opsional) --</option>
                                    {contents.map((c) => (
                                        <option key={c.id} value={c.id}>{c.title}</option>
                                    ))}
                                </select>
                                <button type="submit" className="rounded-xl bg-[#144D29] text-white text-sm font-medium px-4 py-2">
                                    + Tambah Komponen
                                </button>
                            </form>
                        </div>
                    )}
                </section>
            </div>
        </EduLayout>
    );
}
