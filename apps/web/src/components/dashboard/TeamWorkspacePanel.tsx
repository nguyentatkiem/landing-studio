import React, { useEffect, useState } from 'react';
import {
  Activity,
  Loader2,
  Mail,
  Shield,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  useWorkspaceStore,
  type ActivityLogItem,
  type WorkspaceMember,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

const ROLE_LABELS: Record<WorkspaceMember['role'], string> = {
  admin: 'Quản trị (Admin)',
  editor: 'Biên tập viên (Editor)',
  viewer: 'Chỉ xem (Viewer)',
};

export const TeamWorkspacePanel: React.FC = () => {
  const user = useWorkspaceStore((s) => s.user);
  const token = useWorkspaceStore((s) => s.token);

  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [role, setRole] = useState<WorkspaceMember['role']>('editor');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTeam = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await saasApi.listTeam();
      setMembers(res.members);
      setLogs(res.logs);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError('Vui lòng đăng nhập Cloud D1 để mời thành viên cộng tác.');
      return;
    }
    setSubmitting(true);
    try {
      await saasApi.inviteMember({ memberEmail, memberName, role });
      setMemberEmail('');
      setMemberName('');
      await loadTeam();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể mời thành viên');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (id: string, nextRole: WorkspaceMember['role']) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role: nextRole } : m)));
    try {
      await saasApi.updateMemberRole(id, nextRole);
    } catch {
      await loadTeam();
    }
  };

  const handleRemove = async (id: string) => {
    if (!window.confirm('Gỡ thành viên này khỏi Workspace?')) return;
    setMembers((prev) => prev.filter((m) => m.id !== id));
    try {
      await saasApi.removeMember(id);
      await loadTeam();
    } catch {
      await loadTeam();
    }
  };

  return (
    <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: Members & Invite */}
      <div className="space-y-5 lg:col-span-7">
        {/* Invite Card */}
        <form
          onSubmit={handleInvite}
          className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5"
        >
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-indigo-400" />
            <h3 className="text-sm font-extrabold text-white">Mời Thành Viên Cộng Tác Workspace</h3>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Phân quyền đội ngũ Marketing, Designer và Sales cùng quản lý Landing Page & Leads CRM.
          </p>

          {error && (
            <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <input
              type="text"
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              placeholder="Tên thành viên"
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500 sm:col-span-3"
            />
            <div className="relative sm:col-span-4">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                required
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                placeholder="email@team.vn"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pr-3 pl-8 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as WorkspaceMember['role'])}
              className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs font-semibold text-slate-200 outline-none sm:col-span-3"
            >
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
              <option value="viewer">Viewer</option>
            </select>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50 sm:col-span-2"
            >
              {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Mời'}
            </button>
          </div>
        </form>

        {/* Members List */}
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-white">
              <Users className="h-4 w-4 text-cyan-400" />
              Danh sách thành viên ({members.length + (user ? 1 : 0)})
            </div>
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />}
          </div>

          <div className="divide-y divide-slate-800/80">
            {user && (
              <div className="flex items-center justify-between px-5 py-3">
                <div>
                  <div className="text-xs font-extrabold text-white">{user.name} (Bạn)</div>
                  <div className="text-[11px] text-slate-400">{user.email}</div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold text-amber-300">
                  <Shield className="h-3 w-3" /> Chủ Workspace
                </span>
              </div>
            )}

            {members.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-slate-500">
                Chưa có thành viên nào khác. Hãy mời Designer, Marketer hoặc Sales vào Workspace!
              </div>
            ) : (
              members.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div>
                    <div className="text-xs font-bold text-white">{m.memberName}</div>
                    <div className="text-[11px] text-slate-400">{m.memberEmail}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={m.role}
                      onChange={(e) => handleRoleChange(m.id, e.target.value as WorkspaceMember['role'])}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-bold text-slate-200 outline-none"
                    >
                      {(Object.keys(ROLE_LABELS) as Array<WorkspaceMember['role']>).map((r) => (
                        <option key={r} value={r}>
                          {ROLE_LABELS[r]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemove(m.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Right: Activity Logs */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75 lg:col-span-5">
        <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-3.5 text-xs font-extrabold text-white">
          <Activity className="h-4 w-4 text-emerald-400" />
          Nhật Ký Hoạt Động Workspace
        </div>
        {logs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            Mọi thao tác quản trị thành viên và thay đổi Workspace sẽ được ghi nhận tại đây.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {logs.map((l) => (
              <div key={l.id} className="px-5 py-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-indigo-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-300">
                    {l.action}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {new Date(l.createdAt).toLocaleString('vi-VN')}
                  </span>
                </div>
                <div className="mt-1 font-medium text-slate-200">{l.targetName}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
