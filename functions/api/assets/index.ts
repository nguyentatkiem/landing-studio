import {
  decodeBase64ToBytes,
  errorJson,
  getAuthUser,
  json,
  randomHex,
  type PagesContext,
} from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const { results } = await env.DB.prepare(
    `SELECT id, name, mime_type as mimeType, size_bytes as sizeBytes, width, height, created_at as createdAt
     FROM assets WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 100`
  )
    .bind(user.id)
    .all<{
      id: string;
      name: string;
      mimeType: string;
      sizeBytes: number;
      width: number | null;
      height: number | null;
      createdAt: string;
    }>();

  return json({
    assets: results.map((a) => ({
      ...a,
      url: `/api/media/${a.id}`,
    })),
  });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập để tải ảnh lên Cloud', 401);

  try {
    const body = (await request.json()) as {
      name?: string;
      mimeType?: string;
      dataBase64?: string;
      width?: number;
      height?: number;
    };

    if (!body.dataBase64) {
      return errorJson('Thiếu dữ liệu ảnh', 400);
    }

    const cleanBase64 = body.dataBase64.includes(',')
      ? body.dataBase64.split(',')[1]
      : body.dataBase64;
    const bytes = decodeBase64ToBytes(cleanBase64);

    // Limit to 1.2 MB per compressed WebP image
    if (bytes.byteLength > 1_250_000) {
      return errorJson('Ảnh sau nén WebP vượt quá 1.2MB. Hãy chọn ảnh nhỏ hơn.', 413);
    }

    const id = `ast_${randomHex(8)}`;
    const mimeType = body.mimeType || 'image/webp';
    const name = (body.name || 'image.webp').slice(0, 120);
    const now = new Date().toISOString();

    if (env.ASSETS_BUCKET) {
      const r2Key = `${user.id}/${id}`;
      await env.ASSETS_BUCKET.put(r2Key, bytes, { httpMetadata: { contentType: mimeType } });
      await env.DB.prepare(
        `INSERT INTO assets (id, user_id, name, mime_type, size_bytes, width, height, storage_type, r2_key, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 'r2', ?8, ?9)`
      )
        .bind(id, user.id, name, mimeType, bytes.byteLength, body.width ?? null, body.height ?? null, r2Key, now)
        .run();
    } else {
      await env.DB.prepare(
        `INSERT INTO assets (id, user_id, name, mime_type, size_bytes, width, height, storage_type, data_base64, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 'd1', ?8, ?9)`
      )
        .bind(id, user.id, name, mimeType, bytes.byteLength, body.width ?? null, body.height ?? null, cleanBase64, now)
        .run();
    }

    return json(
      {
        asset: {
          id,
          name,
          mimeType,
          sizeBytes: bytes.byteLength,
          width: body.width ?? null,
          height: body.height ?? null,
          url: `/api/media/${id}`,
          createdAt: now,
        },
      },
      201
    );
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi tải ảnh lên', 500);
  }
};
