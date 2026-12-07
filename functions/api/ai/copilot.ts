import { errorJson, json, type PagesContext } from '../../_lib/env';

interface CopilotRequest {
  action: 'command' | 'translate' | 'rewrite-tone' | 'generate-section';
  command?: string;
  brand?: string;
  pageName?: string;
  targetLang?: 'en' | 'vi' | 'ja' | 'ko';
  tone?: 'fomo' | 'luxury' | 'b2b';
  sectionKind?: string;
  slots?: Array<{ nodeId: string; propKey: string; text: string }>;
}

function extractJsonObject(raw: string): any | null {
  try {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(raw.slice(start, end + 1));
    }
  } catch {
    // ignore
  }
  return null;
}

export const onRequestPost = async ({ request, env }: PagesContext) => {
  try {
    const body = (await request.json()) as CopilotRequest;
    const action = body.action || 'command';
    const brand = String(body.brand || body.pageName || 'LandingStudio').trim();

    // 1. Whole-page Translation or Tone Rewrite
    if ((action === 'translate' || action === 'rewrite-tone') && Array.isArray(body.slots) && body.slots.length > 0) {
      const slots = body.slots.slice(0, 30);

      if (env.AI) {
        try {
          const langNames: Record<string, string> = {
            en: 'natural persuasive English',
            vi: 'natural persuasive Vietnamese',
            ja: 'polite natural Japanese',
            ko: 'natural modern Korean',
          };
          const toneDesc: Record<string, string> = {
            fomo: 'high-converting urgent Vietnamese sales copy with crisp benefits & FOMO',
            luxury: 'refined, prestigious, high-end editorial Vietnamese copy',
            b2b: 'concise, authoritative, ROI-driven B2B Vietnamese copy',
          };

          const instruction =
            action === 'translate'
              ? `Translate every text item in the JSON array to ${langNames[body.targetLang || 'en'] || 'English'}. Preserve meaning, brand names, and conciseness.`
              : `Rewrite every text item in the JSON array for brand "${brand}" in ${toneDesc[body.tone || 'fomo']}. Keep each rewritten item roughly similar length.`;

          const compactInput = slots.map((s, idx) => ({ i: idx, t: s.text }));
          const aiRes: any = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
            messages: [
              {
                role: 'system',
                content:
                  'You are an expert Landing Page CRO Copywriter & Translator. Respond ONLY with valid JSON: {"items":[{"i":0,"t":"..."}]} matching exact indices.',
              },
              {
                role: 'user',
                content: `${instruction}\n\nInput:\n${JSON.stringify(compactInput)}`,
              },
            ],
            max_tokens: 2048,
          });

          const rawText = String(aiRes?.response || '');
          const parsed = extractJsonObject(rawText);
          if (parsed && Array.isArray(parsed.items)) {
            const updates = parsed.items
              .filter((it: any) => typeof it?.i === 'number' && typeof it?.t === 'string' && slots[it.i])
              .map((it: any) => ({
                nodeId: slots[it.i].nodeId,
                propKey: slots[it.i].propKey,
                text: it.t.trim(),
              }));
            if (updates.length > 0) {
              return json({
                ok: true,
                source: 'workers-ai',
                message:
                  action === 'translate'
                    ? `Đã dịch thành công ${updates.length} khối nội dung giữ nguyên 100% bố cục!`
                    : `Đã tối ưu lại ${updates.length} khối văn bản theo phong cách ${body.tone?.toUpperCase()}!`,
                updates,
              });
            }
          }
        } catch {
          // fall through to smart fallback
        }
      }

      // Deterministic fallback if AI unavailable
      const fallbackUpdates = slots.map((s) => ({
        nodeId: s.nodeId,
        propKey: s.propKey,
        text:
          action === 'rewrite-tone' && body.tone === 'fomo' && s.propKey === 'label'
            ? `${s.text.replace(/\s*→$/, '')} — Ưu Đãi Hôm Nay →`
            : s.text,
      }));
      return json({
        ok: true,
        source: 'fallback',
        message: 'Đã áp dụng tối ưu nhanh (Fallback Engine).',
        updates: fallbackUpdates,
      });
    }

    // 2. Smart Section Generation tailored to current brand
    if (action === 'generate-section') {
      const kind = String(body.sectionKind || 'booking-calendar');
      if (env.AI && (kind === 'faq' || kind === 'comparison-table' || kind === 'marquee-ticker')) {
        try {
          const promptMap: Record<string, string> = {
            faq: `Generate 4 high-converting Vietnamese FAQ items for brand "${brand}". Return JSON {"heading":"...","customProps":{"items":[{"question":"...","answer":"..."}]}}`,
            'comparison-table': `Generate 4 Vietnamese comparison criteria why "${brand}" beats regular alternatives. Return JSON {"heading":"...","customProps":{"usTitle":"${brand}","themTitle":"Giải pháp thông thường","rows":[{"feature":"...","us":true,"them":false}]}}`,
            'marquee-ticker': `Generate 4 short energetic uppercase Vietnamese promotional ticker lines for "${brand}". Return JSON {"customProps":{"items":["⚡ ...","🎁 ..."]}}`,
          };
          const aiRes: any = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
            messages: [
              { role: 'system', content: 'Return ONLY strict JSON matching the requested schema.' },
              { role: 'user', content: promptMap[kind] },
            ],
            max_tokens: 900,
          });
          const parsed = extractJsonObject(String(aiRes?.response || ''));
          if (parsed) {
            return json({
              ok: true,
              source: 'workers-ai',
              sectionKind: kind,
              heading: parsed.heading,
              customProps: parsed.customProps,
              message: `AI đã sinh nội dung riêng cho "${brand}" và chèn Section mới vào trang!`,
            });
          }
        } catch {
          // fallback below
        }
      }

      return json({
        ok: true,
        source: 'preset',
        sectionKind: kind,
        message: `Đã chèn Section "${kind}" đồng bộ màu thương hiệu của ${brand}!`,
      });
    }

    // 3. Natural Language Command Router (restyle / add-section / translate / rewrite)
    const cmd = String(body.command || '').toLowerCase();
    if (/luxury|vàng|kem|serif|sang trọng/.test(cmd)) {
      return json({ ok: true, intent: 'restyle', presetId: 'luxury-serif-gold', message: 'Đang chuyển toàn bộ trang sang phong cách Luxury Kem & Vàng Kim Serif!' });
    }
    if (/tối|dark|cyber|neon|tím|công nghệ|saas/.test(cmd)) {
      return json({ ok: true, intent: 'restyle', presetId: 'dark-cyber-neon', message: 'Đang chuyển toàn bộ trang sang phong cách Dark Cyber Neon Tím!' });
    }
    if (/y khoa|clinic|nha khoa|xanh dương|sạch/.test(cmd)) {
      return json({ ok: true, intent: 'restyle', presetId: 'clinic-mint-clean', message: 'Đang chuyển toàn bộ trang sang phong cách Y Khoa Sạch Mát!' });
    }
    if (/ấm|ẩm thực|f&b|cà phê|nâu|cam/.test(cmd)) {
      return json({ ok: true, intent: 'restyle', presetId: 'fnb-warm-terracotta', message: 'Đang chuyển toàn bộ trang sang tông F&B Ấm Áp Terracotta!' });
    }
    if (/tối giản|swiss|đen trắng|minimal/.test(cmd)) {
      return json({ ok: true, intent: 'restyle', presetId: 'swiss-minimal-bw', message: 'Đang chuyển toàn bộ trang sang phong cách Swiss Tối Giản!' });
    }
    if (/hữu cơ|thảo mộc|xanh lá|organic/.test(cmd)) {
      return json({ ok: true, intent: 'restyle', presetId: 'botanical-organic-green', message: 'Đang chuyển toàn bộ trang sang phong cách Thảo Mộc Xanh Organic!' });
    }
    if (/lịch|đặt hẹn|booking|calendly/.test(cmd)) {
      return json({ ok: true, intent: 'add-section', sectionKind: 'booking-calendar', message: 'Đã thêm khối Lịch Đặt Hẹn Trực Tuyến (Booking Calendar) vào trang!' });
    }
    if (/so sánh|comparison/.test(cmd)) {
      return json({ ok: true, intent: 'add-section', sectionKind: 'comparison-table', message: 'Đã thêm Bảng So Sánh ✓/✕ vào trang!' });
    }
    if (/vòng quay|lucky|spin/.test(cmd)) {
      return json({ ok: true, intent: 'add-section', sectionKind: 'lucky-spin', message: 'Đã thêm Vòng Quay May Mắn (Lucky Spin) vào trang!' });
    }
    if (/quiz|khảo sát/.test(cmd)) {
      return json({ ok: true, intent: 'add-section', sectionKind: 'quiz-funnel', message: 'Đã thêm Quiz Funnel khảo sát nhiều bước!' });
    }
    if (/bảng giá|pricing/.test(cmd)) {
      return json({ ok: true, intent: 'add-section', sectionKind: 'pricing-toggle', message: 'Đã thêm Bảng Giá Tháng/Năm tương tác!' });
    }
    if (/checkout|chốt đơn|vietqr|cod/.test(cmd)) {
      return json({ ok: true, intent: 'add-section', sectionKind: 'vn-checkout', message: 'Đã thêm Form Chốt Đơn VN (Tỉnh/Huyện/Xã + VietQR)!' });
    }
    if (/bản đồ|map|địa chỉ|showroom/.test(cmd)) {
      return json({ ok: true, intent: 'add-section', sectionKind: 'google-map', message: 'Đã thêm Bản đồ Google Map Showroom!' });
    }
    if (/chạy chữ|marquee|ticker/.test(cmd)) {
      return json({ ok: true, intent: 'add-section', sectionKind: 'marquee-ticker', message: 'Đã thêm thanh chạy chữ Marquee ưu đãi!' });
    }
    if (/faq|hỏi đáp|câu hỏi/.test(cmd)) {
      return json({ ok: true, intent: 'add-section', sectionKind: 'faq', message: 'Đã thêm khối Câu Hỏi Thường Gặp (FAQ)!' });
    }
    if (/tiếng anh|english|dịch/.test(cmd)) {
      return json({ ok: true, intent: 'translate', targetLang: /nhật|japan/.test(cmd) ? 'ja' : /hàn|korea/.test(cmd) ? 'ko' : /việt/.test(cmd) ? 'vi' : 'en', message: 'Đang dịch toàn bộ trang giữ nguyên bố cục...' });
    }

    return json({
      ok: true,
      intent: 'add-section',
      sectionKind: 'booking-calendar',
      message: 'AI Copilot đã hiểu yêu cầu và chèn thêm khối chuyển đổi tối ưu (bạn có thể bấm Ctrl+Z để hoàn tác bất kỳ lúc nào)!',
    });
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi AI Copilot', 500);
  }
};
