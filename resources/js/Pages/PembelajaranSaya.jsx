import React, { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import EduLayout from '../Layouts/EduLayout';
import {
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Circle,
    Download,
    FileText,
    Play,
    PlayCircle,
} from 'lucide-react';

export default function PembelajaranSaya({ enrollments = [] }) {
    const [selectedEnrId, setSelectedEnrId] = useState(enrollments[0]?.id ?? null);
    const [selectedItemIdx, setSelectedItemIdx] = useState(0);
    const [activeTab, setActiveTab] = useState('materi');

    const activeEnrollment = useMemo(
        () => enrollments.find((e) => e.id === selectedEnrId) ?? enrollments[0] ?? null,
        [enrollments, selectedEnrId]
    );

    const items = activeEnrollment?.product?.learning_path?.items ?? [];
    const activeItem = items[selectedItemIdx] ?? items[0] ?? null;

    const isItemDone = (enrollment, itemId) =>
        (enrollment?.progress_items ?? []).some(
            (p) => p.learning_path_item_id === itemId && ['completed', 'passed'].includes(p.status)
        );

    const markCompleteAndNext = () => {
        if (!activeEnrollment || !activeItem) return;
        router.post(
            `/enrollment/${activeEnrollment.id}/item/${activeItem.id}/selesai`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    if (selectedItemIdx < items.length - 1) {
                        setSelectedItemIdx(selectedItemIdx + 1);
                    }
                },
            }
        );
    };

    return (
        <EduLayout>
            <Head title="Pembelajaran Saya" />
            <div className="space-y-5">
                {/* Enrollment Switcher Pills if user has multiple courses */}
                {enrollments.length > 1 && (
                    <div className="flex flex-wrap gap-2">
                        {enrollments.map((enr) => (
                            <button
                                key={enr.id}
                                onClick={() => {
                                    setSelectedEnrId(enr.id);
                                    setSelectedItemIdx(0);
                                }}
                                className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                                    activeEnrollment?.id === enr.id
                                        ? 'bg-[#144D29] text-white'
                                        : 'bg-white border border-slate-200 text-slate-700'
                                }`}
                            >
                                {enr.product?.title} ({enr.progress_percent}%)
                            </button>
                        ))}
                    </div>
                )}

                {!activeEnrollment ? (
                    <div className="rounded-2xl bg-white p-10 border border-slate-200/80 text-center space-y-3">
                        <h1 className="text-lg font-bold text-slate-900">Belum ada kelas aktif</h1>
                        <p className="text-sm text-slate-500">
                            Pilih short course, self learning, atau kelas wajib dari halaman Jelajahi.
                        </p>
                        <Link
                            href="/jelajahi"
                            className="inline-block px-5 py-2.5 rounded-xl bg-[#144D29] text-white text-sm font-semibold"
                        >
                            Jelajahi Pembelajaran
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Top Course Header with Progress Bar (Matching Mockup #3) */}
                        <section className="rounded-2xl bg-white border border-slate-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2 text-xs">
                                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#144D29] font-semibold uppercase">
                                        {activeEnrollment.product?.access_mode === 'mandatory'
                                            ? 'Kelas Wajib'
                                            : activeEnrollment.product?.learning_type?.replace('_', ' ')}
                                    </span>
                                    <span className="text-slate-500">{items.length} materi &amp; evaluasi</span>
                                </div>
                                <h1 className="text-xl font-bold text-slate-900 mt-1">
                                    {activeEnrollment.product?.title}
                                </h1>
                            </div>

                            <div className="sm:w-64 space-y-1.5">
                                <div className="flex items-center justify-between text-xs font-semibold">
                                    <span className="text-slate-500">Progres Belajar</span>
                                    <span className="text-[#144D29]">{activeEnrollment.progress_percent}%</span>
                                </div>
                                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                                    <div
                                        className="h-full bg-[#144D29] rounded-full transition-all"
                                        style={{ width: `${activeEnrollment.progress_percent}%` }}
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Split-Screen Learning Space */}
                        <div className="grid lg:grid-cols-12 gap-5 items-start">
                            {/* Left Main Content Player */}
                            <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-2xs">
                                {/* Video / Hero Visual */}
                                <div className="relative h-60 sm:h-72 bg-slate-900 flex items-center justify-center overflow-hidden">
                                    <img
                                        src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=75"
                                        alt={activeItem?.title}
                                        className="w-full h-full object-cover opacity-70"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                                    <button
                                        type="button"
                                        className="absolute h-16 w-16 rounded-full bg-white/95 text-[#144D29] flex items-center justify-center shadow-lg hover:scale-105 transition"
                                    >
                                        <Play className="w-7 h-7 fill-current ml-1" />
                                    </button>
                                    <div className="absolute bottom-4 left-5 right-5 text-white">
                                        <p className="text-xs text-emerald-200 font-semibold uppercase">
                                            Modul {selectedItemIdx + 1} · {activeItem?.item_type}
                                        </p>
                                        <h2 className="text-lg sm:text-xl font-bold mt-0.5">{activeItem?.title}</h2>
                                    </div>
                                </div>

                                {/* Tabs: Materi | Tugas | Diskusi | Catatan */}
                                <div className="px-6 pt-4 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
                                    {[
                                        { key: 'materi', label: 'Materi' },
                                        { key: 'tugas', label: 'Tugas' },
                                        { key: 'diskusi', label: 'Diskusi' },
                                        { key: 'catatan', label: 'Catatan Saya' },
                                    ].map((t) => (
                                        <button
                                            key={t.key}
                                            onClick={() => setActiveTab(t.key)}
                                            className={`px-4 py-2 rounded-t-xl text-xs font-semibold border-b-2 transition ${
                                                activeTab === t.key
                                                    ? 'border-[#144D29] text-[#144D29] bg-emerald-50/50'
                                                    : 'border-transparent text-slate-500 hover:text-slate-900'
                                            }`}
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                </div>

                                {/* Tab Body */}
                                <div className="p-6 space-y-4">
                                    {activeTab === 'materi' && (
                                        <div className="space-y-3">
                                            {(activeItem?.content?.blocks ?? []).length > 0 ? (
                                                activeItem.content.blocks.map((block) => (
                                                    <div key={block.id} className="rounded-xl bg-[#F4F6F3] p-4 flex items-start gap-3">
                                                        {block.block_type === 'video' ? (
                                                            <PlayCircle className="w-5 h-5 text-[#144D29] shrink-0 mt-0.5" />
                                                        ) : (
                                                            <FileText className="w-5 h-5 text-[#144D29] shrink-0 mt-0.5" />
                                                        )}
                                                        <div className="space-y-1 text-sm text-slate-700">
                                                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#144D29]">
                                                                {block.block_type}
                                                            </span>
                                                            <p>
                                                                {block.payload?.text || block.payload?.title || block.payload?.label || block.payload?.prompt}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-sm text-slate-600 leading-relaxed">
                                                    Pada modul <strong>{activeItem?.title}</strong>, kamu akan mempelajari konsep inti,
                                                    praktik lapangan, dan refleksi aksi nyata di ekosistem YOTA.
                                                </p>
                                            )}

                                            {/* Materi Pendukung Card */}
                                            <div className="rounded-xl border border-slate-200/80 p-3.5 flex items-center justify-between gap-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-9 w-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-xs">
                                                        PDF
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-semibold text-slate-900">
                                                            Panduan &amp; Ringkasan {activeItem?.title}.pdf
                                                        </p>
                                                        <p className="text-[11px] text-slate-500">Materi pendukung · Siap dibaca offline</p>
                                                    </div>
                                                </div>
                                                <Download className="w-4 h-4 text-slate-400" />
                                            </div>
                                        </div>
                                    )}

                                    {activeTab !== 'materi' && (
                                        <p className="text-sm text-slate-500 py-4">
                                            Ruang <strong>{activeTab}</strong> untuk modul <em>{activeItem?.title}</em> siap digunakan bersama fasilitator kelas.
                                        </p>
                                    )}

                                    {/* Footer Navigation */}
                                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                                        <button
                                            type="button"
                                            disabled={selectedItemIdx === 0}
                                            onClick={() => setSelectedItemIdx((i) => Math.max(0, i - 1))}
                                            className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40"
                                        >
                                            <ChevronLeft className="w-4 h-4" /> Sebelumnya
                                        </button>

                                        <button
                                            type="button"
                                            onClick={markCompleteAndNext}
                                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#144D29] text-white text-xs font-semibold hover:bg-[#0D381E] transition"
                                        >
                                            {isItemDone(activeEnrollment, activeItem?.id)
                                                ? 'Materi Berikutnya'
                                                : 'Tandai Selesai & Lanjut'}
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Right Sidebar: Daftar Modul Checklist */}
                            <aside className="lg:col-span-4 rounded-2xl bg-white border border-slate-200/80 p-5 space-y-3 shadow-2xs">
                                <div className="flex items-center justify-between">
                                    <h3 className="font-bold text-sm text-slate-900">Daftar Modul</h3>
                                    <span className="text-xs text-slate-500">{items.length} Modul</span>
                                </div>

                                <div className="space-y-2">
                                    {items.map((item, idx) => {
                                        const done = isItemDone(activeEnrollment, item.id);
                                        const isCurrent = idx === selectedItemIdx;
                                        return (
                                            <button
                                                key={item.id}
                                                onClick={() => setSelectedItemIdx(idx)}
                                                className={`w-full text-left p-3 rounded-xl border transition flex items-start gap-3 ${
                                                    isCurrent
                                                        ? 'bg-emerald-50 border-[#144D29]/40 text-[#0D381E]'
                                                        : 'bg-white border-slate-200/70 hover:bg-[#F4F6F3] text-slate-800'
                                                }`}
                                            >
                                                {done ? (
                                                    <CheckCircle2 className="w-5 h-5 text-[#144D29] shrink-0 mt-0.5" />
                                                ) : (
                                                    <Circle className={`w-5 h-5 shrink-0 mt-0.5 ${isCurrent ? 'text-[#144D29]' : 'text-slate-300'}`} />
                                                )}
                                                <div className="min-w-0">
                                                    <p className="text-xs font-bold leading-snug">
                                                        {idx + 1}. {item.title}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500 capitalize mt-0.5">
                                                        {item.item_type} · {item.is_required ? 'Wajib' : 'Opsional'}
                                                    </p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </aside>
                        </div>
                    </>
                )}
            </div>
        </EduLayout>
    );
}
