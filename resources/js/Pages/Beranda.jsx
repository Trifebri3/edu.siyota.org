import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import EduLayout from '../Layouts/EduLayout';
import {
    ArrowRight,
    CalendarDays,
    ChevronRight,
    ClipboardCheck,
    Clock,
    Play,
    ShieldCheck,
} from 'lucide-react';

const coverImages = [
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=75',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=75',
    'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=75',
    'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=75',
];

const badgeStyle = (type) => ({
    short_course: { label: 'Short Course', cls: 'bg-sky-100 text-sky-900' },
    course: { label: 'Course', cls: 'bg-amber-100 text-amber-900' },
    self_learning: { label: 'Self Learning', cls: 'bg-emerald-100 text-emerald-900' },
    learning_class: { label: 'Learning Class', cls: 'bg-indigo-100 text-indigo-900' },
}[type] ?? { label: type, cls: 'bg-slate-100 text-slate-800' });

export default function Beranda({ continueLearning, mandatoryEnrollments = [], recommendations = [] }) {
    const { props } = usePage();
    const user = props.auth?.user ?? null;
    const demoAuthEnabled = Boolean(props.demoAuthEnabled);
    const firstName = user?.full_name?.split(' ')[0] ?? 'Kawan YOTA';
    const mandatory = mandatoryEnrollments[0] ?? null;

    return (
        <EduLayout>
            <Head title="Beranda" />
            <div className="space-y-6">
                {/* Nature Illustration Greeting Banner */}
                <section className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#EBF4EC] via-[#F2F7F2] to-[#DCECE0] border border-emerald-900/10 p-6 sm:p-7">
                    <div className="relative z-10 max-w-lg">
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                            Selamat datang, {firstName}! 👋
                        </h1>
                        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                            Mari lanjutkan proses belajar hari ini. Satu langkah kecil, dampak yang lebih besar.
                        </p>

                        {!user && (
                            <div className="flex flex-wrap gap-2.5 mt-4">
                                <a
                                    href="/auth/login"
                                    className="px-5 py-2.5 rounded-xl bg-[#144D29] text-white text-sm font-semibold hover:bg-[#0D381E] transition shadow-sm"
                                >
                                    Masuk / Daftar dengan Google
                                </a>
                                {demoAuthEnabled && (
                                    <button
                                        onClick={() => router.post('/auth/demo-login')}
                                        className="px-4 py-2.5 rounded-xl bg-white border border-emerald-900/15 text-[#144D29] text-sm font-semibold hover:bg-emerald-50 transition"
                                    >
                                        Coba Akun Demo
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Subtle Mountain Nature Backdrop on Right */}
                    <svg
                        viewBox="0 0 420 180"
                        className="hidden sm:block pointer-events-none absolute right-0 bottom-0 h-full w-80 text-[#1D6B3B]/20"
                        fill="currentColor"
                        preserveAspectRatio="none"
                    >
                        <path d="M0 180 L110 85 L195 140 L310 40 L420 120 L420 180 Z" />
                        <path d="M80 180 L210 95 L320 155 L420 95 L420 180 Z" opacity="0.55" />
                    </svg>
                </section>

                {/* 2-Column Hero Cards: Lanjutkan Belajar + Kelas Wajib */}
                <section className="grid lg:grid-cols-12 gap-4">
                    {/* Lanjutkan Belajar Card (Deep Green Gradient) */}
                    <div className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-[#1C6B3B] via-[#15542E] to-[#0E3B20] text-white p-5 shadow-sm flex items-center gap-4">
                        <img
                            src={coverImages[2]}
                            alt="Lanjutkan Belajar"
                            className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shrink-0 border-2 border-white/20"
                        />
                        <div className="flex-1 min-w-0 space-y-2">
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold text-emerald-100">
                                Lanjutkan Belajar
                            </span>
                            <h2 className="text-lg sm:text-xl font-bold leading-snug truncate">
                                {continueLearning?.product?.title ?? 'Dasar-Dasar Green Leadership'}
                            </h2>
                            <p className="text-xs text-emerald-100/90">
                                {continueLearning ? `${continueLearning.progress_percent}% selesai` : 'Siap dimulai · 6 modul'}
                            </p>
                            <div className="w-full h-2 rounded-full bg-white/20 overflow-hidden">
                                <div
                                    className="h-full bg-emerald-300 rounded-full transition-all"
                                    style={{ width: `${continueLearning?.progress_percent ?? 65}%` }}
                                />
                            </div>
                        </div>
                        <Link
                            href="/pembelajaran-saya"
                            aria-label="Lanjutkan belajar"
                            className="h-11 w-11 rounded-full bg-white text-[#144D29] flex items-center justify-center shrink-0 hover:scale-105 transition shadow"
                        >
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                        </Link>
                    </div>

                    {/* Kelas Wajib Card */}
                    <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between gap-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                                <ShieldCheck className="w-4 h-4 text-[#144D29]" />
                                <span>Kelas Wajib</span>
                            </div>
                            <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[11px] font-bold">
                                Wajib
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="h-11 w-11 rounded-xl bg-emerald-50 text-[#144D29] flex items-center justify-center shrink-0 font-bold">
                                Y
                            </div>
                            <div className="min-w-0">
                                <h3 className="font-bold text-slate-900 truncate">
                                    {mandatory?.product?.title ?? 'Orientasi Volunteer YOTA'}
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    3 materi · 1 evaluasi · Progres {mandatory?.progress_percent ?? 33}%
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <Link
                                href="/pembelajaran-saya"
                                className="px-5 py-2 rounded-xl bg-[#144D29] text-white text-xs font-semibold hover:bg-[#0D381E] transition"
                            >
                                Lanjutkan
                            </Link>
                        </div>
                    </div>
                </section>

                {/* 2-Column Quick Info: Tugas Mendatang + Jadwal Berikutnya */}
                <section className="grid sm:grid-cols-2 gap-4">
                    <Link
                        href="/pembelajaran-saya"
                        className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center justify-between gap-3 hover:border-[#144D29]/40 transition"
                    >
                        <div className="flex items-center gap-3.5 min-w-0">
                            <div className="h-11 w-11 rounded-xl bg-emerald-50 text-[#144D29] flex items-center justify-center shrink-0">
                                <ClipboardCheck className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold text-slate-500">Tugas Mendatang</p>
                                <p className="font-bold text-sm text-slate-900 truncate">Refleksi Pembelajaran</p>
                                <p className="text-xs text-slate-500">Tenggat: 28 Des 2026</p>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                    </Link>

                    <Link
                        href="/agenda"
                        className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center justify-between gap-3 hover:border-[#144D29]/40 transition"
                    >
                        <div className="flex items-center gap-3.5 min-w-0">
                            <div className="h-11 w-11 rounded-xl bg-emerald-50 text-[#144D29] flex items-center justify-center shrink-0">
                                <CalendarDays className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold text-slate-500">Jadwal Berikutnya</p>
                                <p className="font-bold text-sm text-slate-900 truncate">Sesi Kelas Volunteer #2</p>
                                <p className="text-xs text-slate-500">Jum, 29 Des · 19.00–20.30 WIB</p>
                            </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-[11px] font-bold shrink-0">
                            ● Live
                        </span>
                    </Link>
                </section>

                {/* Rekomendasi untuk Kamu (4 Photo Cards) */}
                <section className="space-y-3.5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-slate-900">Rekomendasi untuk Kamu</h2>
                        <Link
                            href="/jelajahi"
                            className="inline-flex items-center gap-1 text-sm font-semibold text-[#144D29] hover:underline"
                        >
                            Lihat semua <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {recommendations.map((item, idx) => {
                            const b = badgeStyle(item.learning_type);
                            return (
                                <Link
                                    key={item.id}
                                    href="/jelajahi"
                                    className="group rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-2xs hover:shadow-md transition flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="relative h-32 overflow-hidden bg-emerald-950/10">
                                            <img
                                                src={coverImages[idx % coverImages.length]}
                                                alt={item.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                            />
                                            <span className={`absolute bottom-2.5 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shadow-xs ${b.cls}`}>
                                                {b.label}
                                            </span>
                                        </div>
                                        <div className="p-4">
                                            <h3 className="font-bold text-sm text-slate-900 line-clamp-2 leading-snug">
                                                {item.title}
                                            </h3>
                                            <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
                                                <Clock className="w-3.5 h-3.5" />
                                                <span>{item.duration_minutes} menit · <span className="capitalize">{item.level}</span></span>
                                            </p>
                                        </div>
                                    </div>
                                    <div className="px-4 pb-4">
                                        <span className={`text-sm font-bold ${item.price_idr > 0 ? 'text-slate-900' : 'text-[#144D29]'}`}>
                                            {item.price_idr > 0 ? `Rp${Number(item.price_idr).toLocaleString('id-ID')}` : 'Gratis'}
                                        </span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>
            </div>
        </EduLayout>
    );
}
