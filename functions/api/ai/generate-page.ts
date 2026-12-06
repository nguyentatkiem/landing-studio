import { errorJson, json, type PagesContext } from '../../_lib/env';

interface AiCopyPayload {
  brand: string;
  primaryColor: string;
  badge: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaLabel: string;
  featuresTitle: string;
  features: Array<{ title: string; description: string }>;
  stats: Array<{ value: string; label: string }>;
  pricing: Array<{ name: string; price: string; desc: string }>;
  testimonials: Array<{ quote: string; author: string; role: string }>;
  faqs: Array<{ question: string; answer: string }>;
  formTitle: string;
  formSubtitle: string;
  submitText: string;
}

function buildFallbackCopy(prompt: string, industry: string, language: string): AiCopyPayload {
  const cleanTopic = prompt.trim().slice(0, 72) || 'Giải pháp đột phá cho doanh nghiệp';
  const isEn = language === 'en';
  const colorByIndustry: Record<string, string> = {
    saas: '#6366f1',
    ecommerce: '#e11d48',
    course: '#10b981',
    'real-estate': '#b45309',
    agency: '#0f172a',
  };

  if (isEn) {
    return {
      brand: cleanTopic.split(/\s+/).slice(0, 2).join(' ') || 'NovaLaunch',
      primaryColor: colorByIndustry[industry] || '#6366f1',
      badge: '✨ AI-Crafted High-Conversion Offer',
      heroTitle: `${cleanTopic} — Built for Rapid Growth`,
      heroSubtitle: `Unlock measurable results faster with a proven system tailored around ${cleanTopic}. Launch in minutes with zero friction.`,
      ctaLabel: 'Get Started Free →',
      featuresTitle: 'Why Customers Choose Us',
      features: [
        { title: 'Fast Implementation', description: `Start seeing results from ${cleanTopic} on day one with guided onboarding.` },
        { title: 'Higher Conversion Rate', description: 'Engineered with proven messaging, social proof, and frictionless checkout.' },
        { title: 'Dedicated 24/7 Support', description: 'Our specialists monitor performance and support your team every step.' },
      ],
      stats: [
        { value: '10,000+', label: 'Happy Customers' },
        { value: '3.4x', label: 'Average ROI Lift' },
        { value: '99.9%', label: 'Satisfaction Score' },
        { value: '24/7', label: 'Live Support' },
      ],
      pricing: [
        { name: 'Starter', price: '$29/mo', desc: 'Everything you need to launch and validate quickly.' },
        { name: 'Growth Pro', price: '$79/mo', desc: 'Full automation, priority support, and unlimited campaigns.' },
        { name: 'Enterprise', price: '$199/mo', desc: 'Custom SLA, dedicated strategist, and white-label tools.' },
      ],
      testimonials: [
        { quote: `Switching to this solution for ${cleanTopic} doubled our qualified leads in 30 days.`, author: 'Sarah Chen', role: 'VP Marketing' },
        { quote: 'Clean experience, instant setup, and real measurable revenue growth.', author: 'David Tran', role: 'Founder' },
        { quote: 'Best investment our growth team made this year.', author: 'Elena Brooks', role: 'Growth Lead' },
      ],
      faqs: [
        { question: 'How quickly can I get started?', answer: 'You can launch within 5 minutes right after signing up.' },
        { question: 'Is there a satisfaction guarantee?', answer: 'Yes, we offer a 14-day no-questions-asked guarantee.' },
        { question: 'Can I upgrade or cancel anytime?', answer: 'Absolutely — full flexibility with zero lock-in.' },
      ],
      formTitle: 'Claim Your Exclusive Offer Today',
      formSubtitle: 'Leave your details below and our team will reach out within 15 minutes.',
      submitText: 'Get Instant Access',
    };
  }

  return {
    brand: cleanTopic.split(/\s+/).slice(0, 3).join(' ') || 'LandingStudio',
    primaryColor: colorByIndustry[industry] || '#6366f1',
    badge: '🚀 Ưu đãi độc quyền ra mắt 2026',
    heroTitle: `${cleanTopic} — Giải pháp đột phá tăng trưởng ngay hôm nay`,
    heroSubtitle: `Khám phá trải nghiệm khác biệt dành riêng cho nhu cầu ${cleanTopic}. Tiết kiệm 80% thời gian, tối ưu chi phí và bứt phá kết quả ngay từ tuần đầu tiên.`,
    ctaLabel: 'Đăng ký nhận ưu đãi ngay →',
    featuresTitle: 'Vì sao hàng nghìn khách hàng tin chọn?',
    features: [
      { title: 'Triển khai siêu tốc', description: `Dễ dàng áp dụng ${cleanTopic} ngay lập tức với quy trình tối ưu từng bước.` },
      { title: 'Hiệu quả đo lường rõ ràng', description: 'Tập trung vào kết quả thực tế giúp gia tăng doanh thu và tiết kiệm chi phí.' },
      { title: 'Đồng hành hỗ trợ 1-1', description: 'Đội ngũ chuyên gia luôn sẵn sàng tư vấn 24/7 trong suốt quá trình sử dụng.' },
    ],
    stats: [
      { value: '15,000+', label: 'Khách hàng tin dùng' },
      { value: '3.2x', label: 'Tăng hiệu suất chuyển đổi' },
      { value: '98.9%', label: 'Đánh giá 5 sao' },
      { value: '15 phút', label: 'Phản hồi tư vấn' },
    ],
    pricing: [
      { name: 'Cơ bản', price: '490K', desc: 'Đầy đủ tính năng cốt lõi để bắt đầu trải nghiệm ngay hôm nay.' },
      { name: 'Chuyên nghiệp', price: '990K', desc: 'Gói phổ biến nhất — tặng kèm quà tặng độc quyền & hỗ trợ ưu tiên.' },
      { name: 'Doanh nghiệp', price: '2.490K', desc: 'Triển khai trọn gói theo yêu cầu riêng kèm chuyên viên phụ trách.' },
    ],
    testimonials: [
      { quote: `Rất ấn tượng với chất lượng của ${cleanTopic}, kết quả vượt xa mong đợi chỉ sau 2 tuần!`, author: 'Nguyễn Minh Tuấn', role: 'Giám đốc kinh doanh' },
      { quote: 'Đội ngũ hỗ trợ cực kỳ tận tâm, quy trình rõ ràng minh bạch.', author: 'Trần Ngọc Lan', role: 'Chủ doanh nghiệp' },
      { quote: 'Đầu tư xứng đáng nhất năm nay cho team của tôi.', author: 'Phạm Đức Anh', role: 'Marketing Manager' },
    ],
    faqs: [
      { question: 'Tôi cần chuẩn bị gì trước khi bắt đầu?', answer: 'Bạn chỉ cần đăng ký thông tin ở form bên dưới, chuyên viên sẽ hướng dẫn chi tiết từ A–Z.' },
      { question: 'Chính sách bảo hành & hoàn tiền như thế nào?', answer: 'Chúng tôi cam kết đồng hành và hỗ trợ đổi trả / hoàn tiền minh bạch nếu không đúng cam kết.' },
      { question: 'Ưu đãi giảm giá kéo dài bao lâu?', answer: 'Chương trình ưu đãi đặc biệt chỉ áp dụng cho khách đăng ký trong hôm nay.' },
    ],
    formTitle: 'Đăng ký nhận tư vấn & báo giá ưu đãi',
    formSubtitle: 'Điền thông tin bên dưới, chuyên viên sẽ liên hệ hỗ trợ bạn trong 15 phút.',
    submitText: 'Nhận ưu đãi ngay',
  };
}

function extractJsonObject(raw: string): Record<string, any> | null {
  const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
}

export const onRequestPost = async ({ request, env }: PagesContext) => {
  try {
    const body = (await request.json()) as {
      prompt?: string;
      industry?: string;
      tone?: string;
      language?: 'vi' | 'en';
    };

    const prompt = (body.prompt || '').trim();
    if (prompt.length < 4) {
      return errorJson('Vui lòng mô tả sản phẩm/dịch vụ (tối thiểu 4 ký tự)', 400);
    }

    const industry = body.industry || 'saas';
    const tone = body.tone || 'chuyên nghiệp, thuyết phục cao';
    const language = body.language === 'en' ? 'en' : 'vi';
    const fallback = buildFallbackCopy(prompt, industry, language);

    if (!env.AI) {
      return json({ copy: fallback, engine: 'template-fallback' });
    }

    const langInstruction =
      language === 'en'
        ? 'Write all copy in crisp, natural English.'
        : 'Viết toàn bộ nội dung bằng Tiếng Việt tự nhiên, sắc sảo, chuẩn copywriting chốt đơn.';

    const systemPrompt = `You are a world-class conversion copywriter. Return ONLY valid JSON (no markdown, no explanation) with this exact shape:
{
  "brand": "short brand name",
  "primaryColor": "#hexcolor",
  "badge": "short eyebrow badge with 1 emoji",
  "heroTitle": "compelling headline <= 14 words",
  "heroSubtitle": "persuasive subheadline 1-2 sentences",
  "ctaLabel": "action CTA button text",
  "featuresTitle": "section title",
  "features": [{"title":"...","description":"..."},{"title":"...","description":"..."},{"title":"...","description":"..."}],
  "stats": [{"value":"...","label":"..."},{"value":"...","label":"..."},{"value":"...","label":"..."},{"value":"...","label":"..."}],
  "pricing": [{"name":"...","price":"...","desc":"..."},{"name":"...","price":"...","desc":"..."},{"name":"...","price":"...","desc":"..."}],
  "testimonials": [{"quote":"...","author":"...","role":"..."},{"quote":"...","author":"...","role":"..."},{"quote":"...","author":"...","role":"..."}],
  "faqs": [{"question":"...","answer":"..."},{"question":"...","answer":"..."},{"question":"...","answer":"..."}],
  "formTitle": "lead form heading",
  "formSubtitle": "short form subtitle",
  "submitText": "form button text"
}
${langInstruction}`;

    const userPrompt = `Product/Offer: ${prompt}\nIndustry: ${industry}\nTone: ${tone}`;

    try {
      const aiRes = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 1400,
        temperature: 0.65,
      });

      const rawText = typeof aiRes?.response === 'string' ? aiRes.response : JSON.stringify(aiRes);
      const parsed = extractJsonObject(rawText);

      if (parsed) {
        const merged: AiCopyPayload = {
          brand: typeof parsed.brand === 'string' && parsed.brand ? parsed.brand : fallback.brand,
          primaryColor:
            typeof parsed.primaryColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.primaryColor)
              ? parsed.primaryColor
              : fallback.primaryColor,
          badge: typeof parsed.badge === 'string' && parsed.badge ? parsed.badge : fallback.badge,
          heroTitle: typeof parsed.heroTitle === 'string' && parsed.heroTitle ? parsed.heroTitle : fallback.heroTitle,
          heroSubtitle:
            typeof parsed.heroSubtitle === 'string' && parsed.heroSubtitle
              ? parsed.heroSubtitle
              : fallback.heroSubtitle,
          ctaLabel: typeof parsed.ctaLabel === 'string' && parsed.ctaLabel ? parsed.ctaLabel : fallback.ctaLabel,
          featuresTitle:
            typeof parsed.featuresTitle === 'string' && parsed.featuresTitle
              ? parsed.featuresTitle
              : fallback.featuresTitle,
          features: Array.isArray(parsed.features) && parsed.features.length >= 3 ? parsed.features.slice(0, 3) : fallback.features,
          stats: Array.isArray(parsed.stats) && parsed.stats.length >= 4 ? parsed.stats.slice(0, 4) : fallback.stats,
          pricing: Array.isArray(parsed.pricing) && parsed.pricing.length >= 3 ? parsed.pricing.slice(0, 3) : fallback.pricing,
          testimonials:
            Array.isArray(parsed.testimonials) && parsed.testimonials.length >= 3
              ? parsed.testimonials.slice(0, 3)
              : fallback.testimonials,
          faqs: Array.isArray(parsed.faqs) && parsed.faqs.length >= 3 ? parsed.faqs.slice(0, 3) : fallback.faqs,
          formTitle: typeof parsed.formTitle === 'string' && parsed.formTitle ? parsed.formTitle : fallback.formTitle,
          formSubtitle:
            typeof parsed.formSubtitle === 'string' && parsed.formSubtitle
              ? parsed.formSubtitle
              : fallback.formSubtitle,
          submitText: typeof parsed.submitText === 'string' && parsed.submitText ? parsed.submitText : fallback.submitText,
        };
        return json({ copy: merged, engine: 'cloudflare-workers-ai' });
      }
    } catch {
      // Fallback gracefully if AI model temporarily unavailable
    }

    return json({ copy: fallback, engine: 'smart-fallback' });
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi AI Generator', 500);
  }
};
