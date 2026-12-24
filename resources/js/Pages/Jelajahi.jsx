import React, { useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import EduLayout from '../Layouts/EduLayout';
import { Award, Bookmark, Clock, LayoutGrid, List } from 'lucide-react';

const coverImages = [
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=75',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=75',
    'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=75',
    'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=75',
];

const typeTabs = [
    { key: 'all', label: 'Semua' },
    { key: 'short_course', label: 'Short Course' },
    { key: 'self_learning', label: 'Self Learning' },
    { key: 'course', label: 'Course' },
    { key: 'learning_class', label: 'Kelas' },
];

const badgeStyle = (type) => ({
    short_course: { label: 'Short Course', cls: 'bg-sky-100 text-sky-900' },
    course: { label: 'Course', cls: 'bg-amber-100 text-amber-900' },
    self_learning: { label: 'Self Learning', cls: 'bg-emerald-100 text-emerald-900' },
    learning_class: { label: 'Kelas', cls: 'bg-indigo-100 text-indigo-900' },
}[type] ?? { label: type, cls: 'bg-slate-100 text-slate-800' });

export default function Jelajahi({ products = [] }) {
    const { props } = usePage();
    const user = props.auth?.user ?? null;

    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [onlyFree, setOnlyFree] = useState(false);
    const [levelFilter, setLevelFilter] = useState('all');
    const [viewMode, setViewMode] = useState('grid');

    const filtered = useMemo(() => {
        return products.filter((p) => {
            if (typeFilter !== 'all' && p.learning_type !== typeFilter) return false;
            if (onlyFree && p.price_idr > 0) return false;
            if (levelFilter !== 'all' && p.level !== levelFilter) return false;
            if (search.trim() !== '') {
                const q = search.toLowerCase();
                if (!p.title.toLowerCase().includes(q) && !(p.description ?? '').toLowerCase().includes(q)) {
                    return false;
                }
            }
            return true;
        });
    }, [products, typeFilter, onlyFree, levelFilter, search]);

    return (
        <EduLayout searchQuery={search} onSearchChange={setSearch}>
            <Head title="Jelajahi Pembelajaran" />
            <div className="space-y-5">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Jelajahi Pembelajaran</h1>
                    <p className="text-sm text-slate-600 mt-1">
                        Temukan short course, course, kelas, dan materi sesuai minatmu.
                    </p>
                </div>

                {/* Primary Pill Tabs */}
                <div className="flex flex-wrap items-center gap-2">
                    {typeTabs.map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setTypeFilter(tab.key)}
                            className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                                typeFilter === tab.key
                                    ? 'bg-[#144D29] text-white shadow-xs'
                                    : 'bg-white border border-slate-200 text-slate-700 hover:border-[#144D29]/40'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Secondary Filters + Hanya Gratis Toggle + View Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <select
                            value={levelFilter}
                            onChange={(e) => setLevelFilter(e.target.value)}
                            className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700"
                        >
                            <option value="all">Tingkat: Semua</option>
                            <option value="beginner">Tingkat: Pemula</option>
                            <option value="intermediate">Tingkat: Menengah</option>
                            <option value="advanced">Tingkat: Lanjut</option>
                        </select>

                        <label className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={onlyFree}
                                onChange={(e) => setOnlyFree(e.target.checked)}
                                className="rounded text-[#144D29] focus:ring-[#144D29]"
                            />
                            Hanya Gratis
                        </label>
                    </div>

                    <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-[#144D29] text-white' : 'text-slate-500'}`}
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-1.5 rounded-lg ${viewMode === 'list' ? 'bg-[#144D29] text-white' : 'text-slate-500'}`}
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Course Cards */}
                <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-5' : 'space-y-4'}>
                    {filtered.map((product, idx) => {
                        const b = badgeStyle(product.learning_type);
                        return (
                            <article
                                key={product.id}
                                className={`rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-2xs hover:shadow-md transition flex ${
                                    viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col justify-between'
                                }`}
                            >
                                <div className={viewMode === 'list' ? 'sm:w-56 shrink-0 relative h-44 sm:h-auto' : 'relative h-40'}>
                                    <img
                                        src={coverImages[idx % coverImages.length]}
                                        alt={product.title}
                                        className="w-full h-full object-cover"
                                    />
                                    <span className={`absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${b.cls}`}>
                                        {b.label}
                                    </span>
                                    <button
                                        type="button"
                                        aria-label="Simpan"
                                        className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/90 text-slate-700 flex items-center justify-center hover:text-[#144D29]"
                                    >
                                        <Bookmark className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                                    <div className="space-y-1.5">
                                        <h2 className="font-bold text-base text-slate-900 leading-snug">{product.title}</h2>
                                        <p className="text-xs text-slate-600 line-clamp-2">{product.description}</p>
                                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                                            <span className="inline-flex items-center gap-1">
                                                <Clock className="w-3.5 h-3.5" /> {product.duration_minutes} menit
                                            </span>
                                            <span className="capitalize">{product.level}</span>
                                            {product.has_certificate && (
                                                <span className="inline-flex items-center gap-1 text-[#144D29] font-medium">
                                                    <Award className="w-3.5 h-3.5" /> Sertifikat
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                                        <span className={`text-base font-bold ${product.price_idr > 0 ? 'text-slate-900' : 'text-[#144D29]'}`}>
                                            {product.price_idr > 0 ? `Rp${Number(product.price_idr).toLocaleString('id-ID')}` : 'Gratis'}
                                        </span>

                                        {user ? (
                                            product.is_enrolled ? (
                                                <Link
                                                    href="/pembelajaran-saya"
                                                    className="px-4 py-2 rounded-xl bg-emerald-50 text-[#144D29] text-xs font-semibold"
                                                >
                                                    Lanjutkan →
                                                </Link>
                                            ) : (
                                                <button
                                                    onClick={() => router.post(`/pembelajaran/${product.id}/daftar`)}
                                                    className="px-4 py-2 rounded-xl bg-[#144D29] text-white text-xs font-semibold hover:bg-[#0D381E] transition"
                                                >
                                                    Mulai / Daftar
                                                </button>
                                            )
                                        ) : (
                                            <a
                                                href="/auth/login"
                                                className="px-4 py-2 rounded-xl bg-[#144D29] text-white text-xs font-semibold"
                                            >
                                                Masuk Google
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </EduLayout>
    );
}
