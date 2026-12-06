import { decodeBase64ToBytes, errorJson, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ env, params }: PagesContext<{ id: string }>) => {
  if (!env.DB) return errorJson('Storage unavailable', 503);

  const row = await env.DB.prepare(
    `SELECT mime_type as mimeType, storage_type as storageType, r2_key as r2Key, data_base64 as dataBase64
     FROM assets WHERE id = ?1`
  )
    .bind(params.id)
    .first<{
      mimeType: string;
      storageType: string;
      r2Key: string | null;
      dataBase64: string | null;
    }>();

  if (!row) return errorJson('Media not found', 404);

  if (row.storageType === 'r2' && row.r2Key && env.ASSETS_BUCKET) {
    const obj = await env.ASSETS_BUCKET.get(row.r2Key);
    if (!obj) return errorJson('Media not found in R2', 404);
    return new Response(obj.body, {
      headers: {
        'content-type': row.mimeType || 'image/webp',
        'cache-control': 'public, max-age=31536000, immutable',
      },
    });
  }

  if (!row.dataBase64) return errorJson('Media data empty', 404);

  const bytes = decodeBase64ToBytes(row.dataBase64);
  return new Response(bytes as unknown as BodyInit, {
    headers: {
      'content-type': row.mimeType || 'image/webp',
      'cache-control': 'public, max-age=31536000, immutable',
    },
  });
};
