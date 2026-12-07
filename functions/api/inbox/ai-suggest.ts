import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as {
    contactName?: string;
    channel?: string;
    recentMessages?: Array<{ direction: string; body: string }>;
    tone?: 'warm' | 'urgent' | 'booking';
  };

  const name = body.contactName || 'Anh/Chị';
  const lastMsgs = (body.recentMessages || [])
    .slice(-5)
    .map((m) => `${m.direction === 'inbound' ? 'Khách' : 'Sale'}: ${m.body}`)
    .join('\n');

  if (env.AI) {
    try {
      const toneHint =
        body.tone === 'urgent'
          ? 'tạo cảm giác ưu đãi sắp kết thúc để chốt đơn ngay'
          : body.tone === 'booking'
          ? 'mời khách chốt khung giờ hẹn cụ thể trong ngày mai'
          : 'thân thiện, chuyên nghiệp, đặt 1 câu hỏi mở dẫn khách chốt đơn';

      const aiRes = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
        messages: [
          {
            role: 'system',
            content: `Bạn là chuyên viên tư vấn bán hàng xuất sắc tại Việt Nam. Hãy soạn đúng 1 tin nhắn trả lời ngắn gọn (2-4 câu) bằng tiếng Việt tự nhiên, ${toneHint}. Không thêm tiêu đề hay dấu ngoặc kép.`,
          },
          {
            role: 'user',
            content: `Khách hàng: ${name}. Kênh: ${body.channel || 'Zalo/Form'}.\nLịch sử gần nhất:\n${lastMsgs || 'Khách vừa để lại thông tin quan tâm sản phẩm.'}`,
          },
        ],
        max_tokens: 240,
      });

      const suggestion = String(aiRes?.response || '').trim();
      if (suggestion) {
        return json({ suggestion, engine: 'workers-ai' });
      }
    } catch {
      // fall through
    }
  }

  const fallback =
    body.tone === 'booking'
      ? `Chào ${name} ạ! Cảm ơn ${name} đã quan tâm. Bên em hiện còn trống khung 10:00 sáng và 15:00 chiều mai — ${name} tiện khung giờ nào để em giữ lịch ưu tiên kèm ưu đãi riêng cho mình ạ?`
      : body.tone === 'urgent'
      ? `Chào ${name} ạ! Em vừa kiểm tra thì chương trình ưu đãi đặc biệt hôm nay chỉ còn vài suất cuối. ${name} xác nhận giúp em gói phù hợp để em giữ giá tốt nhất và gửi quà tặng kèm luôn cho mình nhé!`
      : `Chào ${name} ạ! Cảm ơn ${name} đã để lại thông tin. Em là ${user.name || 'chuyên viên tư vấn'}, không biết ${name} đang quan tâm chi tiết nhất về phần nào để em tư vấn đúng nhu cầu và báo ưu đãi tốt nhất ạ?`;

  return json({ suggestion: fallback, engine: 'fallback' });
};
