import React from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Bell,
    BookOpen,
    Calendar,
    ChevronRight,
    Compass,
    Home,
    Layers,
    Leaf,
    LogIn,
    LogOut,
    Search,
    User,
} from 'lucide-react';

const navItems = [
    { label: 'Beranda', href: '/', icon: Home },
    { label: 'Jelajahi', href: '/jelajahi', icon: Compass },
    { label: 'Pembelajaran Saya', href: '/pembelajaran-saya', icon: BookOpen },
    { label: 'Agenda', href: '/agenda', icon: Calendar },
    { label: 'Profil', href: '/profil', icon: User },
];

export default function EduLayout({ children, searchQuery = '', onSearchChange = null }) {
    const { props, url } = usePage();
    const user = props.auth?.user ?? null;
    const demoAuthEnabled = Boolean(props.demoAuthEnabled);
    const currentPath = url.split('?')[0];

    const isActive = (href) => (href === '/' ? currentPath === '/' : currentPath.startsWith(href));

    // PUBLIC / GUEST SHELL (No Internal Sidebar)
    if (!user) {
        return (
            <div className="min-h-screen bg-[#F4F6F3] text-slate-900 flex flex-col font-sans">
                <header className="sticky top-0 z-30 bg-[#0D381E] text-white border-b border-white/10 shadow-sm">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                        <Link href="/" className="flex items-center gap-2.5 shrink-0">
                            <img
                                src="/logo.png"
                                alt="Yota Adiwidya Center"
                                className="h-8 sm:h-9 w-auto max-w-[115px] object-contain brightness-0 invert"
                            />
                            <span className="h-6 w-px bg-white/25" />
                            <div>
                                <p className="font-extrabold tracking-wider text-sm sm:text-base leading-none text-white">EDU</p>
                                <p className="text-[10px] text-emerald-200/85 mt-0.5">Learning Platform</p>
                            </div>
                        </Link>

                        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-emerald-100/85">
                            <Link href="/" className={isActive('/') ? 'text-white font-semibold' : 'hover:text-white transition'}>
                                Beranda
                            </Link>
                            <Link href="/jelajahi" className={isActive('/jelajahi') ? 'text-white font-semibold' : 'hover:text-white transition'}>
                                Katalog Kelas
                            </Link>
                            <a href="https://hub.siyota.or.id" className="hover:text-white transition">YOTA Hub</a>
                            <a href="https://siyota.or.id" className="hover:text-white transition">siyota.or.id</a>
                        </nav>

                        <div className="flex items-center gap-2">
                            {demoAuthEnabled && (
                                <button
                                    onClick={() => router.post('/auth/demo-login')}
                                    className="hidden sm:inline-flex px-3 py-2 rounded-xl border border-white/20 text-emerald-100 text-xs font-semibold hover:bg-white/10 transition"
                                >
                                    Demo Lokal
                                </button>
                            )}
                            <a
                                href="/auth/login"
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-[#0D381E] text-xs sm:text-sm font-bold hover:bg-emerald-50 transition shadow-sm"
                            >
                                <LogIn className="w-4 h-4" />
                                <span>Masuk dengan Google</span>
                            </a>
                        </div>
                    </div>
                </header>

                <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 max-w-6xl w-full mx-auto">
                    {props.flash?.success && (
                        <div className="mb-5 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-[#144D29] font-medium">
                            {props.flash.success}
                        </div>
                    )}
                    {props.flash?.error && (
                        <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800 font-medium">
                            {props.flash.error}
                        </div>
                    )}
                    {children}
                </main>

                <footer className="border-t border-slate-200 bg-white mt-10">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
                        <p>© {new Date().getFullYear()} Yayasan Yota Wujudkan Asa — YOTA EDU Learning Platform</p>
                        <div className="flex items-center gap-4">
                            <a href="https://siyota.or.id" className="hover:text-[#144D29]">siyota.or.id</a>
                            <a href="https://hub.siyota.or.id" className="hover:text-[#144D29]">hub.siyota.or.id</a>
                            <a href="https://os.siyota.or.id" className="hover:text-[#144D29]">os.siyota.or.id</a>
                        </div>
                    </div>
                </footer>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F4F6F3] text-slate-900 pb-20 md:pb-0 md:flex font-sans">
            {/* Deep Forest Green Sidebar with Botanical Silhouette */}
            <aside className="hidden md:flex md:w-[252px] md:flex-col md:fixed md:inset-y-0 bg-[#0D381E] text-white overflow-hidden select-none">
                {/* Decorative Botanical SVG Leaves */}
                <svg
                    viewBox="0 0 220 260"
                    className="pointer-events-none absolute -bottom-6 -left-6 w-52 h-60 text-[#1D5E36]/45"
                    fill="currentColor"
                >
                    <path d="M25 250 C25 180, 60 120, 125 90 C90 140, 80 190, 85 250 Z" />
                    <path d="M90 250 C100 185, 145 145, 200 135 C155 170, 140 210, 145 250 Z" />
                    <path d="M10 190 C30 145, 70 115, 105 110 C70 140, 50 170, 42 215 Z" opacity="0.6" />
                </svg>

                {/* Brand — Official White Yota Adiwidya Center Logo + EDU + Tagline */}
                <div className="relative z-10 px-5 pt-6 pb-5 flex items-center gap-2.5 border-b border-white/10">
                    <img
                        src="/logo.png"
                        alt="Yota Adiwidya Center"
                        className="h-9 w-auto max-w-[110px] object-contain brightness-0 invert shrink-0"
                    />
                    <div className="h-7 w-px bg-white/25 shrink-0" />
                    <div className="min-w-0">
                        <p className="font-extrabold tracking-wider text-base leading-none text-white">EDU</p>
                        <p className="text-[10px] text-emerald-200/85 mt-0.5 truncate">Learning Platform</p>
                    </div>
                </div>

                {/* 5 Main Learner Menus */}
                <nav className="relative z-10 flex-1 px-3.5 space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                                    active
                                        ? 'bg-[#1D6B3B] text-white shadow-sm'
                                        : 'text-emerald-100/80 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <Icon className="w-[18px] h-[18px]" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}

                    {user?.can_access_studio && (
                        <div className="pt-4 mt-4 border-t border-white/10">
                            <p className="px-4 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300/70">
                                Admin Edu
                            </p>
                            <Link
                                href="/studio"
                                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                                    isActive('/studio')
                                        ? 'bg-emerald-500 text-slate-950 font-semibold shadow-sm'
                                        : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <Layers className="w-[18px] h-[18px]" />
                                <span>Studio &amp; Path Builder</span>
                            </Link>
                        </div>
                    )}
                </nav>

                {/* Bottom YOTA Ecosystem Card */}
                <div className="relative z-10 p-4 space-y-2.5">
                    <a
                        href="https://hub.siyota.or.id"
                        className="block rounded-2xl bg-[#134928]/90 hover:bg-[#195C33] border border-white/10 p-3.5 transition"
                    >
                        <p className="text-xs font-semibold text-white">YOTA Ecosystem</p>
                        <div className="flex items-center justify-between gap-2 mt-1">
                            <p className="text-[11px] text-emerald-200/80 leading-snug">
                                Terhubung dengan Hub, Core, dan OS
                            </p>
                            <ChevronRight className="w-4 h-4 text-emerald-300 shrink-0" />
                        </div>
                    </a>

                    {user ? (
                        <button
                            onClick={() => router.post('/auth/logout')}
                            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium text-emerald-200/80 hover:bg-white/10 hover:text-white transition"
                        >
                            <LogOut className="w-3.5 h-3.5" /> Keluar ({user.yota_id})
                        </button>
                    ) : (
                        <div className="space-y-1.5">
                            <a
                                href="/auth/login"
                                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white text-[#0D381E] text-xs font-semibold hover:bg-emerald-50 transition"
                            >
                                <LogIn className="w-3.5 h-3.5" /> Masuk / Daftar Google
                            </a>
                            {demoAuthEnabled && (
                                <button
                                    onClick={() => router.post('/auth/demo-login')}
                                    className="w-full py-1.5 rounded-xl border border-white/20 text-emerald-100 text-[11px] font-medium hover:bg-white/10"
                                >
                                    Masuk Demo Lokal
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </aside>

            {/* Right Content Area */}
            <div className="flex-1 md:pl-[252px] flex flex-col min-h-screen">
                {/* Clean Top Header Bar with Search + Bell + Avatar */}
                <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200/70 px-4 py-3 md:px-8 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 md:hidden">
                        <img src="/logo.png" alt="Yota Adiwidya Center" className="h-7 w-auto object-contain" />
                        <span className="h-5 w-px bg-slate-300" />
                        <div>
                            <p className="font-extrabold text-xs text-[#0D381E] leading-none">EDU</p>
                            <p className="text-[9px] text-slate-500">Learning Platform</p>
                        </div>
                    </div>

                    {/* Global Search Input */}
                    <div className="hidden md:flex items-center flex-1 max-w-md relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => onSearchChange?.(e.target.value)}
                            placeholder="Cari pembelajaran, materi, atau topik..."
                            className="w-full rounded-xl bg-[#F4F6F3] border border-slate-200/80 pl-10 pr-12 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#144D29] focus:outline-none transition"
                        />
                        <span className="absolute right-3 text-[11px] font-mono text-slate-400 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                            ⌘K
                        </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                        {user?.can_access_studio && (
                            <Link
                                href="/studio"
                                className="md:hidden px-2.5 py-1 rounded-full bg-emerald-100 text-[#0D381E] text-xs font-semibold"
                            >
                                Studio
                            </Link>
                        )}

                        <button
                            type="button"
                            aria-label="Notifikasi"
                            className="relative p-2 rounded-full text-slate-600 hover:bg-[#F4F6F3] transition"
                        >
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                        </button>

                        {user ? (
                            <Link
                                href="/profil"
                                className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full hover:bg-[#F4F6F3] transition"
                            >
                                <div className="h-8 w-8 rounded-full bg-[#144D29] text-white text-xs font-bold flex items-center justify-center">
                                    {user.full_name?.slice(0, 2).toUpperCase()}
                                </div>
                                <span className="hidden sm:inline text-sm font-medium text-slate-700 max-w-[120px] truncate">
                                    {user.full_name?.split(' ')[0]}
                                </span>
                            </Link>
                        ) : (
                            <a
                                href="/auth/login"
                                className="px-3.5 py-1.5 rounded-xl bg-[#144D29] text-white text-xs font-semibold hover:bg-[#0D381E] transition"
                            >
                                Masuk Google
                            </a>
                        )}
                    </div>
                </header>

                <main className="flex-1 px-4 py-6 md:px-8 md:py-7 max-w-6xl w-full mx-auto">
                    {props.flash?.success && (
                        <div className="mb-5 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-[#144D29] font-medium">
                            {props.flash.success}
                        </div>
                    )}
                    {props.flash?.error && (
                        <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800 font-medium">
                            {props.flash.error}
                        </div>
                    )}
                    {children}
                </main>
            </div>

            {/* Mobile Bottom Navigation (5 Main Menus) */}
            <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 grid grid-cols-5 px-1 py-1.5">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium ${
                                active ? 'text-[#144D29]' : 'text-slate-500'
                            }`}
                        >
                            <Icon className="w-5 h-5" />
                            <span className="truncate">{item.label.split(' ')[0]}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
