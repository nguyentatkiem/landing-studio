import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  MessageCircle,
  Plus,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useWorkspaceStore, type CommunityGroup } from '@landing-studio/core';
import { saasApi } from '../../lib/api';

const LOCAL_COMMUNITIES_KEY = 'landing-studio-communities-v1';

function loadLocalCommunities(): CommunityGroup[] {
  try {
    const raw = localStorage.getItem(LOCAL_COMMUNITIES_KEY);
    return raw ? (JSON.parse(raw) as CommunityGroup[]) : [];
  } catch {
    return [];
  }
}

export const CommunityPanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const [groups, setGroups] = useState<CommunityGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [linkedCourseSlug, setLinkedCourseSlug] = useState('pheu-ban-hang-x3');

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3600);
  };

  useEffect(() => {
    if (!token) {
      let local = loadLocalCommunities();
      if (local.length === 0) {
        local = [
          {
            id: 'grp_demo_1',
            slug: 'cong-dong-tang-truong-vip',
            name: 'Cộng Đồng Thực Chiến Phễu & Marketing AI 2026',
            description: 'Hỏi đáp 24/7, chia sẻ case study chốt đơn, tích điểm Leaderboard mở khóa tài liệu VIP.',
            linkedCourseSlug: 'pheu-ban-hang-x3',
            postsCount: 3,
            createdAt: new Date().toISOString(),
          },
        ];
        localStorage.setItem(LOCAL_COMMUNITIES_KEY, JSON.stringify(local));
      }
      setGroups(local);
      return;
    }

    setLoading(true);
    saasApi
      .listCommunities()
      .then((res) => setGroups(res.groups))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (!token) {
      const created: CommunityGroup = {
        id: `grp_${Date.now().toString(36)}`,
        slug: `cong-dong-${Date.now().toString(36)}`,
        name: name.trim(),
        description: description.trim() || 'Không gian thảo luận & kết nối thành viên VIP.',
        linkedCourseSlug: linkedCourseSlug.trim(),
        postsCount: 1,
        createdAt: new Date().toISOString(),
      };
      const next = [created, ...groups];
      setGroups(next);
      localStorage.setItem(LOCAL_COMMUNITIES_KEY, JSON.stringify(next));
      setName('');
      setDescription('');
      flash(`🎉 Đã mở Cộng đồng /community/${created.slug}!`);
      return;
    }

    try {
      const res = await saasApi.createCommunity({
        name: name.trim(),
        description: description.trim(),
        linkedCourseSlug: linkedCourseSlug.trim(),
      });
      setGroups((prev) => [res.group, ...prev]);
      setName('');
      setDescription('');
      flash(`🚀 Đã tạo Cộng đồng chuẩn Skool tại /community/${res.group.slug}!`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi tạo cộng đồng');
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/60 via-slate-900 to-slate-950 p-5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-[10px] font-black text-indigo-300 ring-1 ring-indigo-400/30">
          <Trophy className="h-3.5 w-3.5" /> PHASE 32 • COMMUNITY GROUPS & GAMIFICATION LEADERBOARD (SKOOL)
        </div>
        <h2 className="mt-2 text-xl font-black text-white">
          Cộng Đồng Học Viên / Khách VIP & Bảng Xếp Hạng Tích Điểm (`/community/:slug`)
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Gắn liền với Khóa học LMS — thành viên đăng bài (+10đ), bình luận (+3đ), nhận tim (+2đ) để thăng hạng Level 1 → Level 5!
        </p>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}

      <form onSubmit={handleCreate} className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:grid-cols-12">
        <input
          required
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tên Cộng đồng mới (VD: Học Viện Chốt Đơn VIP) *"
          className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-4"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Mô tả ngắn cộng đồng..."
          className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-4"
        />
        <input
          type="text"
          value={linkedCourseSlug}
          onChange={(e) => setLinkedCourseSlug(e.target.value)}
          placeholder="Slug Khóa học liên kết"
          className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-indigo-300 sm:col-span-2"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-black text-white hover:bg-indigo-500 sm:col-span-2"
        >
          <Plus className="h-4 w-4" /> Mở Nhóm
        </button>
      </form>

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {groups.map((g) => (
            <div key={g.id} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-black text-emerald-300">
                    <MessageCircle className="h-3 w-3" /> {g.postsCount || 0} bài thảo luận
                  </span>
                  <h3 className="mt-2 text-base font-black text-white">{g.name}</h3>
                  <p className="mt-1 text-xs text-slate-400">{g.description}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const next = groups.filter((x) => x.id !== g.id);
                    setGroups(next);
                    if (token) await saasApi.deleteCommunity(g.id).catch(() => {});
                    else localStorage.setItem(LOCAL_COMMUNITIES_KEY, JSON.stringify(next));
                  }}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-600 hover:text-white"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const url = `${window.location.origin}/community/${g.slug}`;
                    navigator.clipboard?.writeText(url);
                    setCopiedSlug(g.slug);
                    flash(`Đã copy Link Cộng Đồng: ${url}`);
                    window.setTimeout(() => setCopiedSlug(null), 1800);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-950 py-2 text-xs font-bold text-slate-200 hover:border-indigo-500"
                >
                  {copiedSlug === g.slug ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy Link Cộng Đồng
                </button>
                <a
                  href={`/community/${g.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  Vào Cộng Đồng <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
