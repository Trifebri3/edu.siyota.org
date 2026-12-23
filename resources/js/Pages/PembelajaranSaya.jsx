import React from 'react';
import { Head, router } from '@inertiajs/react';
import EduLayout from '../Layouts/EduLayout';
import { CheckCircle2, Circle, FileText, PlayCircle } from 'lucide-react';

export default function PembelajaranSaya({ enrollments = [] }) {
    const isItemDone = (enrollment, itemId) =>
        (enrollment.progress_items ?? []).some(
            (p) => p.learning_path_item_id === itemId && ['completed', 'passed'].includes(p.status)
        );

    return (
        <EduLayout>
            <Head title="Pembelajaran Saya" />
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold">Pembelajaran Saya</h1>
                    <p className="text-sm text-slate-600 mt-1">
                        Semua kelas wajib, course, dan materi mandiri dalam satu tempat.
                    </p>
                </div>

                {enrollments.length === 0 ? (
                    <div className="rounded-2xl bg-white p-8 border border-slate-200/70 text-center text-sm text-slate-500">
                        Kamu belum mengikuti pembelajaran apa pun. Mulai dari menu Jelajahi.
                    </div>
                ) : (
                    <div className="space-y-5">
                        {enrollments.map((enr) => (
                            <section key={enr.id} className="rounded-2xl bg-white p-6 border border-slate-200/70 space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <div>
                                        <span className="text-xs font-semibold uppercase text-[#144D29]">
                                            {enr.product?.access_mode === 'mandatory' ? 'Kelas Wajib' : enr.product?.learning_type}
                                        </span>
                                        <h2 className="text-lg font-bold">{enr.product?.title}</h2>
                                    </div>
                                    <span className="px-3 py-1 rounded-full bg-[#F2F5F0] text-[#144D29] text-xs font-semibold self-start">
                                        {enr.progress_percent}% · {enr.status === 'passed' ? 'Lulus' : 'Berlangsung'}
                                    </span>
                                </div>

                                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                    <div className="h-full bg-[#144D29] transition-all" style={{ width: `${enr.progress_percent}%` }} />
                                </div>

                                <div className="space-y-2.5 pt-2">
                                    {(enr.product?.learning_path?.items ?? []).map((item, idx) => {
                                        const done = isItemDone(enr, item.id);
                                        return (
                                            <div key={item.id} className="rounded-xl border border-slate-200/80 p-4 space-y-2">
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="flex items-center gap-2.5">
                                                        {done ? (
                                                            <CheckCircle2 className="w-5 h-5 text-[#144D29] shrink-0" />
                                                        ) : (
                                                            <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                                                        )}
                                                        <div>
                                                            <p className="text-sm font-semibold">
                                                                {String(idx + 1).padStart(2, '0')} · {item.title}
                                                            </p>
                                                            <p className="text-xs text-slate-500 capitalize">
                                                                {item.item_type} {item.is_required ? '· Wajib' : '· Opsional'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {!done && (
                                                        <button
                                                            onClick={() => router.post(`/enrollment/${enr.id}/item/${item.id}/selesai`, {}, { preserveScroll: true })}
                                                            className="px-3 py-1.5 rounded-lg bg-[#144D29] text-white text-xs font-semibold hover:bg-emerald-900 shrink-0"
                                                        >
                                                            Tandai Selesai
                                                        </button>
                                                    )}
                                                </div>

                                                {/* Modular Content Blocks Preview */}
                                                {item.content?.blocks?.length > 0 && (
                                                    <div className="pl-7 space-y-1.5 text-xs text-slate-600">
                                                        {item.content.blocks.map((block) => (
                                                            <div key={block.id} className="rounded-lg bg-[#F2F5F0] px-3 py-2 flex items-start gap-2">
                                                                {block.block_type === 'video' ? (
                                                                    <PlayCircle className="w-4 h-4 text-[#144D29] shrink-0 mt-0.5" />
                                                                ) : (
                                                                    <FileText className="w-4 h-4 text-[#144D29] shrink-0 mt-0.5" />
                                                                )}
                                                                <span>
                                                                    <strong className="uppercase text-[10px] text-[#144D29] mr-1.5">{block.block_type}</strong>
                                                                    {block.payload?.text || block.payload?.title || block.payload?.label || block.payload?.prompt}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        ))}
                    </div>
                )}
            </div>
        </EduLayout>
    );
}
