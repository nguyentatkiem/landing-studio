import { errorJson, json, type PagesContext } from '../../_lib/env';

function stripHtml(html: string): { title: string; description: string; snippet: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i);
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return {
    title: (titleMatch?.[1] || '').trim().slice(0, 120),
    description: (descMatch?.[1] || '').trim().slice(0, 260),
    snippet: cleaned.slice(0, 2400),
  };
}

export const onRequestPost = async ({ request, env }: PagesContext) => {
  try {
    const body = (await request.json().catch(() => ({}))) as { url?: string; language?: 'vi' | 'en' };
    const rawUrl = (body.url || '').trim();
    if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
      return errorJson('Vui lòng nhập URL hợp lệ bắt đầu bằng https://', 400);
    }

    let extracted = { title: '', description: '', snippet: '' };
    try {
      const resp = await fetch(rawUrl, {
        headers: { 'user-agent': 'Mozilla/5.0 LandingStudio-Bot/1.0' },
      });
      if (resp.ok) {
        const html = await resp.text();
        extracted = stripHtml(html);
      }
    } catch {
      // Fallback to URL hostname if target blocks bots
    }

    const host = new URL(rawUrl).hostname.replace(/^www\./, '');
    const baseTitle = extracted.title || `Giải pháp từ ${host}`;
    const baseDesc =
      extracted.description ||
      `Khám phá sản phẩm & dịch vụ nổi bật từ ${host}, tối ưu chuyển đổi và chốt đơn nhanh chóng.`;

    if (env.AI) {
      try {
        const aiRes = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
          messages: [
            {
              role: 'system',
              content:
                'You are a top Vietnamese conversion copywriter. Return ONLY valid JSON with keys: pageName, brand, primaryColor, heroBadge, heroTitle, heroSubtitle, heroCta, features (array of 3 {title, description}), stats (array of 4 {value, label}), testimonials (array of 2 {quote, author, role}), faqs (array of 3 {question, answer}), ctaTitle, ctaSubtitle, formTitle, formSubmit.',
            },
            {
              role: 'user',
              content: `Analyze this webpage and create a high-converting Vietnamese Landing Page JSON:\nURL: ${rawUrl}\nTitle: ${baseTitle}\nDescription: ${baseDesc}\nContent excerpt: ${extracted.snippet.slice(
                0,
                1600
              )}`,
            },
          ],
          max_tokens: 1400,
        });
        const text = String(aiRes?.response || '');
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed?.heroTitle) {
            return json({ copy: parsed, engine: 'workers-ai-url-clone', sourceUrl: rawUrl });
          }
        }
      } catch {
        // fall through to smart structured synthesis
      }
    }

    return json({
      engine: 'smart-url-extractor',
      sourceUrl: rawUrl,
      copy: {
        pageName: baseTitle,
        brand: host.toUpperCase(),
        primaryColor: '#6366f1',
        heroBadge: `✨ TRÍCH XUẤT TỪ ${host.toUpperCase()}`,
        heroTitle: baseTitle,
        heroSubtitle: baseDesc,
        heroCta: 'Nhận Tư Vấn & Báo Giá Ngay →',
        features: [
          { title: 'Chất lượng vượt trội đã kiểm chứng', description: baseDesc.slice(0, 120) },
          { title: 'Triển khai nhanh chóng & chuyên nghiệp', description: 'Đội ngũ hỗ trợ tận tâm 24/7, quy trình minh bạch rõ ràng.' },
          { title: 'Cam kết hài lòng & bảo hành đầy đủ', description: 'Chính sách hỗ trợ hậu mãi rõ ràng, bảo vệ quyền lợi khách hàng.' },
        ],
        stats: [
          { value: '10.000+', label: 'Khách hàng tin dùng' },
          { value: '4.9/5★', label: 'Đánh giá hài lòng' },
          { value: '24/7', label: 'Hỗ trợ nhanh chóng' },
          { value: '100%', label: 'Cam kết chính hãng' },
        ],
        testimonials: [
          { quote: 'Sản phẩm chất lượng rất tốt, tư vấn nhiệt tình và giao đúng hẹn!', author: 'Minh Anh', role: 'Khách hàng xác thực' },
          { quote: 'Rất đáng đầu tư, trải nghiệm vượt ngoài mong đợi của mình.', author: 'Quốc Bảo', role: 'Khách hàng doanh nghiệp' },
        ],
        faqs: [
          { question: 'Làm thế nào để nhận báo giá ưu đãi nhất?', answer: 'Để lại SĐT tại Form cuối trang, chuyên viên sẽ liên hệ tư vấn trong 15 phút.' },
          { question: 'Chính sách bảo hành & đổi trả như thế nào?', answer: 'Hỗ trợ kiểm tra trước khi nhận và bảo hành chính hãng đầy đủ.' },
          { question: 'Có hỗ trợ giao hàng toàn quốc không?', answer: 'Có, giao nhanh toàn quốc và hỗ trợ nhiều phương thức thanh toán.' },
        ],
        ctaTitle: 'Sẵn Sàng Trải Nghiệm Ngay Hôm Nay?',
        ctaSubtitle: 'Đăng ký ngay để nhận ưu đãi đặc biệt dành riêng cho khách hàng mới.',
        formTitle: 'Đăng Ký Nhận Ưu Đãi & Tư Vấn Miễn Phí',
        formSubmit: 'Gửi Yêu Cầu Ngay',
      },
    });
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Không thể phân tích URL', 500);
  }
};
