import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Save,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  DEFAULT_REPUTATION_SETTINGS,
  useWorkspaceStore,
  type ReputationSettings,
  type ReviewRecord,
  type SocialPlatform,
  type SocialPostRecord,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

const LOCAL_REVIEWS_KEY = 'landing-studio-reviews-v1';
const LOCAL_REP_CFG_KEY = 'landing-studio-rep-cfg-v1';
const LOCAL_SOCIAL_KEY = 'landing-studio-social-v1';

const PLATFORM_META: Record<SocialPlatform, { label: string; cls: string }> = {
  facebook: { label: 'Facebook Post', cls: 'bg-blue-500/20 text-blue-300' },
  tiktok: { label: 'TikTok Reels', cls: 'bg-pink-500/20 text-pink-300' },
  zalo: { label: 'Zalo OA', cls: 'bg-sky-500/20 text-sky-300' },
  linkedin: { label: 'LinkedIn', cls: 'bg-indigo-500/20 text-indigo-300' },
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const ReputationSocialPanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const user = useWorkspaceStore((s) => s.user);
  const projects = useWorkspaceStore((s) => s.projects);

  const [subTab, setSubTab] = useState<'reputation' | 'social'>('reputation');
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [repSettings, setRepSettings] = useState<ReputationSettings>(DEFAULT_REPUTATION_SETTINGS);
  const [reviewUserId, setReviewUserId] = useState<string>(user?.id || 'demo');
  const [posts, setPosts] = useState<SocialPostRecord[]>([]);
  const [platformFilter, setPlatformFilter] = useState<'all' | SocialPlatform>('all');
  const [selectedPageId, setSelectedPageId] = useState<string>(projects[0]?.id || '');

  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3600);
  };

  useEffect(() => {
    if (!token) {
      const now = new Date().toISOString();
      let localRevs = loadJson<ReviewRecord[]>(LOCAL_REVIEWS_KEY, []);
      if (localRevs.length === 0) {
        localRevs = [
          {
            id: 'rev_demo_1',
            customerName: 'Nguyễn Minh Anh',
            customerPhone: '0912888999',
            rating: 5,
            comment: 'Dịch vụ rất chuyên nghiệp, chuyên viên tư vấn cực kỳ tận tâm và không chèo kéo!',
            routedTo: 'google',
            status: 'published',
            createdAt: now,
          },
          {
            id: 'rev_demo_2',
            customerName: 'Phạm Hoàng Nam',
            customerPhone: '0908777666',
            rating: 3,
            comment: 'Hôm nay chờ hơi lâu khoảng 15 phút vì đông khách, mong shop cải thiện thêm.',
            routedTo: 'internal_feedback',
            status: 'internal',
            createdAt: now,
          },
        ];
        localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(localRevs));
      }
      setReviews(localRevs);
      setRepSettings(loadJson<ReputationSettings>(LOCAL_REP_CFG_KEY, DEFAULT_REPUTATION_SETTINGS));
      setPosts(loadJson<SocialPostRecord[]>(LOCAL_SOCIAL_KEY, []));
      return;
    }

    setLoading(true);
    Promise.all([saasApi.getReputation(), saasApi.listSocialPosts()])
      .then(([rRes, sRes]) => {
        setReviews(rRes.reviews);
        setRepSettings(rRes.settings);
        setReviewUserId(rRes.reviewLinkUserId);
        setPosts(sRes.posts);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const repStats = useMemo(() => {
    const total = reviews.length;
    const avg = total > 0 ? (reviews.reduce((a, r) => a + r.rating, 0) / total).toFixed(1) : '5.0';
    const shielded = reviews.filter((r) => r.routedTo === 'internal_feedback').length;
    const fiveStar = reviews.filter((r) => r.rating >= 4).length;
    return { total, avg, shielded, fiveStar };
  }, [reviews]);

  const reviewFunnelUrl = `${window.location.origin}/review/${reviewUserId || 'demo'}`;

  const handleSaveRepSettings = async () => {
    if (!token) {
      localStorage.setItem(LOCAL_REP_CFG_KEY, JSON.stringify(repSettings));
      flash('Đã lưu cấu hình Cổng Xin Đánh Giá 5★!');
      return;
    }
    try {
      await saasApi.saveReputationSettings(repSettings);
      flash('Đã đồng bộ cấu hình Reputation 5★ lên Cloudflare D1!');
    } catch {
      flash('Lỗi lưu cấu hình');
    }
  };

  const handleAiReplyReview = async (rev: ReviewRecord) => {
    if (!token) {
      const draft =
        rev.rating >= 4
          ? `Cảm ơn anh/chị ${rev.customerName} đã dành đánh giá ${rev.rating}★ tuyệt vời! Hẹn gặp lại anh/chị trong lần trải nghiệm tới ạ.`
          : `Chân thành xin lỗi anh/chị ${rev.customerName} về sự bất tiện vừa qua. Quản lý CSKH sẽ gọi trực tiếp trong 15 phút để hỗ trợ và gửi quà xin lỗi ạ!`;
      const next = reviews.map((r) => (r.id === rev.id ? { ...r, aiReplyDraft: draft, status: 'resolved' as const } : r));
      setReviews(next);
      localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(next));
      flash('✨ AI đã soạn phản hồi CSKH!');
      return;
    }
    try {
      const res = await saasApi.updateReview({ id: rev.id, status: 'resolved', generateAiReply: true });
      setReviews((prev) =>
        prev.map((r) => (r.id === rev.id ? { ...r, status: 'resolved', aiReplyDraft: res.aiReplyDraft } : r))
      );
      flash('✨ Workers AI đã soạn phản hồi CSKH chuyên nghiệp!');
    } catch {
      flash('Lỗi gọi AI soạn phản hồi');
    }
  };

  const handleGenerateSocial = async () => {
    const page = projects.find((p) => p.id === selectedPageId) || projects[0];
    const pageName = page?.name || repSettings.brandName || 'Thương hiệu của bạn';
    const pageSlug = page?.slug;
    setGenerating(true);
    try {
      if (!token) {
        const now = new Date().toISOString();
        const today = now.slice(0, 10);
        const demoPosts: SocialPostRecord[] = [
          {
            id: `soc_${Date.now()}_1`,
            platform: 'facebook',
            title: `[Facebook Sale] Bùng nổ ưu đãi từ ${pageName}`,
            content: `🔥 Trải nghiệm giải pháp dẫn đầu tại ${pageName} — Giảm ngay 30% cho 20 khách đăng ký sớm nhất tuần này!\n👉 Xem chi tiết: ${window.location.origin}${pageSlug ? `/p/${pageSlug}` : ''}`,
            hashtags: '#UuDai #LandingStudio #ChuyenDoiCao',
            scheduledDate: today,
            scheduledTime: '09:00',
            status: 'scheduled',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: `soc_${Date.now()}_2`,
            platform: 'tiktok',
            title: `[Kịch bản TikTok Reels 45s] Hook 3s cho ${pageName}`,
            content: `🎬 [0-3s]: "Đừng mua sản phẩm tương tự nếu bạn chưa biết bí mật này!"\n✨ [4-35s]: Quay cận cảnh trải nghiệm thực tế + review 5★ khách hàng.\n👉 [36-45s]: Bấm link Bio để nhận ưu đãi ngay hôm nay!`,
            hashtags: '#TikTokReels #ReviewThat',
            scheduledDate: today,
            scheduledTime: '19:30',
            status: 'scheduled',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: `soc_${Date.now()}_3`,
            platform: 'zalo',
            title: `[Zalo OA] Gửi mã VIP dành riêng khách quen`,
            content: `Chào anh/chị! ${pageName} vừa mở ưu đãi độc quyền cuối tuần. Nhắn "VIP" hoặc bấm link trang để giữ suất ưu tiên nhé!`,
            hashtags: '#ZaloOA #KhachHangVIP',
            scheduledDate: today,
            scheduledTime: '10:30',
            status: 'scheduled',
            createdAt: now,
            updatedAt: now,
          },
        ];
        const next = [...demoPosts, ...posts];
        setPosts(next);
        localStorage.setItem(LOCAL_SOCIAL_KEY, JSON.stringify(next));
        flash(`✨ Đã tạo ${demoPosts.length} bài viết đa kênh & kịch bản Reels cho "${pageName}"!`);
        return;
      }

      const res = await saasApi.aiGenerateSocialPlan({
        pageId: page?.id,
        pageName,
        pageSlug,
      });
      setPosts((prev) => [...res.posts, ...prev]);
      flash(`🚀 Workers AI đã tự động lập lịch ${res.posts.length} bài viết Social + Kịch bản TikTok Reels!`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi AI sinh nội dung Social');
    } finally {
      setGenerating(false);
    }
  };

  const filteredPosts = posts.filter((p) => platformFilter === 'all' || p.platform === platformFilter);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-950/50 via-slate-900 to-slate-950 p-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-[10px] font-black text-amber-300 ring-1 ring-amber-400/30">
            <Star className="h-3.5 w-3.5" /> PHASE 27 • REPUTATION 5★ MANAGEMENT & AI SOCIAL PLANNER (GHL)
          </div>
          <h2 className="mt-2 text-xl font-black text-white">
            Xin Đánh Giá 5★ Thông Minh (Chặn Review Xấu) & AI Lập Lịch Nội Dung Đa Kênh
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Khách chấm 4–5★ điều hướng sang Google Maps/Facebook; chấm 1–3★ giữ lại góp ý nội bộ + AI tự biến Landing Page thành 6 bài Social/Reels.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => setSubTab('reputation')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
              subTab === 'reputation' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Star className="h-3.5 w-3.5" /> Uy Tín & Review 5★ ({reviews.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('social')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
              subTab === 'social' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Share2 className="h-3.5 w-3.5" /> AI Social Planner ({posts.length})
          </button>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-amber-400" />
        </div>
      ) : subTab === 'reputation' ? (
        <div className="space-y-5">
          {/* KPIs + Public Review Link */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="grid grid-cols-3 gap-3 lg:col-span-7">
              <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4 text-center">
                <div className="text-[10px] font-bold text-amber-300 uppercase">Điểm Trung Bình</div>
                <div className="mt-1 text-3xl font-black text-amber-400">{repStats.avg}★</div>
              </div>
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-center">
                <div className="text-[10px] font-bold text-emerald-300 uppercase">Đẩy Google/FB (4–5★)</div>
                <div className="mt-1 text-3xl font-black text-emerald-400">{repStats.fiveStar}</div>
              </div>
              <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/20 p-4 text-center">
                <div className="text-[10px] font-bold text-indigo-300 uppercase">Đã Chắn Nội Bộ (1–3★)</div>
                <div className="mt-1 text-3xl font-black text-indigo-300">{repStats.shielded}</div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-400" /> Link Cổng Xin Đánh Giá 5★ Thông Minh
              </div>
              <div className="mt-2 truncate rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 font-mono text-[11px] text-indigo-300">
                {reviewFunnelUrl}
              </div>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(reviewFunnelUrl);
                    setCopiedId('reviewLink');
                    flash('Đã copy Link Xin Đánh Giá 5★ để gửi khách sau khi chốt đơn!');
                    window.setTimeout(() => setCopiedId(null), 2000);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-indigo-600 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  {copiedId === 'reviewLink' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy Link Gửi Khách
                </button>
                <a
                  href={`/review/${reviewUserId || 'demo'}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-amber-400"
                >
                  Mở thử <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Settings */}
            <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-4">
              <h3 className="text-xs font-black text-white uppercase">Cấu Hình Điều Hướng Đánh Giá</h3>
              <input
                type="text"
                value={repSettings.brandName}
                onChange={(e) => setRepSettings({ ...repSettings, brandName: e.target.value })}
                placeholder="Tên Thương Hiệu / Phòng Khám / Shop"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <input
                type="url"
                value={repSettings.googleReviewUrl}
                onChange={(e) => setRepSettings({ ...repSettings, googleReviewUrl: e.target.value })}
                placeholder="Link Google Maps Review (https://g.page/...)"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <input
                type="url"
                value={repSettings.facebookReviewUrl}
                onChange={(e) => setRepSettings({ ...repSettings, facebookReviewUrl: e.target.value })}
                placeholder="Link Facebook Fanpage Reviews"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <select
                value={repSettings.minPublicRating}
                onChange={(e) => setRepSettings({ ...repSettings, minPublicRating: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                <option value={4}>Từ 4★ trở lên → Sang Google/FB (1–3★ giữ nội bộ)</option>
                <option value={5}>Chỉ 5★ → Sang Google/FB (1–4★ giữ nội bộ)</option>
              </select>
              <button
                type="button"
                onClick={handleSaveRepSettings}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-black text-white hover:bg-emerald-500"
              >
                <Save className="h-3.5 w-3.5" /> Lưu Cấu Hình Cổng Review
              </button>
            </div>

            {/* Reviews Feed */}
            <div className="space-y-3 lg:col-span-8">
              {reviews.map((rev) => (
                <div key={rev.id} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-white">{rev.customerName}</span>
                      <span className="text-xs font-black text-amber-400">
                        {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                          rev.routedTo === 'internal_feedback'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {rev.routedTo === 'internal_feedback' ? '🛡️ Đã giữ góp ý nội bộ' : '🌐 Đã chuyển Google/FB'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAiReplyReview(rev)}
                      className="inline-flex items-center gap-1 rounded-lg border border-fuchsia-500/40 bg-fuchsia-500/10 px-2.5 py-1 text-[10px] font-bold text-fuchsia-300 hover:bg-fuchsia-600 hover:text-white"
                    >
                      <Sparkles className="h-3 w-3" /> AI Soạn Trả Lời CSKH
                    </button>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{rev.comment}</p>
                  {rev.aiReplyDraft && (
                    <div className="mt-3 rounded-xl border border-indigo-500/30 bg-indigo-950/30 p-3 text-xs text-indigo-200">
                      <div className="mb-1 text-[10px] font-black text-indigo-400">💬 GỢI Ý PHẢN HỒI AI:</div>
                      {rev.aiReplyDraft}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* AI SOCIAL CONTENT PLANNER */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-fuchsia-500/30 bg-fuchsia-950/20 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedPageId}
                onChange={(e) => setSelectedPageId(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-white"
              >
                {projects.length === 0 && <option value="">Thương hiệu hiện tại</option>}
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    Nguồn Landing Page: {p.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={generating}
                onClick={handleGenerateSocial}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-4 py-2 text-xs font-black text-white shadow-lg hover:brightness-110 disabled:opacity-50"
              >
                {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                ✨ AI Sinh 6 Bài Social & Kịch Bản Reels Cả Tuần
              </button>
            </div>

            <div className="flex gap-1">
              {(['all', 'facebook', 'tiktok', 'zalo', 'linkedin'] as const).map((pl) => (
                <button
                  key={pl}
                  type="button"
                  onClick={() => setPlatformFilter(pl)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                    platformFilter === pl ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400'
                  }`}
                >
                  {pl === 'all' ? 'Tất cả' : PLATFORM_META[pl].label}
                </button>
              ))}
            </div>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center text-xs text-slate-400">
              Chọn 1 Landing Page ở trên và bấm <strong>✨ AI Sinh 6 Bài Social & Kịch Bản Reels</strong> để tự động tạo lịch đăng bài cả tuần!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredPosts.map((post) => (
                <div key={post.id} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${PLATFORM_META[post.platform]?.cls || ''}`}>
                        {PLATFORM_META[post.platform]?.label || post.platform}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        📅 {post.scheduledDate} • {post.scheduledTime}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold text-white">{post.title}</h3>
                    <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-300">
                      {post.content}
                    </p>
                    {post.hashtags && (
                      <div className="mt-2 text-[11px] font-semibold text-indigo-400">{post.hashtags}</div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(`${post.content}\n\n${post.hashtags}`);
                        setCopiedId(post.id);
                        flash('Đã copy nội dung bài đăng + Hashtag!');
                        window.setTimeout(() => setCopiedId(null), 1800);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-indigo-600 hover:text-white"
                    >
                      {copiedId === post.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      Copy Đăng Ngay
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const next = posts.filter((x) => x.id !== post.id);
                        setPosts(next);
                        if (token) await saasApi.deleteSocialPost(post.id).catch(() => {});
                        else localStorage.setItem(LOCAL_SOCIAL_KEY, JSON.stringify(next));
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
