import { errorJson, json, type PagesContext } from '../../../_lib/env';
import { syncInboundToCrm } from '../../../_lib/crmSync';

function extractTextFromTree(nodes: any[]): string {
  const chunks: string[] = [];
  const walk = (arr: any[]) => {
    for (const n of arr || []) {
      if (n?.props) {
        for (const k of ['text', 'title', 'subtitle', 'description', 'heading', 'label']) {
          if (typeof n.props[k] === 'string' && n.props[k].trim()) {
            chunks.push(n.props[k].trim());
          }
        }
      }
      if (Array.isArray(n?.children)) walk(n.children);
    }
  };
  walk(nodes);
  return chunks.join(' | ').slice(0, 2200);
}

export const onRequestPost = async ({ request, env, params }: PagesContext<{ slug: string }>) => {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      message?: string;
      history?: Array<{ role: 'user' | 'assistant'; content: string }>;
      pageContext?: string;
      botName?: string;
    };
    const message = (body.message || '').trim().slice(0, 600);
    if (!message) return errorJson('Tin nhắn trống', 400);

    let contextText = body.pageContext || '';
    let botName = body.botName || 'Trợ lý tư vấn AI';
    let pageOwnerId = '';
    let pageTitle = params.slug;

    if (env.DB) {
      const page = await env.DB.prepare(
        `SELECT user_id as userId, name, document_json as documentJson FROM pages WHERE slug = ?1 AND status = 'published'`
      )
        .bind(params.slug)
        .first<{ userId: string; name: string; documentJson: string }>();

      if (page) {
        pageOwnerId = page.userId;
        pageTitle = page.name;
        const parsed = JSON.parse(page.documentJson || '{}');
        const kb = parsed?.settings?.aiChatbot?.knowledgeBase || '';
        botName = parsed?.settings?.aiChatbot?.botName || botName;
        contextText = `Trang: ${page.name}. Kiến thức thêm: ${kb}. Nội dung trang: ${extractTextFromTree(
          parsed?.root || []
        )}`;
      }
    }

    // Phase 21: Log inbound AI Web Chat into Unified Inbox if visitor shared phone or sent inquiry
    if (pageOwnerId && env.DB) {
      const phoneMatch = message.match(/(?:\+84|0)(?:3|5|7|8|9)\d{8}/);
      if (phoneMatch) {
        await syncInboundToCrm(env, {
          userId: pageOwnerId,
          pageName: pageTitle,
          channel: 'webchat',
          fullName: `Khách Chat (${phoneMatch[0]})`,
          phone: phoneMatch[0],
          source: 'ai-chatbot',
          tags: ['#AIChat', '#HotLead'],
          messageBody: message,
          activityType: 'chat',
          activityTitle: `Nhắn AI Chatbot trên "${pageTitle}"`,
          createOpportunity: true,
          meta: { slug: params.slug },
        });
      }
    }

    if (env.AI) {
      try {
        const recentHistory = (body.history || []).slice(-6);
        const aiRes = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
          messages: [
            {
              role: 'system',
              content: `Bạn là "${botName}" — chuyên viên tư vấn bán hàng thân thiện, ngắn gọn (2-4 câu), trả lời bằng tiếng Việt tự nhiên dựa trên nội dung Landing Page sau. Luôn khuyến khích khách để lại SĐT để nhận ưu đãi tốt nhất.\n\nTHÔNG TIN SẢN PHẨM:\n${contextText}`,
            },
            ...recentHistory,
            { role: 'user', content: message },
          ],
          max_tokens: 320,
        });
        const reply = String(aiRes?.response || '').trim();
        if (reply) {
          return json({ reply, engine: 'workers-ai' });
        }
      } catch {
        // fallback below
      }
    }

    return json({
      reply: `Cảm ơn bạn đã quan tâm! Hiện chương trình ưu đãi vẫn đang áp dụng hôm nay. Bạn hãy để lại Số Điện Thoại ngay bên dưới hoặc tại Form trên trang để chuyên viên bên mình gọi tư vấn chi tiết và giữ suất ưu đãi tốt nhất cho bạn nhé!`,
      engine: 'fallback',
    });
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi AI Chatbot', 500);
  }
};
