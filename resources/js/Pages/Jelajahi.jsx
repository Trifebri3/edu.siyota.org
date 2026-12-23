import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import EduLayout from '../Layouts/EduLayout';
import { Award, Clock } from 'lucide-react';

const typeLabels = {
    all: 'Semua',
    short_course: 'Short Course',
    self_learning: 'Self Learning',
    course: 'Course',
    learning_class: 'Kelas',
};

export default function Jelajahi({ products = [] }) {
    const { props } = usePage();
    const user = props.auth?.user ?? null;
    const [typeFilter, setTypeFilter] = useState('all');

    const filtered = typeFilter === 'all'
        ? products
        : products.filter((p) => p.learning_type === typeFilter);

    return (
        <EduLayout>
            <Head title="Jelajahi" />
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold">Jelajahi Pembelajaran</h1>
                    <p className="text-sm text-slate-600 mt-1">
                        Temukan Short Course, Self Learning, Course, dan Kelas berfasilitator dalam satu ruang belajar.
                    </p>
                </div>

                <div className="inline-flex flex-wrap rounded-xl bg-white p-1 border border-slate-200 gap-1">
                    {Object.entries(typeLabels).map(([key, label]) => (
                        <button
                            key={key}
                            onClick={() => setTypeFilter(key)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                typeFilter === key ? 'bg-[#144D29] text-white' : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                    {filtered.map((product) => (
                        <article key={product.id} className="rounded-2xl bg-white p-5 border border-slate-200/70 flex flex-col justify-between gap-4">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#F2F5F0] text-[#144D29] font-semibold">
                                        {typeLabels[product.learning_type] ?? product.learning_type}
                                    </span>
                                    <span className="font-semibold text-slate-700">
                                        {product.access_mode === 'mandatory'
                                            ? 'Wajib Volunteer'
                                            : product.price_idr > 0
                                                ? `Rp${Number(product.price_idr).toLocaleString('id-ID')}`
                                                : 'Gratis'}
                                    </span>
                                </div>
                                <h2 className="font-semibold text-lg">{product.title}</h2>
                                <p className="text-sm text-slate-600">{product.description}</p>
                                <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                                    <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {product.duration_minutes} menit</span>
                                    <span className="capitalize">{product.level}</span>
                                    {product.has_certificate && (
                                        <span className="inline-flex items-center gap-1 text-[#144D29] font-medium">
                                            <Award className="w-3.5 h-3.5" /> Sertifikat
                                        </span>
                                    )}
                                </div>
                            </div>

                            {user ? (
                                product.is_enrolled ? (
                                    <Link
                                        href="/pembelajaran-saya"
                                        className="w-full text-center py-2.5 rounded-xl bg-[#F2F5F0] text-[#144D29] text-sm font-semibold"
                                    >
                                        Lanjutkan di Pembelajaran Saya
                                    </Link>
                                ) : (
                                    <button
                                        onClick={() => router.post(`/pembelajaran/${product.id}/daftar`)}
                                        className="w-full py-2.5 rounded-xl bg-[#144D29] text-white text-sm font-medium hover:bg-emerald-900 transition"
                                    >
                                        Mulai / Daftar
                                    </button>
                                )
                            ) : (
                                <p className="text-xs text-slate-500">Masuk dengan YOTA ID untuk mulai belajar.</p>
                            )}
                        </article>
                    ))}
                </div>
            </div>
        </EduLayout>
    );
}
