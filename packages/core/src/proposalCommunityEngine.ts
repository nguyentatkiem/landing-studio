import type {
  CommunityComment,
  CommunityLeaderboardEntry,
  CommunityPost,
  ProposalItem,
} from './types';

export const DEFAULT_PROPOSAL_TERMS =
  '1. Báo giá có hiệu lực trong vòng 14 ngày kể từ ngày phát hành.\n2. Khách hàng xác nhận ký điện tử và thanh toán khoản đặt cọc qua VietQR để kích hoạt triển khai ngay.\n3. Cam kết bàn giao đúng tiến độ, bảo hành và hỗ trợ kỹ thuật 1-1 trong suốt quá trình vận hành.';

export function calculateProposalTotals(
  items: ProposalItem[],
  depositPercent = 30
): { totalVnd: number; depositVnd: number; remainingVnd: number } {
  const totalVnd = (items || []).reduce((acc, it) => {
    if (it.optional && it.selected === false) return acc;
    const qty = Math.max(1, Number(it.qty || 1));
    const price = Math.max(0, Number(it.unitPriceVnd || 0));
    return acc + qty * price;
  }, 0);

  const pct = Math.min(100, Math.max(0, Number(depositPercent || 0)));
  const depositVnd = Math.round((totalVnd * pct) / 100);
  return {
    totalVnd,
    depositVnd,
    remainingVnd: Math.max(0, totalVnd - depositVnd),
  };
}

export function resolveCommunityLevel(points: number): { level: number; levelLabel: string } {
  if (points >= 120) return { level: 5, levelLabel: 'Huyền Thoại (Lv.5)' };
  if (points >= 70) return { level: 4, levelLabel: 'Chuyên Gia (Lv.4)' };
  if (points >= 35) return { level: 3, levelLabel: 'Tích Cực (Lv.3)' };
  if (points >= 15) return { level: 2, levelLabel: 'Đóng Góp (Lv.2)' };
  return { level: 1, levelLabel: 'Thành Viên Mới (Lv.1)' };
}

export function calculateCommunityLeaderboard(
  posts: CommunityPost[],
  comments: CommunityComment[] = []
): CommunityLeaderboardEntry[] {
  const map = new Map<
    string,
    { authorName: string; postsCount: number; commentsCount: number; likesReceived: number }
  >();

  const ensure = (name: string) => {
    const clean = (name || 'Thành viên').trim();
    let row = map.get(clean);
    if (!row) {
      row = { authorName: clean, postsCount: 0, commentsCount: 0, likesReceived: 0 };
      map.set(clean, row);
    }
    return row;
  };

  for (const p of posts || []) {
    const r = ensure(p.authorName);
    r.postsCount += 1;
    r.likesReceived += Math.max(0, Number(p.likesCount || 0));
    for (const c of p.comments || []) {
      ensure(c.authorName).commentsCount += 1;
    }
  }

  for (const c of comments || []) {
    ensure(c.authorName).commentsCount += 1;
  }

  return Array.from(map.values())
    .map((r) => {
      const points = r.postsCount * 10 + r.commentsCount * 3 + r.likesReceived * 2;
      const { level, levelLabel } = resolveCommunityLevel(points);
      return {
        ...r,
        points,
        level,
        levelLabel,
      };
    })
    .sort((a, b) => b.points - a.points);
}
