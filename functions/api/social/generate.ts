import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

function dateOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function buildFallbackPosts(pageName: string, pageUrl: string) {
  return [
    {
      platform: 'facebook',
      title: `[Facebook Sale] Ưu đãi đặc biệt từ ${pageName}`,
      content: `🔥 Bạn đã sẵn sàng trải nghiệm giải pháp bứt phá từ ${pageName} chưa?\n\n✅ Tiết kiệm 50% thời gian & chi phí ngay từ ngày đầu\n✅ Hỗ trợ 1-1 tận tâm kèm bảo hành uy tín\n✅ Quà tặng độc quyền chỉ áp dụng cho 30 khách đăng ký tuần này!\n\n👉 Xem chi tiết & giữ suất ưu đãi tại đây: ${pageUrl}`,
      hashtags: '#UuDaiHomNay #ChuyenDoiCao #LandingStudio',
      scheduledDate: dateOffset(0),
      scheduledTime: '09:00',
    },
    {
      platform: 'tiktok',
      title: `[Kịch bản TikTok Reels 45s] Hook 3 giây cực hút cho ${pageName}`,
      content: `🎬 [0-3s HOOK]: "Đừng bỏ tiền ra mua dịch vụ tương tự trước khi xem hết 30 giây này!"\n🎯 [4-20s VẤN ĐỀ]: 90% khách hàng gặp cảnh tốn tiền nhưng không hiệu quả vì thiếu quy trình chuẩn.\n✨ [21-38s GIẢI PHÁP]: Quay cận cảnh trải nghiệm thực tế tại ${pageName} + phản hồi khách hàng 5★.\n🔥 [39-45s CTA]: "Bấm link ở Bio hoặc bình luận 'TƯ VẤN' để nhận suất ưu đãi hôm nay nhé!"`,
      hashtags: '#TikTokReels #ReviewThat #XuHuong2026',
      scheduledDate: dateOffset(1),
      scheduledTime: '19:30',
    },
    {
      platform: 'zalo',
      title: `[Zalo OA Broadcast] Thư mời ưu đãi khách hàng thân thiết`,
      content: `Chào anh/chị! ${pageName} vừa mở đợt ưu đãi đặc quyền dành riêng cho khách hàng theo dõi Zalo OA. Bấm link bên dưới để nhận voucher & đặt lịch ưu tiên không cần chờ đợi: ${pageUrl}`,
      hashtags: '#ZaloOA #KhachHangVIP',
      scheduledDate: dateOffset(2),
      scheduledTime: '10:30',
    },
    {
      platform: 'facebook',
      title: `[Facebook Storytelling] Câu chuyện thay đổi thực tế của khách hàng`,
      content: `💡 Trước đây nhiều khách hàng cũng từng băn khoăn y như bạn trước khi biết đến ${pageName}...\n\nChỉ sau 14 ngày áp dụng đúng giải pháp, kết quả đã vượt ngoài mong đợi với tỷ lệ hài lòng 4.9/5★.\n\n📩 Comment "QUAN TÂM" hoặc xem chi tiết ngay: ${pageUrl}`,
      hashtags: '#CaseStudy #Feedback5Sao',
      scheduledDate: dateOffset(3),
      scheduledTime: '20:00',
    },
    {
      platform: 'linkedin',
      title: `[LinkedIn Insight] Bài học tăng trưởng cùng ${pageName}`,
      content: `Trong thị trường cạnh tranh khốc liệt năm 2026, tốc độ phản hồi và trải nghiệm cá nhân hóa quyết định 70% tỷ lệ chốt đơn. Khám phá cách ${pageName} tối ưu trọn bộ quy trình từ thu Lead đến chăm sóc khách hàng: ${pageUrl}`,
      hashtags: '#GrowthMarketing #B2BVietnam #Automation',
      scheduledDate: dateOffset(4),
      scheduledTime: '08:30',
    },
    {
      platform: 'tiktok',
      title: `[TikTok FAQ 30s] Giải đáp 3 thắc mắc phổ biến nhất`,
      content: `❓ Câu 1: Bao lâu thấy hiệu quả? — Rõ rệt ngay từ lần trải nghiệm đầu tiên.\n❓ Câu 2: Có cam kết không? — Bảo hành minh bạch & đồng hành 1-1.\n❓ Câu 3: Đăng ký ở đâu để có giá tốt nhất? — Bấm ngay link ${pageUrl} trong hôm nay!`,
      hashtags: '#HoiDap #KienThuc #Sale',
      scheduledDate: dateOffset(5),
      scheduledTime: '18:00',
    },
  ];
}

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as {
    pageId?: string;
    pageName?: string;
    pageSlug?: string;
  };

  const origin = new URL(request.url).origin;
  const pageName = String(body.pageName || 'Thương hiệu của bạn').trim();
  const pageUrl = body.pageSlug ? `${origin}/p/${body.pageSlug}` : origin;

  let generated = buildFallbackPosts(pageName, pageUrl);
  let engine = 'preset';

  if (env.AI) {
    try {
      const aiRes = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
        messages: [
          {
            role: 'system',
            content:
              'You are a top Vietnamese Social Media Strategist. Return ONLY valid JSON: {"posts":[{"platform":"facebook|tiktok|zalo|linkedin","title":"...","content":"...","hashtags":"#..."}]} with 6 high-converting posts.',
          },
          {
            role: 'user',
            content: `Tạo lịch nội dung 6 bài đa kênh (2 Facebook, 2 kịch bản TikTok Reels, 1 Zalo OA, 1 LinkedIn) quảng bá cho Landing Page "${pageName}" (${pageUrl}). Viết tự nhiên bằng tiếng Việt, có CTA rõ ràng.`,
          },
        ],
        max_tokens: 1800,
      });
      const raw = String(aiRes?.response || '');
      const s = raw.indexOf('{');
      const e = raw.lastIndexOf('}');
      if (s >= 0 && e > s) {
        const parsed = JSON.parse(raw.slice(s, e + 1));
        if (Array.isArray(parsed?.posts) && parsed.posts.length >= 3) {
          generated = parsed.posts.slice(0, 6).map((p: any, idx: number) => ({
            platform: ['facebook', 'tiktok', 'zalo', 'linkedin'].includes(p.platform) ? p.platform : 'facebook',
            title: String(p.title || `Bài viết #${idx + 1} - ${pageName}`),
            content: String(p.content || ''),
            hashtags: String(p.hashtags || '#Marketing #LandingStudio'),
            scheduledDate: dateOffset(idx),
            scheduledTime: idx % 2 === 0 ? '09:00' : '19:30',
          }));
          engine = 'workers-ai';
        }
      }
    } catch {
      // keep fallback
    }
  }

  const now = new Date().toISOString();
  const savedPosts = [];
  for (const item of generated) {
    const id = `soc_${randomHex(6)}`;
    await env.DB.prepare(
      `INSERT INTO social_posts (id, user_id, platform, title, content, hashtags, scheduled_date, scheduled_time, status, source_page_id, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'scheduled', ?9, ?10, ?10)`
    )
      .bind(
        id,
        user.id,
        item.platform,
        item.title,
        item.content,
        item.hashtags,
        item.scheduledDate,
        item.scheduledTime,
        String(body.pageId || ''),
        now
      )
      .run();
    savedPosts.push({
      id,
      ...item,
      status: 'scheduled',
      sourcePageId: String(body.pageId || ''),
      createdAt: now,
      updatedAt: now,
    });
  }

  return json({ posts: savedPosts, engine }, 201);
};
