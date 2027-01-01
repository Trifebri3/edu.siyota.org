import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    Award,
    BookOpen,
    Compass,
    ExternalLink,
    FolderKanban,
    Home,
    Layers,
    LayoutDashboard,
    LogOut,
    Menu,
    Search,
    ShieldCheck,
    Sparkles,
    Users,
    X,
} from 'lucide-react';

const workspaceNavs = {
    learner: {
        title: 'Learner Space',
        subtitle: 'Personal journey',
        items: [
            { label: 'Home', href: '/', icon: Home, match: (u) => u === '/' },
            { label: 'Explore worlds', href: '/jelajahi', icon: Compass, match: (u) => u.startsWith('/jelajahi') },
            { label: 'Disaster Resilience', href: '/disaster-resilience', icon: ShieldCheck, match: (u) => u.startsWith('/disaster-resilience') },
            { label: 'My Learning', href: '/pembelajaran-saya', icon: BookOpen, match: (u) => u.startsWith('/pembelajaran-saya') },
            { label: 'Skill Passport', href: '/profil', icon: Award, match: (u) => u.startsWith('/profil') },
        ],
    },
    class_manager: {
        title: 'Class Management',
        subtitle: 'Workspace operasional',
        items: [
            { label: 'Overview', href: '/manager', icon: LayoutDashboard, match: (u) => u === '/manager' },
            { label: 'Career Path Builder', href: '/manager/paths', icon: Layers, match: (u) => u.startsWith('/manager/paths') },
            { label: 'Class Library', href: '/manager/classes', icon: FolderKanban, match: (u) => u.startsWith('/manager/classes') },
            { label: 'Studio Legacy', href: '/studio', icon: Sparkles, match: (u) => u.startsWith('/studio') },
        ],
    },
    mentor: {
        title: 'Mentor Studio',
        subtitle: 'Workspace operasional',
        items: [
            { label: 'Overview', href: '/mentor', icon: LayoutDashboard, match: (u) => u === '/mentor' },
            { label: 'Review & Feedback', href: '/mentor/review', icon: Award, match: (u) => u.startsWith('/mentor/review') },
        ],
    },
    super_admin: {
        title: 'Super Admin',
        subtitle: 'Workspace kontrol',
        items: [
            { label: 'Command Center', href: '/admin', icon: ShieldCheck, match: (u) => u === '/admin' },
            { label: 'Governance & Sync', href: '/admin/governance', icon: Users, match: (u) => u.startsWith('/admin/governance') },
        ],
    },
};

export default function EduWorkspaceLayout({ workspace = 'learner', breadcrumb = 'Home', children }) {
    const { props, url } = usePage();
    const user = props.auth?.user || null;
    const flash = props.flash || {};
    const demoAuthEnabled = Boolean(props.demoAuthEnabled);

    const [mobileOpen, setMobileOpen] = useState(false);
    const [lang, setLang] = useState('ID');
    const [searchQuery, setSearchQuery] = useState('');

    const currentUrl = (url || '/').split('?')[0];
    const config = workspaceNavs[workspace] || workspaceNavs.learner;
    const isStaff = user && ['super_admin', 'class_manager', 'admin_edu', 'mentor', 'facilitator'].includes(user.role);

    const initials = (user?.full_name || 'SY')
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    const switchToLearner = () => {
        router.post('/workspace/switch-role', { view_role: 'learner' });
    };

    const returnToPrimaryWorkspace = () => {
        router.post('/workspace/switch-role', { view_role: 'default' }, {
            onSuccess: () => {
                if (user?.role === 'super_admin') router.visit('/admin');
                else if (['class_manager', 'admin_edu'].includes(user?.role)) router.visit('/manager');
                else if (['mentor', 'facilitator'].includes(user?.role)) router.visit('/mentor');
            },
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;
        router.visit(`/jelajahi?q=${encodeURIComponent(searchQuery.trim())}`);
    };

    return (
        <div className="min-h-screen bg-[#f4f7f4] text-[#142d29] md:grid md:grid-cols-[232px_minmax(0,1fr)]">
            {mobileOpen && (
                <div className="fixed inset-0 z-40 bg-[#123f37]/50 md:hidden" onClick={() => setMobileOpen(false)} />
            )}

            {/* Left Sidebar (Figma 232px) */}
            <aside
                className={`fixed left-0 top-0 z-50 flex h-screen w-[232px] flex-col justify-between border-r border-[#dce6df] bg-white p-4 transition-transform duration-200 md:sticky md:translate-x-0 ${
                    mobileOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="space-y-4 overflow-y-auto">
                    <div className="flex items-center justify-between px-1">
                        <Link href="/" className="block">
                            <img src="/images/yota-edu-logo.png" alt="YOTA Edu" className="h-8 w-auto object-contain" />
                            <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#117b63]">ONE LEARNING SPACE</p>
                        </Link>
                        <button type="button" className="rounded-lg p-1.5 text-[#647972] md:hidden" onClick={() => setMobileOpen(false)}>
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="rounded-[12px] border border-[#dce6df] bg-[#f4f7f4] px-3 py-2.5">
                        <p className="text-[13px] font-bold text-[#142d29]">{config.title}</p>
                        <p className="text-[11px] font-medium text-[#647972]">{config.subtitle}</p>
                    </div>

                    <nav className="space-y-1">
                        {config.items.map((item) => {
                            const Icon = item.icon;
                            const active = item.match(currentUrl);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex h-[44px] items-center gap-2.5 rounded-[12px] px-3.5 text-[14px] font-bold transition ${
                                        active
                                            ? 'bg-[#e2f4e9] text-[#117b63]'
                                            : 'text-[#647972] hover:bg-[#f4f7f4] hover:text-[#142d29]'
                                    }`}
                                >
                                    <Icon className="h-4 w-4 shrink-0" />
                                    <span className="truncate">{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Role Workspace Switcher */}
                    {isStaff && (
                        <div className="space-y-2 border-t border-[#dce6df] pt-3">
                            <p className="px-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#647972]">SWITCH VIEW</p>
                            {workspace !== 'learner' ? (
                                <button
                                    type="button"
                                    onClick={switchToLearner}
                                    className="flex h-[42px] w-full items-center justify-center gap-2 rounded-[12px] border border-[#dce6df] bg-white px-3 text-[13px] font-bold text-[#117b63] transition hover:border-[#117b63] hover:bg-[#f4f7f4]"
                                >
                                    <ArrowLeftRight className="h-3.5 w-3.5" />
                                    <span>View as learner</span>
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={returnToPrimaryWorkspace}
                                    className="flex h-[42px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#123f37] px-3 text-[13px] font-bold text-white transition hover:bg-[#117b63]"
                                >
                                    <ArrowLeftRight className="h-3.5 w-3.5" />
                                    <span>Workspace Staff</span>
                                </button>
                            )}
                        </div>
                    )}

                    {/* Ecosystem Links */}
                    <div className="space-y-2 border-t border-[#dce6df] pt-3 px-1">
                        <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#647972]">YOTA ECOSYSTEM</p>
                        <div className="grid grid-cols-2 gap-2">
                            <a
                                href="https://hub.siyota.or.id"
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center justify-between rounded-[10px] border border-[#dce6df] bg-[#f4f7f4] px-2.5 py-2 text-[12px] font-bold text-[#142d29] transition hover:border-[#117b63] hover:bg-[#e2f4e9]"
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <img src="/images/yota-hub-icon.png" alt="YOTA Hub" className="h-4 w-4 object-contain shrink-0" />
                                    <span>HUB</span>
                                </span>
                                <ExternalLink className="h-3 w-3 text-[#647972]" />
                            </a>
                            <a
                                href="https://os.siyota.or.id"
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center justify-between rounded-[10px] border border-[#dce6df] bg-[#f4f7f4] px-2.5 py-2 text-[12px] font-bold text-[#142d29] transition hover:border-[#117b63] hover:bg-[#e2f4e9]"
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <img src="/images/yota-os-icon.png" alt="YOTA OS" className="h-4 w-4 object-contain shrink-0" />
                                    <span>OS</span>
                                </span>
                                <ExternalLink className="h-3 w-3 text-[#647972]" />
                            </a>
                        </div>
                    </div>
                </div>

                {/* Bottom Account Card */}
                <div className="border-t border-[#dce6df] pt-3">
                    {user ? (
                        <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[#f4f7f4] p-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e2f4e9] text-[12px] font-extrabold text-[#117b63]">
                                    {user.avatar_url ? (
                                        <img src={user.avatar_url} alt={user.full_name} className="h-full w-full object-cover" />
                                    ) : (
                                        initials
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-[12px] font-bold text-[#142d29]">{user.full_name}</p>
                                    <p className="truncate text-[10px] font-semibold text-[#647972]">{user.yota_id || 'YOTA ID'}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => router.post('/auth/logout')}
                                title="Keluar"
                                className="rounded-lg p-1.5 text-[#647972] hover:bg-white hover:text-rose-600"
                            >
                                <LogOut className="h-4 w-4" />
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <a
                                href="/auth/login"
                                className="flex h-[40px] w-full items-center justify-center rounded-[12px] bg-[#117b63] text-[13px] font-bold text-white hover:bg-[#123f37]"
                            >
                                Masuk YOTA ID
                            </a>
                            {demoAuthEnabled && (
                                <button
                                    type="button"
                                    onClick={() => router.post('/auth/demo-login')}
                                    className="flex h-[36px] w-full items-center justify-center rounded-[10px] border border-[#dce6df] bg-white text-[12px] font-semibold text-[#647972]"
                                >
                                    Demo Lokal
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </aside>

            {/* Main Content Column */}
            <div className="flex min-w-0 flex-col pb-20 md:pb-0">
                {/* Topbar (68px) */}
                <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b border-[#dce6df] bg-white px-4 md:px-7">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="rounded-[10px] border border-[#dce6df] p-2 text-[#142d29] md:hidden"
                            aria-label="Buka menu"
                        >
                            <Menu className="h-4 w-4" />
                        </button>
                        <p className="truncate text-[13px] font-semibold text-[#647972]">
                            <span className="text-[#142d29] font-bold">{config.title}</span>
                            <span className="mx-2 text-[#dce6df]">/</span>
                            <span>{breadcrumb}</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                        <form onSubmit={handleSearch} className="relative hidden sm:block">
                            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#647972]" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search anything..."
                                className="h-[36px] w-[220px] lg:w-[260px] rounded-[10px] border border-[#dce6df] bg-[#f4f7f4] pl-9 pr-3 text-[13px] text-[#142d29] placeholder-[#647972] focus:border-[#117b63] focus:bg-white focus:outline-none"
                            />
                        </form>
                        <button
                            type="button"
                            onClick={() => setLang((l) => (l === 'ID' ? 'EN' : 'ID'))}
                            className="inline-flex h-[32px] items-center rounded-[10px] bg-[#e2f4e9] px-3 text-[11px] font-bold text-[#117b63]"
                        >
                            {lang === 'ID' ? 'ID · EN' : 'EN · ID'}
                        </button>
                        <Link
                            href="/profil"
                            className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-full text-[12px] font-extrabold ${
                                workspace === 'learner' ? 'bg-[#d8f68b] text-[#123f37]' : 'bg-[#e2f4e9] text-[#117b63]'
                            }`}
                        >
                            {user?.avatar_url ? (
                                <img src={user.avatar_url} alt={user.full_name} className="h-full w-full object-cover" />
                            ) : (
                                initials
                            )}
                        </Link>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-[1220px] flex-1 p-4 sm:p-7 space-y-6">
                    {flash.success && (
                        <div className="rounded-[12px] border border-[#117b63]/30 bg-[#e2f4e9] px-4 py-3 text-[13px] font-semibold text-[#123f37]">
                            {flash.success}
                        </div>
                    )}
                    {flash.error && (
                        <div className="rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-semibold text-rose-800">
                            {flash.error}
                        </div>
                    )}
                    {children}
                </main>
            </div>

            {/* Mobile Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-[#dce6df] bg-white px-2 py-2 md:hidden">
                {config.items.slice(0, 4).map((item) => {
                    const Icon = item.icon;
                    const active = item.match(currentUrl);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-bold ${
                                active ? 'text-[#117b63]' : 'text-[#647972]'
                            }`}
                        >
                            <Icon className="h-4 w-4" />
                            <span className="truncate max-w-[68px]">{item.label.split(' ')[0]}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
