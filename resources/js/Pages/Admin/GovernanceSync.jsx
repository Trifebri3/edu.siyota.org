import React from 'react';
import { Head, router } from '@inertiajs/react';
import EduWorkspaceLayout from '@/Layouts/EduWorkspaceLayout';
import { ChipStatus } from '@/Components/EduUI';

export default function GovernanceSync({ users = [], classes = [] }) {
    const updateRole = (userId, role) => {
        router.patch(`/admin/users/${userId}/role`, { role }, { preserveScroll: true });
    };

    const approveQa = (classId) => {
        router.patch(`/admin/classes/${classId}/qa-approve`, {}, { preserveScroll: true });
    };

    return (
        <EduWorkspaceLayout workspace="super_admin" breadcrumb="Governance & Sync">
            <Head title="Governance & Access Control · YOTA EDU 2.0" />

            <div>
                <h1 className="text-[28px] font-extrabold tracking-tight text-[#142d29]">Access Control & Learning Governance</h1>
                <p className="text-[13px] text-[#647972]">
                    Atur peran workspace (Learner, Class Manager, Mentor, Super Admin) dan validasi mutu kelas sebelum publikasi.
                </p>
            </div>

            {/* User Role Table */}
            <section className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                <h2 className="text-[18px] font-extrabold text-[#142d29]">Manajemen Peran Pengguna ({users.length})</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-[13px]">
                        <thead>
                            <tr className="border-b border-[#dce6df] text-[#647972]">
                                <th className="pb-2.5 font-semibold">Nama & Email</th>
                                <th className="pb-2.5 font-semibold">YOTA ID</th>
                                <th className="pb-2.5 font-semibold">Peran Workspace</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#eef2f0]">
                            {users.map((u) => (
                                <tr key={u.id}>
                                    <td className="py-3">
                                        <p className="font-bold text-[#142d29]">{u.full_name}</p>
                                        <p className="text-[11px] text-[#647972]">{u.email}</p>
                                    </td>
                                    <td className="py-3 font-mono text-[12px] text-[#647972]">{u.yota_id}</td>
                                    <td className="py-3">
                                        <select
                                            value={u.role}
                                            onChange={(e) => updateRole(u.id, e.target.value)}
                                            className="rounded-[10px] border border-[#dce6df] bg-white px-3 py-1.5 text-[12px] font-bold text-[#142d29]"
                                        >
                                            <option value="learner">learner</option>
                                            <option value="class_manager">class_manager</option>
                                            <option value="mentor">mentor</option>
                                            <option value="super_admin">super_admin</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* QA Approval */}
            <section className="rounded-[20px] border border-[#dce6df] bg-white p-6 space-y-4">
                <h2 className="text-[18px] font-extrabold text-[#142d29]">Quality Assurance Kelas</h2>
                <div className="space-y-2.5">
                    {classes.map((cls) => (
                        <div key={cls.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#dce6df] p-4">
                            <div>
                                <p className="text-[14px] font-bold text-[#142d29]">{cls.title}</p>
                                <p className="text-[12px] text-[#647972]">{cls.code} v{cls.version} · QA: {cls.qa_status}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <ChipStatus variant={cls.qa_status === 'approved' ? 'mint' : 'amber'}>{cls.qa_status}</ChipStatus>
                                {cls.qa_status !== 'approved' && (
                                    <button
                                        type="button"
                                        onClick={() => approveQa(cls.id)}
                                        className="rounded-[10px] bg-[#117b63] px-3 py-1.5 text-[12px] font-bold text-white"
                                    >
                                        Setujui QA
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </EduWorkspaceLayout>
    );
}
