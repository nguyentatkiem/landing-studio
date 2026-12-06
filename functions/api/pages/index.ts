import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const { results } = await env.DB.prepare(
    `SELECT id, name, slug, status, custom_domain as customDomain, document_json as documentJson, views, created_at as createdAt, updated_at as updatedAt
     FROM pages WHERE user_id = ?1 ORDER BY updated_at DESC`
  )
    .bind(user.id)
    .all<{
      id: string;
      name: string;
      slug: string;
      status: string;
      customDomain: string | null;
      documentJson: string;
      views: number;
      createdAt: string;
      updatedAt: string;
    }>();

  const pages = results.map((row) => {
    const parsed = JSON.parse(row.documentJson);
    return {
      ...parsed,
      id: row.id,
      name: row.name,
      slug: row.slug,
      status: row.status,
      views: row.views,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  });

  return json({ pages });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  try {
    const doc = (await request.json()) as Record<string, any>;
    if (!doc || !doc.id || !doc.name) {
      return errorJson('Dữ liệu trang không hợp lệ', 400);
    }

    const now = new Date().toISOString();
    let slug = String(doc.slug || 'page').trim().toLowerCase();
    const customDomain = String(doc.settings?.customDomain || '')
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '') || null;

    const conflict = await env.DB.prepare('SELECT id FROM pages WHERE slug = ?1 AND id != ?2')
      .bind(slug, doc.id)
      .first();
    if (conflict) {
      slug = `${slug}-${randomHex(2)}`;
      doc.slug = slug;
    }

    const existing = await env.DB.prepare('SELECT id, user_id as userId FROM pages WHERE id = ?1')
      .bind(doc.id)
      .first<{ id: string; userId: string }>();

    if (existing && existing.userId !== user.id) {
      return errorJson('Không có quyền chỉnh sửa trang này', 403);
    }

    // Phase 11: Enforce Starter plan live page quota (max 3 live pages on free plan)
    if (doc.status === 'published' && user.plan === 'free') {
      const liveCnt = await env.DB.prepare(
        `SELECT COUNT(*) as cnt FROM pages WHERE user_id = ?1 AND status = 'published' AND id != ?2`
      )
        .bind(user.id, doc.id)
        .first<{ cnt: number }>();
      if ((liveCnt?.cnt || 0) >= 3) {
        return errorJson(
          'Gói Starter miễn phí giới hạn tối đa 3 trang đang Live. Vui lòng nâng cấp gói Pro bằng VietQR để xuất bản không giới hạn!',
          402
        );
      }
    }

    const payload = JSON.stringify({ ...doc, slug, updatedAt: now });

    if (existing) {
      await env.DB.prepare(
        `UPDATE pages SET name = ?1, slug = ?2, status = ?3, custom_domain = ?4, document_json = ?5, updated_at = ?6
         WHERE id = ?7 AND user_id = ?8`
      )
        .bind(doc.name, slug, doc.status || 'draft', customDomain, payload, now, doc.id, user.id)
        .run();
    } else {
      await env.DB.prepare(
        `INSERT INTO pages (id, user_id, name, slug, status, custom_domain, document_json, views, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 0, ?8, ?9)`
      )
        .bind(doc.id, user.id, doc.name, slug, doc.status || 'draft', customDomain, payload, doc.createdAt || now, now)
        .run();
    }

    // Auto-create version snapshot when publishing
    if (doc.status === 'published') {
      try {
        await env.DB.prepare(
          `INSERT INTO page_versions (id, page_id, user_id, label, document_json, created_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
        )
          .bind(`ver_${randomHex(6)}`, doc.id, user.id, `Xuất bản (${new Date().toLocaleTimeString('vi-VN')})`, payload, now)
          .run();
      } catch {
        // ignore snapshot failure
      }
    }

    return json({ page: { ...doc, slug, updatedAt: now } });
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi lưu trang', 500);
  }
};
