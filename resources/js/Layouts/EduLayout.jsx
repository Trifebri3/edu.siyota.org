import React from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { BookOpen, Calendar, Compass, Home, Layers, LogIn, LogOut, User } from 'lucide-react';

const navItems = [
    { label: 'Beranda', href: '/', icon: Home },
    { label: 'Jelajahi', href: '/jelajahi', icon: Compass },
    { label: 'Belajar', href: '/pembelajaran-saya', icon: BookOpen },
    { label: 'Agenda', href: '/agenda', icon: Calendar },
    { label: 'Profil', href: '/profil', icon: User },
];

export default function EduLayout({ children }) {
    const { props, url } = usePage();
    const user = props.auth?.user ?? null;
    const demoAuthEnabled = Boolean(props.demoAuthEnabled);
    const currentPath = url.split('?')[0];

    const isActive = (href) => (href === '/' ? currentPath === '/' : currentPath.startsWith(href));

    return (
        <div className="min-h-screen bg-[#F2F5F0] text-slate-900 pb-20 md:pb-0 md:flex">
            {/* Desktop Sidebar (5 Main Menus + Studio for Admin/Facilitator) */}
            <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-slate-200/80">
                <div className="px-6 py-6 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#144D29] text-white font-bold flex items-center justify-center text-lg">
                        E
                    </div>
                    <div>
                        <p className="font-semibold text-slate-900 leading-tight">YOTA EDU</p>
                        <p className="text-xs text-slate-500">Modular Learning Space</p>
                    </div>
                </div>

                <nav className="flex-1 px-3 space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                                    isActive(item.href)
                                        ? 'bg-[#144D29] text-white shadow-sm'
                                        : 'text-slate-600 hover:bg-[#F2F5F0] hover:text-[#144D29]'
                                }`}
                            >
                                <Icon className="w-5 h-5" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}

                    {user?.can_access_studio && (
                        <div className="pt-4 mt-4 border-t border-slate-100">
                            <Link
                                href="/studio"
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                                    isActive('/studio')
                                        ? 'bg-emerald-900 text-white'
                                        : 'text-[#144D29] bg-[#F2F5F0] hover:bg-emerald-100'
                                }`}
                            >
                                <Layers className="w-5 h-5" />
                                <span>Studio & Path Builder</span>
                            </Link>
                        </div>
                    )}
                </nav>

                <div className="p-4 border-t border-slate-100">
                    {user ? (
                        <div className="space-y-2.5">
                            <div className="px-3 py-2 rounded-xl bg-[#F2F5F0]">
                                <p className="text-sm font-semibold truncate">{user.full_name}</p>
                                <p className="text-xs font-mono text-[#144D29]">{user.yota_id}</p>
                            </div>
                            <button
                                onClick={() => router.post('/auth/logout')}
                                className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
                            >
                                <LogOut className="w-4 h-4" /> Keluar
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <a
                                href="/auth/login"
                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#144D29] text-white text-sm font-medium"
                            >
                                <LogIn className="w-4 h-4" /> Masuk / Daftar Google
                            </a>
                            {demoAuthEnabled && (
                                <button
                                    onClick={() => router.post('/auth/demo-login')}
                                    className="w-full py-2 rounded-xl border border-[#144D29]/30 text-[#144D29] text-xs font-medium"
                                >
                                    Masuk Demo Lokal
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </aside>

            <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
                <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200/70 px-4 py-3 md:px-8 flex items-center justify-between">
                    <div className="flex items-center gap-2 md:hidden">
                        <div className="h-8 w-8 rounded-lg bg-[#144D29] text-white font-bold flex items-center justify-center text-sm">
                            E
                        </div>
                        <span className="font-semibold">YOTA EDU</span>
                    </div>
                    <p className="hidden md:block text-sm text-slate-500">
                        Belajar lebih mudah. Materi lebih fleksibel. Kemajuan lebih terukur.
                    </p>
                    <div className="flex items-center gap-2">
                        {user?.can_access_studio && (
                            <Link href="/studio" className="md:hidden px-2.5 py-1 rounded-full bg-emerald-100 text-[#144D29] text-xs font-semibold">
                                Studio
                            </Link>
                        )}
                        {!user && demoAuthEnabled && (
                            <button
                                onClick={() => router.post('/auth/demo-login')}
                                className="md:hidden px-3 py-1.5 rounded-full bg-[#144D29] text-white text-xs font-medium"
                            >
                                Demo Masuk
                            </button>
                        )}
                    </div>
                </header>

                <main className="flex-1 px-4 py-6 md:px-8 md:py-8 max-w-5xl w-full mx-auto">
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
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium ${
                                isActive(item.href) ? 'text-[#144D29]' : 'text-slate-500'
                            }`}
                        >
                            <Icon className="w-5 h-5" />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
