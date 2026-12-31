import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import EduWorkspaceLayout from '@/Layouts/EduWorkspaceLayout';
import { ButtonPrimary, ChipStatus } from '@/Components/EduUI';
import { ArrowRight, Lock, Sparkles } from 'lucide-react';

export default function Beranda({
    xpTotal = 0,
    streakDays = 0,
    weeklyProgress = 0,
    chapters = [],
    recommendations = [],
}) {
    const { props } = usePage();
    const user = props.auth?.user || null;

    const defaultChapters = [
        { code: 'CHAPTER 01', title: 'Awakening', status: 'Selesai', tone: 'bg-[#e2f4e9]', textTone: 'text-[#117b63]', locked: false },
        { code: 'CHAPTER 02', title: 'Risk Explorer', status: 'Selesai', tone: 'bg-[#e2f4e9]', textTone: 'text-[#117b63]', locked: false },
        { code: 'CHAPTER 03', title: 'Ready for Tomorrow', status: 'Lanjutkan', tone: 'bg-[#e4f0ff]', textTone: 'text-[#1d5bbf]', locked: false },
        { code: 'CHAPTER 04', title: 'Little Guardian', status: 'Terkunci', tone: 'bg-[#f4f7f4]', textTone: 'text-[#647972]', locked: true },
    ];

    const displayChapters = chapters.length > 0 ? chapters : defaultChapters;

    const worlds = [
        { title: 'Resilience World', desc: 'Risiko · kesiapsiagaan', href: '/disaster-resilience', bg: 'bg-[#e2f4e9]', linkTone: 'text-[#117b63]' },
        { title: 'Eco World', desc: 'Konservasi · iklim', href: '/jelajahi?pillar=Environment', bg: 'bg-[#e4f0ff]', linkTone: 'text-[#1d5bbf]' },
        { title: 'Innovation World', desc: 'STEM · teknologi', href: '/jelajahi?pillar=Technology', bg: 'bg-[#efe8ff]', linkTone: 'text-[#6b3fa0]' },
    ];

    return (
        <EduWorkspaceLayout workspace="learner" breadcrumb="Halo, Sobat YOTA!">
            <Head title="Beranda · YOTA EDU 2.0" />

            {/* Top Heading + Explore CTA */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#142d29]">
                        Halo, {user ? user.full_name.split(' ')[0] : 'Sobat YOTA'}!
                    </h1>
                    <p className="text-[14px] font-medium text-[#647972]">Your next adventure starts here.</p>
                </div>
                <ButtonPrimary href="/jelajahi">Explore worlds</ButtonPrimary>
            </div>

            {/* Hero Banner + Learning Pulse (Figma 3:2) */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div className="relative overflow-hidden rounded-[20px] bg-[#123f37] text-white grid grid-cols-1 sm:grid-cols-[1.05fr_0.95fr] min-h-[236px]">
                    <div className="flex flex-col justify-between p-6 sm:p-7 z-10">
                        <div className="space-y-3">
                            <ChipStatus variant="lime">YOUR NEXT MISSION</ChipStatus>
                            <h2 className="text-[24px] sm:text-[28px] font-extrabold leading-tight">
                                The world is your classroom.
                            </h2>
                            <p className="text-[13px] leading-relaxed text-[#e2f4e9]">
                                Selesaikan misi dasar dan buka perjalanan ketangguhanmu.
                            </p>
                        </div>
                        <div className="mt-5">
                            <Link
                                href="/pembelajaran-saya"
                                className="inline-flex h-[42px] items-center justify-center rounded-[12px] bg-white px-5 text-[13px] font-bold text-[#123f37] transition hover:bg-[#e2f4e9]"
                            >
                                Lanjutkan belajar
                            </Link>
                        </div>
                    </div>
                    <div className="relative min-h-[160px] sm:min-h-full">
                        <img
                            src="/images/edu/resilience-landscape.png"
                            alt="Resilience Expedition"
                            className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-[#123f37] via-transparent to-transparent hidden sm:block" />
                    </div>
                </div>

                {/* Learning Pulse Card */}
                <div className="flex flex-col justify-between rounded-[20px] border border-[#dce6df] bg-white p-5">
                    <div>
                        <p className="text-[13px] font-bold text-[#142d29]">Learning Pulse</p>
                        <div className="mt-3 grid grid-cols-2 gap-3">
                            <div>
                                <p className="text-[24px] font-extrabold leading-none text-[#142d29]">
                                    {new Intl.NumberFormat('id-ID').format(xpTotal)} XP
                                </p>
                                <p className="mt-1 text-[11px] font-medium text-[#647972]">
                                    Level {String(Math.max(1, Math.floor(xpTotal / 250) + 1)).padStart(2, '0')} · Explorer
                                </p>
                            </div>
                            <div>
                                <p className="text-[24px] font-extrabold leading-none text-[#142d29]">{streakDays} hari</p>
                                <p className="mt-1 text-[11px] font-medium text-[#647972]">Learning streak</p>
                            </div>
                        </div>

                        <div className="mt-4 space-y-1.5">
                            <div className="flex items-center justify-between text-[12px]">
                                <span className="font-medium text-[#647972]">Progress minggu ini</span>
                                <span className="font-bold text-[#117b63]">{weeklyProgress}%</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-[#e2f4e9]">
                                <div className="h-full rounded-full bg-[#117b63] transition-all" style={{ width: `${Math.min(100, Math.max(8, weeklyProgress))}%` }} />
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#dce6df] pt-3.5">
                        <span className="text-[13px] font-bold text-[#117b63]">Skill Passport</span>
                        <Link
                            href="/profil"
                            className="inline-flex h-[34px] items-center rounded-[10px] border border-[#dce6df] px-3.5 text-[12px] font-bold text-[#142d29] hover:border-[#117b63]"
                        >
                            Lihat profil
                        </Link>
                    </div>
                </div>
            </section>

            {/* Perjalanan Belajarmu */}
            <section className="space-y-3">
                <div>
                    <h2 className="text-[18px] font-extrabold text-[#142d29]">Perjalanan belajarmu</h2>
                    <p className="text-[12px] text-[#647972]">Disaster Resilience Foundation · kelas wajib untuk anggota</p>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    {displayChapters.map((ch, idx) => (
                        <Link
                            key={idx}
                            href={ch.locked ? '/jelajahi' : '/pembelajaran-saya'}
                            className={`flex flex-col justify-between rounded-[16px] border border-[#dce6df] p-4 transition hover:border-[#117b63] ${ch.tone || 'bg-white'}`}
                        >
                            <div>
                                <span className="inline-flex rounded-[8px] bg-white/90 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-[#142d29]">
                                    {ch.code}
                                </span>
                                <h3 className="mt-3 text-[16px] font-extrabold text-[#142d29]">{ch.title}</h3>
                            </div>
                            <div className={`mt-4 flex items-center gap-1.5 text-[12px] font-bold ${ch.textTone || 'text-[#117b63]'}`}>
                                {ch.locked && <Lock className="h-3.5 w-3.5" />}
                                <span>{ch.status}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Temukan Dunia Belajar */}
            <section className="space-y-3">
                <h2 className="text-[18px] font-extrabold text-[#142d29]">Temukan dunia belajar</h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {worlds.map((w) => (
                        <Link
                            key={w.title}
                            href={w.href}
                            className={`group flex flex-col justify-between rounded-[18px] border border-[#dce6df] p-5 transition hover:border-[#117b63] ${w.bg}`}
                        >
                            <div>
                                <h3 className="text-[18px] font-extrabold text-[#142d29]">{w.title}</h3>
                                <p className="mt-1 text-[13px] font-medium text-[#647972]">{w.desc}</p>
                            </div>
                            <div className={`mt-4 inline-flex items-center gap-1 text-[13px] font-bold ${w.linkTone}`}>
                                <span>Jelajahi</span>
                                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Rekomendasi Kelas Tersedia */}
            {recommendations.length > 0 && (
                <section className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-[18px] font-extrabold text-[#142d29]">Rekomendasi Kelas Pilihan</h2>
                        <Link href="/jelajahi" className="text-[13px] font-bold text-[#117b63] hover:underline">Lihat semua</Link>
                    </div>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                        {recommendations.map((rec) => (
                            <Link
                                key={rec.id}
                                href="/jelajahi"
                                className="flex flex-col justify-between rounded-[16px] border border-[#dce6df] bg-white p-4 transition hover:border-[#117b63]"
                            >
                                <div>
                                    <span className="inline-flex items-center gap-1 rounded-[8px] bg-[#e2f4e9] px-2 py-0.5 text-[10px] font-bold text-[#117b63]">
                                        <Sparkles className="h-3 w-3" /> {rec.pillar || 'Umum'}
                                    </span>
                                    <h3 className="mt-2.5 text-[14px] font-bold text-[#142d29]">{rec.title}</h3>
                                </div>
                                <p className="mt-3 text-[11px] font-semibold text-[#647972]">{rec.duration_minutes || 60} menit</p>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </EduWorkspaceLayout>
    );
}
