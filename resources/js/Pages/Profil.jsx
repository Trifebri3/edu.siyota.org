import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import EduLayout from '../Layouts/EduLayout';
import { Award } from 'lucide-react';

export default function Profil({ certificates = [] }) {
    const { props } = usePage();
    const user = props.auth?.user ?? null;

    return (
        <EduLayout>
            <Head title="Profil Belajar" />
            <div className="space-y-6">
                <section className="rounded-2xl bg-white p-6 border border-slate-200/70">
                    <h1 className="text-xl font-bold">{user ? user.full_name : 'Profil Pembelajar'}</h1>
                    {user && <p className="text-sm font-mono text-[#144D29] mt-0.5">{user.yota_id} · {user.role}</p>}
                    <p className="text-xs text-slate-500 mt-2">
                        Seluruh sertifikat dan riwayat belajar tersinkronisasi dengan profil YOTA Hub melalui YOTA Core.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-lg font-semibold">Sertifikat Saya</h2>
                    {certificates.length === 0 ? (
                        <div className="rounded-2xl bg-white p-6 border border-slate-200/70 text-sm text-slate-500">
                            Belum ada sertifikat diterbitkan. Selesaikan seluruh materi wajib pada pembelajaranmu untuk mendapatkan sertifikat.
                        </div>
                    ) : (
                        <div className="grid sm:grid-cols-2 gap-4">
                            {certificates.map((cert) => (
                                <div key={cert.id} className="rounded-2xl bg-[#144D29] text-white p-5 space-y-2">
                                    <Award className="w-6 h-6 text-emerald-200" />
                                    <h3 className="font-bold">{cert.program_title}</h3>
                                    <p className="text-xs font-mono text-emerald-200">{cert.certificate_number}</p>
                                    <p className="text-[11px] text-emerald-100/80">Kode verifikasi: {cert.verification_code}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </EduLayout>
    );
}
