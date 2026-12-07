import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  GraduationCap,
  Heart,
  Loader2,
  MessageSquare,
  Pin,
  Send,
  Trophy,
} from 'lucide-react';
import {
  calculateCommunityLeaderboard,
  type CommunityGroup,
  type CommunityPost,
} from '@landing-studio/core';
import { saasApi } from '../lib/api';

const LOCAL_COMMUNITIES_KEY = 'landing-studio-communities-v1';

const CAT_LABELS: Record<CommunityPost['category'], string> = {
  discussion: '💬 Thảo luận',
  question: '❓ Hỏi đáp',
  win: '🏆 Khoe kết quả',
  resource: '🎁 Tài liệu VIP',
};

export const CommunityPublicPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [group, setGroup] = useState<CommunityGroup | null>(null);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [catFilter, setCatFilter] = useState<'all' | CommunityPost['category']>('all');
  const [loading, setLoading] = useState(true);

  const [authorName, setAuthorName] = useState(() => localStorage.getItem('ls_comm_author') || '');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newCat, setNewCat] = useState<CommunityPost['category']>('discussion');
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    saasApi
      .getPublicCommunity(slug)
      .then((res) => {
        setGroup(res.group);
        setPosts(res.posts);
      })
      .catch(() => {
        try {
          const raw = localStorage.getItem(LOCAL_COMMUNITIES_KEY);
          const list = raw ? (JSON.parse(raw) as CommunityGroup[]) : [];
          const found = list.find((g) => g.slug === slug);
          if (found) {
            setGroup(found);
            setPosts([
              {
                id: 'pst_demo_1',
                groupId: found.id,
                authorName: 'Admin TakiUni',
                category: 'resource',
                title: `👋 Chào mừng bạn đến với ${found.name}!`,
                body: 'Hãy giới thiệu bản thân và chia sẻ chiến dịch đầu tiên của bạn để nhận điểm Gamification nhé!',
                likesCount: 8,
                pinned: true,
                comments: [
                  {
                    id: 'cmt_1',
                    postId: 'pst_demo_1',
                    authorName: 'Nguyễn Minh Anh',
                    body: 'Tuyệt vời quá! Mình vừa tạo phễu Spa đầu tiên và có 12 lịch đặt hẹn hôm nay.',
                    createdAt: new Date().toISOString(),
                  },
                ],
                createdAt: new Date().toISOString(),
              },
            ]);
          }
        } catch {
          // ignore
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const leaderboard = useMemo(() => calculateCommunityLeaderboard(posts), [posts]);
  const filteredPosts = useMemo(
    () => posts.filter((p) => catFilter === 'all' || p.category === catFilter),
    [posts, catFilter]
  );

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !newTitle.trim() || !newBody.trim()) return;
    const name = authorName.trim() || 'Thành viên VIP';
    localStorage.setItem('ls_comm_author', name);

    try {
      const res = await saasApi.postPublicCommunity(slug, {
        action: 'create_post',
        authorName: name,
        category: newCat,
        title: newTitle.trim(),
        body: newBody.trim(),
      });
      if (res.post) setPosts((prev) => [res.post!, ...prev]);
    } catch {
      const localPost: CommunityPost = {
        id: `pst_${Date.now()}`,
        groupId: group?.id || '',
        authorName: name,
        category: newCat,
        title: newTitle.trim(),
        body: newBody.trim(),
        likesCount: 1,
        comments: [],
        createdAt: new Date().toISOString(),
      };
      setPosts((prev) => [localPost, ...prev]);
    }
    setNewTitle('');
    setNewBody('');
  };

  const handleLike = async (postId: string) => {
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likesCount: p.likesCount + 1 } : p)));
    if (slug) {
      saasApi.postPublicCommunity(slug, { action: 'like', postId }).catch(() => {});
    }
  };

  const handleComment = async (postId: string) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text || !slug) return;
    const name = authorName.trim() || 'Thành viên';
    localStorage.setItem('ls_comm_author', name);
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));

    try {
      const res = await saasApi.postPublicCommunity(slug, {
        action: 'comment',
        postId,
        authorName: name,
        body: text,
      });
      if (res.comment) {
        setPosts((prev) =>
          prev.map((p) => (p.id === postId ? { ...p, comments: [...(p.comments || []), res.comment!] } : p))
        );
      }
    } catch {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                comments: [
                  ...(p.comments || []),
                  { id: `cmt_${Date.now()}`, postId, authorName: name, body: text, createdAt: new Date().toISOString() },
                ],
              }
            : p
        )
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
        <h1 className="text-xl font-black">Không tìm thấy Cộng Đồng</h1>
        <Link to="/dashboard" className="mt-4 inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold">
          <ArrowLeft className="h-4 w-4" /> Về Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/95 px-4 py-4 backdrop-blur sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-black text-white">{group.name}</h1>
            <p className="text-xs text-slate-400">{group.description}</p>
          </div>
          {group.linkedCourseSlug && (
            <Link
              to={`/portal/${group.linkedCourseSlug}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-black text-white hover:bg-violet-500"
            >
              <GraduationCap className="h-4 w-4" /> Vào Lớp Học LMS
            </Link>
          )}
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 p-4 lg:grid-cols-12 lg:p-6">
        {/* Main Feed */}
        <main className="space-y-5 lg:col-span-8">
          {/* Post Composer */}
          <form onSubmit={handleCreatePost} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Tên hiển thị của bạn..."
                className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as CommunityPost['category'])}
                className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-bold text-white"
              >
                {Object.entries(CAT_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>
            <input
              required
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Tiêu đề bài viết / câu hỏi (+10 điểm Leaderboard)..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-bold text-white"
            />
            <textarea
              required
              rows={3}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Chia sẻ kinh nghiệm, kết quả hoặc câu hỏi của bạn..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-black text-white hover:bg-indigo-500"
              >
                <Send className="h-3.5 w-3.5" /> Đăng Bài (+10đ)
              </button>
            </div>
          </form>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'discussion', 'question', 'win', 'resource'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCatFilter(c)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  catFilter === c ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {c === 'all' ? 'Tất cả bài viết' : CAT_LABELS[c]}
              </button>
            ))}
          </div>

          {/* Posts */}
          <div className="space-y-4">
            {filteredPosts.map((post) => (
              <article key={post.id} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-black text-white">
                      {post.authorName.slice(0, 1).toUpperCase()}
                    </span>
                    <div>
                      <div className="font-extrabold text-white">{post.authorName}</div>
                      <div className="text-[10px] text-slate-500">
                        {new Date(post.createdAt).toLocaleString('vi-VN')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {post.pinned && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-black text-amber-300">
                        <Pin className="h-3 w-3" /> Ghim
                      </span>
                    )}
                    <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-300">
                      {CAT_LABELS[post.category] || post.category}
                    </span>
                  </div>
                </div>

                <h2 className="mt-3 text-base font-black text-white">{post.title}</h2>
                <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-300">{post.body}</p>

                <div className="mt-4 flex items-center gap-4 border-t border-slate-800 pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => handleLike(post.id)}
                    className="inline-flex items-center gap-1 font-bold text-rose-400 hover:text-rose-300"
                  >
                    <Heart className="h-4 w-4" /> {post.likesCount} Thích
                  </button>
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <MessageSquare className="h-4 w-4" /> {(post.comments || []).length} Bình luận
                  </span>
                </div>

                {/* Comments */}
                <div className="mt-3 space-y-2 border-t border-slate-800/70 pt-3">
                  {(post.comments || []).map((c) => (
                    <div key={c.id} className="rounded-xl bg-slate-950/70 px-3 py-2 text-xs">
                      <span className="font-extrabold text-indigo-300">{c.authorName}: </span>
                      <span className="text-slate-300">{c.body}</span>
                    </div>
                  ))}
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={commentInputs[post.id] || ''}
                      onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleComment(post.id);
                        }
                      }}
                      placeholder="Viết bình luận (+3 điểm)..."
                      className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleComment(post.id)}
                      className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-600"
                    >
                      Gửi
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </main>

        {/* Right Sidebar: Skool-style Gamification Leaderboard */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-amber-500/30 bg-slate-900/75 p-5">
            <div className="flex items-center gap-2 text-sm font-black text-amber-300">
              <Trophy className="h-5 w-5" /> Bảng Xếp Hạng Thành Viên
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Đăng bài +10đ • Bình luận +3đ • Nhận Thích +2đ
            </p>
            <div className="mt-4 space-y-2.5">
              {leaderboard.map((row, idx) => (
                <div
                  key={row.authorName}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-black ${
                        idx === 0
                          ? 'bg-amber-500 text-slate-950'
                          : idx === 1
                          ? 'bg-slate-300 text-slate-950'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="font-extrabold text-white">{row.authorName}</div>
                      <div className="text-[10px] text-indigo-300">{row.levelLabel}</div>
                    </div>
                  </div>
                  <div className="font-mono text-sm font-black text-amber-400">{row.points}đ</div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
