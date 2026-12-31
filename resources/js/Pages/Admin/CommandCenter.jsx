import React from 'react';
import { Head, Link } from '@inertiajs/react';
import EduWorkspaceLayout from '@/Layouts/EduWorkspaceLayout';
import { ButtonPrimary, CardMetric, ChipStatus } from '@/Components/EduUI';

export default function CommandCenter({
    stats = { total_learners: 0, active_programs: 0, completion_rate: 0, pending_qa: 0 },
    auditLogs = [],
}) {
    return (
        <EduWorkspaceLayout workspace="super_admin" breadcrumb="Super Admin Command Center">
            <Head title="Super Admin Command Center · YOTA EDU 2.0" />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#142d29]">
                        Super Admin Command Center
                    </h1>
                    <p className="text-[14px] font-medium text-[#647972]">
                        Kontrol ekosistem EDU, kualitas pembelajaran, akses, dan integrasi SIYOTA.
                    </p>
                </div>
                <ButtonPrimary href="/admin/governance">Kelola akses</ButtonPrimary>
            </div>

            {/* 4 KPI Metrics (Figma 8:187) */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <CardMetric label="Total learners" value={String(stats.total_learners)} note="Tersinkron SIYOTA ID" />
                <CardMetric label="Active programs" value={String(stats.active_programs).padStart(2, '0')} note="Career Path & Class" />
                <CardMetric label="Completion rate" value={`${stats.completion_rate}%`} note="Kelulusan tervalidasi" />
                <CardMetric label="Pending QA" value={String(stats.pending_qa).padStart(2, '0')} note="Menunggu review QA" />
            </section>

            {/* Learning Governance + SIYOTA Ecosystem */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                    <h2 className="text-[18px] font-extrabold text-[#142d29]">Learning governance</h2>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between rounded-[14px] border border-[#dce6df] p-4">
                            <div>
                                <p className="text-[14px] font-bold text-[#142d29]">Content & QA approval</p>
                                <p className="text-[12px] text-[#647972]">{stats.pending_qa} kelas menunggu validasi kualitas</p>
                            </div>
                            <Link href="/admin/governance" className="rounded-[10px] bg-[#fdf1d6] px-3 py-1.5 text-[12px] font-bold text-[#946200]">
                                Review
                            </Link>
                        </div>
                        <div className="flex items-center justify-between rounded-[14px] border border-[#dce6df] p-4">
                            <div>
                                <p className="text-[14px] font-bold text-[#142d29]">Role & RBAC Management</p>
                                <p className="text-[12px] text-[#647972]">Learner, Class Manager, Mentor, Super Admin</p>
                            </div>
                            <Link href="/admin/governance" className="rounded-[10px] bg-[#e2f4e9] px-3 py-1.5 text-[12px] font-bold text-[#117b63]">
                                Manage
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="rounded-[20px] border border-[#dce6df] bg-[#e2f4e9] p-6 space-y-3">
                    <h2 className="text-[18px] font-extrabold text-[#142d29]">SIYOTA ecosystem</h2>
                    <div className="space-y-2.5">
                        <div className="flex items-center justify-between rounded-[12px] bg-white px-4 py-3">
                            <span className="text-[13px] font-bold text-[#142d29]">YOTA ID</span>
                            <ChipStatus variant="mint">Connected</ChipStatus>
                        </div>
                        <div className="flex items-center justify-between rounded-[12px] bg-white px-4 py-3">
                            <span className="text-[13px] font-bold text-[#142d29]">HUB</span>
                            <ChipStatus variant="mint">Auto sync</ChipStatus>
                        </div>
                        <div className="flex items-center justify-between rounded-[12px] bg-white px-4 py-3">
                            <span className="text-[13px] font-bold text-[#142d29]">OS Readiness Gate</span>
                            <ChipStatus variant="mint">Sync active</ChipStatus>
                        </div>
                    </div>
                    <Link
                        href="/admin/governance"
                        className="mt-2 inline-flex h-[42px] w-full items-center justify-center rounded-[12px] bg-white text-[13px] font-bold text-[#117b63] border border-[#dce6df]"
                    >
                        Integration monitor
                    </Link>
                </div>
            </section>

            {/* Operational Intelligence / Audit Log */}
            <section className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                <h2 className="text-[18px] font-extrabold text-[#142d29]">Operational intelligence & Audit Log</h2>
                {auditLogs.length === 0 ? (
                    <p className="text-[13px] text-[#647972]">Belum ada catatan audit terbaru.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-[13px]">
                            <thead>
                                <tr className="border-b border-[#dce6df] text-[#647972]">
                                    <th className="pb-2.5 font-semibold">Event</th>
                                    <th className="pb-2.5 font-semibold">Target</th>
                                    <th className="pb-2.5 font-semibold">Waktu</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#eef2f0]">
                                {auditLogs.map((log) => (
                                    <tr key={log.id}>
                                        <td className="py-3 font-bold text-[#142d29]">{log.action}</td>
                                        <td className="py-3 text-[#647972]">{log.target_type || '-'}</td>
                                        <td className="py-3 text-[#647972]">{log.created_at}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </EduWorkspaceLayout>
    );
}
