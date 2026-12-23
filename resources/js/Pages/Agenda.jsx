import React from 'react';
import { Head } from '@inertiajs/react';
import EduLayout from '../Layouts/EduLayout';
import { Calendar } from 'lucide-react';

export default function Agenda({ upcomingSessions = [] }) {
    return (
        <EduLayout>
            <Head title="Agenda" />
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold">Agenda Belajar</h1>
                    <p className="text-sm text-slate-600 mt-1">Jadwal sesi fasilitator, pertemuan langsung, dan tenggat tugas.</p>
                </div>

                <div className="space-y-3">
                    {upcomingSessions.map((item) => (
                        <div key={item.id} className="rounded-2xl bg-white p-5 border border-slate-200/70 flex items-center gap-4">
                            <div className="h-11 w-11 rounded-xl bg-[#F2F5F0] text-[#144D29] flex items-center justify-center shrink-0">
                                <Calendar className="w-5 h-5" />
                            </div>
                            <div>
                                <span className="text-[11px] font-semibold uppercase text-[#144D29]">{item.type}</span>
                                <h2 className="font-semibold text-slate-900">{item.title}</h2>
                                <p className="text-xs text-slate-500 mt-0.5">{item.date}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </EduLayout>
    );
}
