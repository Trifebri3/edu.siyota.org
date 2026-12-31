import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import EduWorkspaceLayout from '@/Layouts/EduWorkspaceLayout';
import { ButtonPrimary, ChipStatus, EmptyState, ResilienceBadge } from '@/Components/EduUI';
import { BookOpen, FileText, Headphones, MessageSquare, ShieldCheck } from 'lucide-react';

export default function DisasterResilience({
    readiness = { ready: false, required_count: 0, passed_count: 0 },
    resources = [],
    forumPosts = [],
    classes = [],
}) {
    const { props } = usePage();
    const user = props.auth?.user || null;
    const [activeSpace, setActiveSpace] = useState('all');
    const [forumTitle, setForumTitle] = useState('');
    const [forumBody, setForumBody] = useState('');

    const spaces = [
        { key: 'all', title: 'Education', desc: 'Edukasi publik', icon: BookOpen },
        { key: 'classes', title: 'Classes', desc: 'Kelas & evaluasi', icon: ShieldCheck },
        { key: 'forum', title: 'Forum', desc: 'Diskusi komunitas', icon: MessageSquare },
        { key: 'podcast', title: 'Podcast', desc: 'Audio learning', icon: Headphones },
        { key: 'publication', title: 'Publications', desc: 'Artikel & kajian', icon: FileText },
        { key: 'material', title: 'Resources', desc: 'Toolkit & modul', icon: BookOpen },
    ];

    const filteredResources = activeSpace === 'all' || activeSpace === 'classes' || activeSpace === 'forum'
        ? resources
        : resources.filter((r) => r.resource_type === activeSpace);

    const submitForum = (e) => {
        e.preventDefault();
        if (!forumTitle.trim() || !forumBody.trim()) return;
        router.post('/disaster-resilience/forum', { title: forumTitle, body: forumBody }, {
            preserveScroll: true,
            onSuccess: () => {
                setForumTitle('');
                setForumBody('');
            },
        });
    };

    const pct = readiness.required_count > 0
        ? Math.round((readiness.passed_count / readiness.required_count) * 100)
        : 0;

    return (
        <EduWorkspaceLayout workspace="learner" breadcrumb="Disaster Resilience Academy">
            <Head title="Disaster Resilience Academy · YOTA EDU 2.0" />

            {/* Top Heading */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#142d29]">
                        Disaster Resilience Academy
                    </h1>
                    <p className="text-[14px] font-medium text-[#647972]">
                        Be ready. Be resilient. Kesiapsiagaan dimulai dari dirimu.
                    </p>
                </div>
                <ButtonPrimary href="/pembelajaran-saya">Mulai misi</ButtonPrimary>
            </div>

            {/* Hero Banner (Figma 3:222) */}
            <section className="relative overflow-hidden rounded-[20px] bg-[#123f37] text-white grid grid-cols-1 sm:grid-cols-[1.05fr_0.95fr] min-h-[224px]">
                <div className="flex flex-col justify-between p-6 sm:p-7 z-10">
                    <div className="space-y-3">
                        <ChipStatus variant="lime">SIGNATURE PROGRAM</ChipStatus>
                        <h2 className="text-[26px] font-extrabold leading-tight">The Resilience Expedition</h2>
                        <p className="text-[13px] leading-relaxed text-[#e2f4e9]">
                            Kelas dasar wajib bagi anggota dan volunteer YOTA. Belajar · berlatih · berkontribusi.
                        </p>
                    </div>
                    <div className="mt-5">
                        <ButtonPrimary href="/pembelajaran-saya" className="bg-white !text-[#123f37] hover:bg-[#e2f4e9]">
                            Buka kelas dasar
                        </ButtonPrimary>
                    </div>
                </div>
                <div className="relative min-h-[160px]">
                    <img src="/images/edu/resilience-landscape.png" alt="The Resilience Expedition" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#123f37] via-transparent to-transparent hidden sm:block" />
                </div>
            </section>

            {/* Academy Spaces */}
            <section className="space-y-3">
                <h2 className="text-[18px] font-extrabold text-[#142d29]">Academy spaces</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {spaces.map((sp) => (
                        <button
                            key={sp.key}
                            type="button"
                            onClick={() => setActiveSpace(sp.key)}
                            className={`rounded-[14px] border p-4 text-left transition ${
                                activeSpace === sp.key
                                    ? 'border-[#117b63] bg-[#e2f4e9]'
                                    : 'border-[#dce6df] bg-white hover:border-[#117b63]'
                            }`}
                        >
                            <p className="text-[14px] font-extrabold text-[#117b63]">{sp.title}</p>
                            <p className="mt-1 text-[11px] font-medium text-[#647972]">{sp.desc}</p>
                        </button>
                    ))}
                </div>
            </section>

            {/* Foundation Pathway & Exclusive Badge */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
                <div className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-[18px] font-extrabold text-[#142d29]">Foundation pathway</h3>
                            <p className="text-[12px] text-[#647972]">
                                Readiness Gate YOTA OS: {readiness.ready ? 'Memenuhi syarat relawan' : 'Wajib diselesaikan sebelum terjun lapangan'}
                            </p>
                        </div>
                        <span className="text-[16px] font-extrabold text-[#117b63]">{pct}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e2f4e9]">
                        <div className="h-full rounded-full bg-[#117b63]" style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>

                    <div className="space-y-2.5 pt-2">
                        {classes.length === 0 ? (
                            <p className="text-[12px] text-[#647972]">Belum ada kelas wajib pada Disaster Resilience Pathway.</p>
                        ) : (
                            classes.map((c) => (
                                <div key={c.id} className="flex items-center justify-between rounded-[12px] border border-[#dce6df] px-4 py-3">
                                    <span className="text-[13px] font-bold text-[#142d29]">{c.title}</span>
                                    <ChipStatus variant={c.passed ? 'mint' : 'slate'}>
                                        {c.passed ? 'Selesai' : 'Aktif'}
                                    </ChipStatus>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="rounded-[20px] border border-[#dce6df] bg-[#e2f4e9] p-6 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h3 className="text-[18px] font-extrabold text-[#142d29]">Badge eksklusif</h3>
                            <p className="mt-1 text-[12px] text-[#647972]">Diperoleh setelah menyelesaikan jalur Disaster Resilience.</p>
                        </div>
                        <ResilienceBadge size={72} />
                    </div>
                    <div className="space-y-2.5 pt-1">
                        <div>
                            <p className="text-[13px] font-bold text-[#142d29]">Resilience Explorer</p>
                            <p className="text-[11px] text-[#647972]">Foundation · {pct}%</p>
                        </div>
                        <div>
                            <p className="text-[13px] font-bold text-[#142d29]">Preparedness Guardian</p>
                            <p className="text-[11px] text-[#647972]">Practitioner · {readiness.ready ? 'Terbuka' : 'Terkunci'}</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Knowledge Hub Content / Forum */}
            {activeSpace === 'forum' ? (
                <section className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                    <h3 className="text-[18px] font-extrabold text-[#142d29]">Forum Diskusi Komunitas</h3>
                    {user && (
                        <form onSubmit={submitForum} className="space-y-3 rounded-[14px] bg-[#f4f7f4] p-4">
                            <input
                                type="text"
                                required
                                value={forumTitle}
                                onChange={(e) => setForumTitle(e.target.value)}
                                placeholder="Topik diskusi..."
                                className="w-full rounded-[10px] border border-[#dce6df] bg-white px-3.5 py-2 text-[13px]"
                            />
                            <textarea
                                required
                                rows="3"
                                value={forumBody}
                                onChange={(e) => setForumBody(e.target.value)}
                                placeholder="Tuliskan pertanyaan atau pengalaman kesiapsiagaan Anda..."
                                className="w-full rounded-[10px] border border-[#dce6df] bg-white px-3.5 py-2 text-[13px]"
                            />
                            <ButtonPrimary type="submit">Kirim Diskusi</ButtonPrimary>
                        </form>
                    )}
                    <div className="space-y-3">
                        {forumPosts.length === 0 ? (
                            <EmptyState icon={MessageSquare} title="Belum ada diskusi" description="Mulai diskusi pertama tentang mitigasi dan kesiapsiagaan bencana." />
                        ) : (
                            forumPosts.map((post) => (
                                <div key={post.id} className="rounded-[14px] border border-[#dce6df] p-4">
                                    <p className="text-[14px] font-bold text-[#142d29]">{post.author_name}</p>
                                    <div className="mt-1 text-[13px] text-[#647972]" dangerouslySetInnerHTML={{ __html: post.body }} />
                                </div>
                            ))
                        )}
                    </div>
                </section>
            ) : (
                <section className="space-y-3">
                    <h3 className="text-[18px] font-extrabold text-[#142d29]">Materi, Podcast & Publikasi Academy</h3>
                    {filteredResources.length === 0 ? (
                        <EmptyState
                            icon={FileText}
                            title="Belum ada materi di kategori ini"
                            description="Class Manager dapat menambahkan materi, podcast, artikel, dan publikasi Disaster Resilience."
                        />
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {filteredResources.map((res) => (
                                <div key={res.id} className="rounded-[16px] border border-[#dce6df] bg-white p-5 space-y-2">
                                    <ChipStatus variant="mint">{res.resource_type}</ChipStatus>
                                    <h4 className="text-[15px] font-extrabold text-[#142d29]">{res.title}</h4>
                                    <p className="text-[12px] text-[#647972]">{res.summary}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}
        </EduWorkspaceLayout>
    );
}
