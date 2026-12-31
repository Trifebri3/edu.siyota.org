import React, { useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import EduWorkspaceLayout from '@/Layouts/EduWorkspaceLayout';
import { ButtonSecondary, ChipStatus, ResilienceBadge } from '@/Components/EduUI';
import { Award, Camera } from 'lucide-react';

export default function Profil({ xpTotal = 0, passedClassesCount = 0, certificates = [] }) {
    const { props } = usePage();
    const user = props.auth?.user || null;
    const fileInputRef = useRef(null);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);

    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingAvatar(true);
        router.post(
            '/profil/avatar',
            { avatar: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    setUploadingAvatar(false);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                },
            }
        );
    };

    const initials = (user?.full_name || 'SY')
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    const level = Math.max(1, Math.floor(xpTotal / 250) + 1);

    const learnerDna = [
        { label: 'Confident', pct: Math.min(100, 50 + passedClassesCount * 10) },
        { label: 'Responsible', pct: Math.min(100, 48 + passedClassesCount * 12) },
        { label: 'Reflective', pct: Math.min(100, 42 + passedClassesCount * 10) },
        { label: 'Innovative', pct: Math.min(100, 55 + passedClassesCount * 8) },
        { label: 'Engaged', pct: Math.min(100, 46 + passedClassesCount * 12) },
        { label: 'Resilient', pct: Math.min(100, 35 + passedClassesCount * 15) },
    ];

    return (
        <EduWorkspaceLayout workspace="learner" breadcrumb="Your Skill Passport">
            <Head title="Skill Passport · YOTA EDU 2.0" />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#142d29]">Your Skill Passport</h1>
                    <p className="text-[14px] font-medium text-[#647972]">Kompetensi, karya, pengalaman, dan kontribusi nyata.</p>
                </div>
                <ButtonSecondary href="/">Back to home</ButtonSecondary>
            </div>

            {/* Hero Profile Card + Learning Record (Figma 3:424) */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_420px]">
                <div className="flex flex-col justify-between rounded-[20px] bg-[#123f37] p-6 text-white">
                    <div className="flex items-center gap-4">
                        <div className="relative h-16 w-16 shrink-0">
                            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#d8f68b] text-[20px] font-extrabold text-[#123f37]">
                                {user?.avatar_url ? (
                                    <img src={user.avatar_url} alt={user.full_name} className="h-full w-full object-cover" />
                                ) : (
                                    initials
                                )}
                            </div>
                            {user && (
                                <>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={handleAvatarChange}
                                        className="hidden"
                                    />
                                    <button
                                        type="button"
                                        disabled={uploadingAvatar}
                                        onClick={() => fileInputRef.current?.click()}
                                        title="Unggah / Ganti Foto Profil"
                                        className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-[#dce6df] bg-white text-[#123f37] shadow-sm hover:bg-[#f4f7f4] disabled:opacity-60"
                                    >
                                        <Camera className="h-3.5 w-3.5" />
                                    </button>
                                </>
                            )}
                        </div>
                        <div className="min-w-0">
                            <h2 className="truncate text-[22px] font-extrabold">{user?.full_name || 'Sobat YOTA'}</h2>
                            <p className="text-[12px] text-[#e2f4e9]">
                                {user?.yota_id || 'YOTA ID'} · Learner / Level {String(level).padStart(2, '0')}
                            </p>
                        </div>
                    </div>
                    <div className="mt-6 space-y-1.5">
                        <p className="text-[13px] font-extrabold text-[#d8f68b]">Learn · Explore · Grow · Impact</p>
                        <p className="text-[12px] text-[#e2f4e9]/90">
                            Portofolio belajar terhubung ke YOTA HUB sesuai izin pengguna.
                        </p>
                    </div>
                </div>

                <div className="rounded-[20px] border border-[#dce6df] bg-white p-5 space-y-3">
                    <p className="text-[14px] font-extrabold text-[#142d29]">Learning record</p>
                    <div className="grid grid-cols-3 gap-3">
                        <div className="rounded-[14px] border border-[#dce6df] p-3.5">
                            <p className="text-[11px] font-medium text-[#647972]">XP</p>
                            <p className="mt-1 text-[22px] font-extrabold text-[#142d29]">{new Intl.NumberFormat('id-ID').format(xpTotal)}</p>
                            <p className="mt-0.5 text-[11px] font-bold text-[#117b63]">Level {String(level).padStart(2, '0')}</p>
                        </div>
                        <div className="rounded-[14px] border border-[#dce6df] p-3.5">
                            <p className="text-[11px] font-medium text-[#647972]">Certificates</p>
                            <p className="mt-1 text-[22px] font-extrabold text-[#142d29]">{certificates.length}</p>
                            <p className="mt-0.5 text-[11px] font-bold text-[#117b63]">Verified</p>
                        </div>
                        <div className="rounded-[14px] border border-[#dce6df] p-3.5">
                            <p className="text-[11px] font-medium text-[#647972]">Classes</p>
                            <p className="mt-1 text-[22px] font-extrabold text-[#142d29]">{passedClassesCount}</p>
                            <p className="mt-0.5 text-[11px] font-bold text-[#117b63]">Completed</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Learner DNA + Achievements */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_420px]">
                <div className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                    <h3 className="text-[18px] font-extrabold text-[#142d29]">Learner DNA</h3>
                    <div className="space-y-3">
                        {learnerDna.map((dna) => (
                            <div key={dna.label} className="grid grid-cols-[110px_minmax(0,1fr)_42px] items-center gap-3">
                                <span className="text-[13px] font-semibold text-[#142d29]">{dna.label}</span>
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e2f4e9]">
                                    <div className="h-full rounded-full bg-[#117b63]" style={{ width: `${dna.pct}%` }} />
                                </div>
                                <span className="text-right text-[12px] font-bold text-[#117b63]">{dna.pct}%</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                    <div className="flex items-start justify-between">
                        <h3 className="text-[18px] font-extrabold text-[#142d29]">Achievements</h3>
                        <ResilienceBadge size={64} />
                    </div>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between rounded-[14px] border border-[#dce6df] p-3.5">
                            <div>
                                <p className="text-[13px] font-bold text-[#142d29]">Risk Explorer</p>
                                <p className="text-[11px] text-[#647972]">Foundation pathway</p>
                            </div>
                            <ChipStatus variant={passedClassesCount > 0 ? 'mint' : 'slate'}>
                                {passedClassesCount > 0 ? 'Earned' : 'In progress'}
                            </ChipStatus>
                        </div>
                        <div className="flex items-center justify-between rounded-[14px] border border-[#dce6df] p-3.5">
                            <div>
                                <p className="text-[13px] font-bold text-[#142d29]">Resilience Explorer</p>
                                <p className="text-[11px] text-[#647972]">Disaster Resilience Academy</p>
                            </div>
                            <ChipStatus variant="mint">In progress</ChipStatus>
                        </div>
                    </div>
                </div>
            </section>

            {/* Portfolio & Certificates */}
            <section className="space-y-3">
                <h3 className="text-[18px] font-extrabold text-[#142d29]">Portfolio & certificates</h3>
                {certificates.length === 0 ? (
                    <div className="rounded-[18px] border border-dashed border-[#dce6df] bg-white p-6 text-center text-[13px] text-[#647972]">
                        Selesaikan kelas dengan nilai di atas passing grade untuk menerbitkan sertifikat resmi dengan nomor verifikasi unik.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {certificates.map((cert) => (
                            <div key={cert.id} className="rounded-[18px] border border-[#dce6df] bg-white p-5 space-y-2">
                                <Award className="h-5 w-5 text-[#117b63]" />
                                <p className="text-[15px] font-extrabold text-[#142d29]">{cert.title}</p>
                                <p className="text-[11px] font-mono text-[#647972]">{cert.certificate_number}</p>
                                <Link href="/pembelajaran-saya" className="inline-block text-[12px] font-bold text-[#117b63] hover:underline">
                                    Open record →
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </EduWorkspaceLayout>
    );
}
