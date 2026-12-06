import { errorJson, json, type PagesContext } from '../../_lib/env';

const MODE_PROMPTS: Record<string, string> = {
  persuasive: 'Viết lại câu sau theo phong cách bán hàng thuyết phục, đánh trúng lợi ích khách hàng, giữ nguyên ngôn ngữ gốc.',
  concise: 'Viết lại câu sau ngắn gọn, súc tích và mạnh mẽ hơn 30%, giữ nguyên ngôn ngữ gốc.',
  luxury: 'Viết lại câu sau theo phong cách cao cấp, sang trọng, tinh tế, giữ nguyên ngôn ngữ gốc.',
  urgent: 'Viết lại câu sau tạo cảm giác khẩn cấp FOMO thúc đẩy hành động ngay, giữ nguyên ngôn ngữ gốc.',
  translate_en: 'Translate the following marketing text into natural, high-converting English.',
  translate_vi: 'Dịch đoạn văn bản marketing sau sang Tiếng Việt tự nhiên, chuẩn bán hàng.',
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  try {
    const body = (await request.json()) as { text?: string; mode?: string };
    const text = (body.text || '').trim();
    const mode = body.mode || 'persuasive';

    if (!text) return errorJson('Thiếu nội dung cần viết lại', 400);

    const instruction = MODE_PROMPTS[mode] || MODE_PROMPTS.persuasive;

    if (!env.AI) {
      return json({
        result: mode === 'urgent' ? `🔥 ${text} — Ưu đãi có hạn hôm nay!` : text,
        engine: 'fallback',
      });
    }

    const aiRes = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
      messages: [
        {
          role: 'system',
          content:
            'You are a concise copywriter. Return ONLY the rewritten text without quotes, markdown, or explanations.',
        },
        { role: 'user', content: `${instruction}\n\nText:\n${text}` },
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    const out = typeof aiRes?.response === 'string' ? aiRes.response.trim().replace(/^["“]|["”]$/g, '') : text;
    return json({ result: out || text, engine: 'cloudflare-workers-ai' });
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi AI Copywriter', 500);
  }
};
