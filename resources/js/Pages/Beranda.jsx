import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import EduLayout from '../Layouts/EduLayout';
import { ArrowRight, Award, BookOpen } from 'lucide-react';

export default function Beranda({ continueLearning, mandatoryEnrollments = [], recommendations = [] }) {
    const { props } = usePage();
    const user = props.auth?.user ?? null;
    const demoAuthEnabled = Boolean(props.demoAuthEnabled);

    return (
        <EduLayout>
            <Head title="Beranda" />
            <div className="space-y-6">
                <section className="rounded-2xl bg-white p-6 border border-slate-200/70">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#144D29]">YOTA EDU</p>
                    <h1 className="text-2xl font-bold mt-1">
                        {user ? `Selamat datang, ${user.full_name}!` : 'Ruang Belajar Digital YOTA'}
                    </h1>
                    <p className="text-sm text-slate-600 mt-1">
                        Mari lanjutkan proses belajar hari ini — Short Course, Self Learning, Course, dan Kelas dalam satu tempat.
                    </p>

                    {!user && (
                        <div className="flex flex-wrap gap-2 mt-4">
                            <a href="/auth/login" className="px-4 py-2.5 rounded-xl bg-[#144D29] text-white text-sm font-medium">
                                Masuk / Daftar dengan Google
                            </a>
                            {demoAuthEnabled && (
                                <button
                                    onClick={() => router.post('/auth/demo-login')}
                                    className="px-4 py-2.5 rounded-xl border border-[#144D29]/30 text-[#144D29] text-sm font-medium"
                                >
                                    Coba Akun Demo
                                </button>
                            )}
                        </div>
                    )}
                </section>

                {continueLearning && (
                    <section className="rounded-2xl bg-[#144D29] text-white p-6 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs uppercase tracking-wider text-emerald-200 font-semibold">Lanjutkan Belajar</span>
                            <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-semibold">
                                {continueLearning.progress_percent}% selesai
                            </span>
                        </div>
                        <h2 className="text-xl font-bold">{continueLearning.product?.title}</h2>
                        <div className="w-full h-2 rounded-full bg-white/20 overflow-hidden">
                            <div className="h-full bg-emerald-300" style={{ width: `${continueLearning.progress_percent}%` }} />
                        </div>
                        <Link
                            href="/pembelajaran-saya"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-[#144D29] text-sm font-semibold mt-1"
                        >
                            Lanjutkan Modul <ArrowRight className="w-4 h-4" />
                        </Link>
                    </section>
                )}

                {mandatoryEnrollments.length > 0 && (
                    <section className="space-y-3">
                        <h2 className="text-lg font-semibold">Kelas Wajib Volunteer</h2>
                        <div className="grid sm:grid-cols-2 gap-4">
                            {mandatoryEnrollments.map((enr) => (
                                <div key={enr.id} className="rounded-2xl bg-white p-5 border border-amber-200 flex items-center justify-between gap-4">
                                    <div>
                                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-semibold">Wajib</span>
                                        <h3 className="font-semibold mt-1.5">{enr.product?.title}</h3>
                                        <p className="text-xs text-slate-500 mt-0.5">Progres: {enr.progress_percent}%</p>
                                    </div>
                                    <Link href="/pembelajaran-saya" className="px-3.5 py-2 rounded-xl bg-[#144D29] text-white text-xs font-semibold">
                                        Buka
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                <section className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Rekomendasi Pembelajaran</h2>
                        <Link href="/jelajahi" className="text-sm font-medium text-[#144D29] hover:underline">Lihat semua</Link>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {recommendations.map((item) => (
                            <article key={item.id} className="rounded-2xl bg-white p-5 border border-slate-200/70 flex flex-col justify-between gap-3">
                                <div>
                                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#144D29] uppercase">
                                        <span>{item.learning_type.replace('_', ' ')}</span>
                                        <span>{item.price_idr > 0 ? `Rp${Number(item.price_idr).toLocaleString('id-ID')}` : 'Gratis'}</span>
                                    </div>
                                    <h3 className="font-semibold text-slate-900 mt-1.5">{item.title}</h3>
                                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">{item.description}</p>
                                </div>
                                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                                    <span className="inline-flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {item.duration_minutes} menit</span>
                                    {item.has_certificate && <span className="inline-flex items-center gap-1 text-[#144D29]"><Award className="w-3.5 h-3.5" /> Sertifikat</span>}
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            </div>
        </EduLayout>
    );
}
