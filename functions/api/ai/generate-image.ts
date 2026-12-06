import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const body = (await request.json().catch(() => ({}))) as { prompt?: string };
  const prompt = (body.prompt || '').trim();
  if (prompt.length < 4) {
    return errorJson('Vui lòng mô tả ảnh cần tạo (tối thiểu 4 ký tự)', 400);
  }

  if (!env.AI) {
    return errorJson('Cloudflare Workers AI chưa được kích hoạt', 503);
  }

  try {
    const aiOut = await env.AI.run('@cf/black-forest-labs/flux-1-schnell', {
      prompt: `Commercial high-end marketing photography, ultra crisp lighting, clean composition, no text watermark: ${prompt}`,
      steps: 4,
    });

    let base64 = '';
    if (typeof aiOut?.image === 'string') {
      base64 = aiOut.image;
    } else if (aiOut instanceof Uint8Array) {
      base64 = uint8ToBase64(aiOut);
    } else if (aiOut instanceof ArrayBuffer) {
      base64 = uint8ToBase64(new Uint8Array(aiOut));
    }

    if (!base64) {
      return errorJson('Workers AI không trả về dữ liệu ảnh', 500);
    }

    const dataUri = base64.startsWith('data:') ? base64 : `data:image/jpeg;base64,${base64}`;
    const user = await getAuthUser(request, env);

    // If user is logged in, persist directly into D1 Assets so it gets a permanent /api/media/:id URL!
    if (user && env.DB) {
      const id = `ast_${randomHex(8)}`;
      const now = new Date().toISOString();
      const approxBytes = Math.round((base64.length * 3) / 4);
      const name = `ai-${prompt.slice(0, 28).replace(/[^a-zA-Z0-9]+/g, '-')}.jpg`;

      await env.DB.prepare(
        `INSERT INTO assets (id, user_id, name, mime_type, size_bytes, width, height, storage_type, data_base64, created_at)
         VALUES (?1, ?2, ?3, 'image/jpeg', ?4, 1024, 1024, 'd1', ?5, ?6)`
      )
        .bind(id, user.id, name, approxBytes, dataUri, now)
        .run();

      return json({
        asset: {
          id,
          name,
          url: `/api/media/${id}`,
          mimeType: 'image/jpeg',
          sizeBytes: approxBytes,
          width: 1024,
          height: 1024,
          createdAt: now,
        },
        engine: 'workers-ai-flux',
      });
    }

    return json({
      asset: {
        id: `ai_${randomHex(6)}`,
        name: 'ai-generated.jpg',
        url: dataUri,
        mimeType: 'image/jpeg',
        sizeBytes: Math.round((base64.length * 3) / 4),
        createdAt: new Date().toISOString(),
      },
      engine: 'workers-ai-flux',
    });
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi sinh ảnh AI', 500);
  }
};
