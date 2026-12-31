import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import EduWorkspaceLayout from '@/Layouts/EduWorkspaceLayout';
import { ButtonPrimary, ChipStatus, EmptyState } from '@/Components/EduUI';
import { BookOpen, Compass, Lock } from 'lucide-react';

export default function Jelajahi({
    products = [],
    careerPaths = [],
    smartRecommendations = [],
    xpTotal = 0,
}) {
    const { props } = usePage();
    const user = props.auth?.user || null;

    const enrollProduct = (productId) => {
        router.post(`/pembelajaran/${productId}/daftar`, {}, { preserveScroll: true });
    };

    return (
        <EduWorkspaceLayout workspace="learner" breadcrumb="Temukan jalanmu, bangun dampakmu.">
            <Head title="Explore Worlds & Career Path · YOTA EDU 2.0" />

            {/* Header */}
            <div className="space-y-2">
                <ChipStatus variant="mint">CAREER PATH</ChipStatus>
                <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#142d29]">
                    Temukan jalanmu, bangun dampakmu.
                </h1>
                <p className="text-[13px] font-medium text-[#647972]">
                    Jalur pembelajaran modular: Career Path → Sub-path → Track → Class → Module → Activity.
                </p>
            </div>

            {/* Career Path Journey Map + Next Best Action + Skill Passport (Figma 22:2129) */}
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div className="space-y-4">
                    {careerPaths.length === 0 ? (
                        <EmptyState
                            icon={Compass}
                            title="Belum ada Career Path aktif"
                            description="Class Manager dapat membuat Career Path dan menghubungkan kelas reusable melalui Career Path Builder."
                        />
                    ) : (
                        careerPaths.map((cp) => (
                            <div key={cp.id} className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h2 className="text-[20px] font-extrabold text-[#142d29]">{cp.title}</h2>
                                        <p className="text-[12px] text-[#647972]">
                                            {cp.sub_paths?.length || 0} sub-path · {cp.pillar}
                                        </p>
                                    </div>
                                    <ChipStatus variant={cp.is_mandatory ? 'amber' : 'mint'}>
                                        {cp.is_mandatory ? 'WAJIB' : 'JALUR PILIHAN'}
                                    </ChipStatus>
                                </div>

                                <div className="space-y-2.5">
                                    {(cp.sub_paths || []).map((sp) =>
                                        (sp.tracks || []).map((tr) => (
                                            <div key={tr.id} className="space-y-2 rounded-[14px] bg-[#f4f7f4] p-4">
                                                <div className="flex items-center justify-between">
                                                    <p className="text-[13px] font-extrabold text-[#142d29]">{tr.title}</p>
                                                    <span className="text-[11px] font-semibold text-[#647972]">
                                                        {(tr.classes || []).length} kelas
                                                    </span>
                                                </div>
                                                <div className="space-y-2">
                                                    {(tr.classes || []).map((cls) => (
                                                        <div
                                                            key={cls.id}
                                                            className="flex items-center justify-between gap-3 rounded-[12px] border border-[#dce6df] bg-white px-4 py-3"
                                                        >
                                                            <div className="min-w-0">
                                                                <p className="truncate text-[13px] font-bold text-[#142d29]">{cls.title}</p>
                                                                <p className="text-[11px] text-[#647972]">
                                                                    {cls.code} · v{cls.version} · Passing grade {cls.passing_grade}%
                                                                </p>
                                                            </div>
                                                            <ChipStatus
                                                                variant={
                                                                    cls.gate_status === 'passed'
                                                                        ? 'mint'
                                                                        : cls.gate_status === 'locked'
                                                                        ? 'rose'
                                                                        : 'sky'
                                                                }
                                                            >
                                                                {cls.gate_status === 'locked' ? (
                                                                    <span className="inline-flex items-center gap-1">
                                                                        <Lock className="h-3 w-3" /> TERKUNCI
                                                                    </span>
                                                                ) : cls.gate_status === 'passed' ? (
                                                                    'LULUS'
                                                                ) : (
                                                                    'LANJUTKAN'
                                                                )}
                                                            </ChipStatus>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>

                                <ButtonPrimary href="/pembelajaran-saya">Buka kelas aktif</ButtonPrimary>
                            </div>
                        ))
                    )}
                </div>

                {/* Right Rail: Next Best Action & Skill Passport */}
                <div className="space-y-5">
                    <div className="rounded-[20px] border border-[#dce6df] bg-white p-5 space-y-3">
                        <h3 className="text-[16px] font-extrabold text-[#142d29]">Next best action</h3>
                        <p className="text-[12px] text-[#647972]">Saran adaptif berdasarkan progres dan hasil evaluasi.</p>
                        <ChipStatus variant="lime">+120 XP</ChipStatus>
                        {smartRecommendations.length > 0 ? (
                            <div className="space-y-2 pt-1">
                                <p className="text-[15px] font-extrabold text-[#142d29]">{smartRecommendations[0].title}</p>
                                <p className="text-[12px] text-[#647972]">{smartRecommendations[0].reason}</p>
                            </div>
                        ) : (
                            <p className="text-[14px] font-bold text-[#142d29]">Selesaikan misi pemetaan risiko hari ini.</p>
                        )}
                        <ButtonPrimary href="/pembelajaran-saya" className="w-full">Lanjutkan misi</ButtonPrimary>
                    </div>

                    <div className="rounded-[20px] border border-[#dce6df] bg-white p-5 space-y-3">
                        <h3 className="text-[16px] font-extrabold text-[#142d29]">Skill Passport</h3>
                        <p className="text-[12px] text-[#647972]">Badge, sertifikat, dan portofolio tersinkron ke YOTA HUB.</p>
                        <ChipStatus variant="amber">Resilience Explorer</ChipStatus>
                        <p className="text-[12px] font-bold text-[#117b63]">{xpTotal} XP terkumpul</p>
                        <Link
                            href="/profil"
                            className="inline-flex h-[40px] w-full items-center justify-center rounded-[12px] border border-[#dce6df] text-[13px] font-bold text-[#117b63] hover:border-[#117b63]"
                        >
                            Lihat Skill Passport
                        </Link>
                    </div>
                </div>
            </section>

            {/* Katalog Kelas & Seminar Publik */}
            <section className="space-y-3 pt-4 border-t border-[#dce6df]">
                <h2 className="text-[18px] font-extrabold text-[#142d29]">Katalog Kelas & Seminar YOTA EDU</h2>
                {products.length === 0 ? (
                    <EmptyState
                        icon={BookOpen}
                        title="Belum ada produk pembelajaran dipublikasikan"
                        description="Kelas, short course, dan seminar gratis yang diterbitkan Class Manager akan tampil di sini."
                    />
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {products.map((p) => (
                            <div key={p.id} className="flex flex-col justify-between rounded-[18px] border border-[#dce6df] bg-white p-5">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <ChipStatus variant="mint">{p.learning_type}</ChipStatus>
                                        <span className="text-[11px] font-semibold text-[#647972]">{p.duration_minutes} menit</span>
                                    </div>
                                    <h3 className="text-[16px] font-extrabold text-[#142d29]">{p.title}</h3>
                                    <p className="text-[12px] text-[#647972] line-clamp-2">{p.description}</p>
                                </div>
                                <div className="mt-4 pt-3 border-t border-[#dce6df]">
                                    {p.is_enrolled ? (
                                        <ButtonPrimary href="/pembelajaran-saya" className="w-full">Buka Pembelajaran</ButtonPrimary>
                                    ) : user ? (
                                        <ButtonPrimary onClick={() => enrollProduct(p.id)} className="w-full">Daftar Kelas</ButtonPrimary>
                                    ) : (
                                        <ButtonPrimary href="/auth/login" className="w-full">Masuk untuk Daftar</ButtonPrimary>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </EduWorkspaceLayout>
    );
}
