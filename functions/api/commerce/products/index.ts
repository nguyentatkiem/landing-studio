import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const res = await env.DB.prepare(
    `SELECT id, sku, name, description, price_vnd as priceVnd, compare_at_price_vnd as compareAtPriceVnd,
            image_url as imageUrl, category, stock_qty as stockQty, variants_json as variantsJson,
            status, created_at as createdAt, updated_at as updatedAt
     FROM products WHERE user_id = ?1 ORDER BY updated_at DESC`
  )
    .bind(user.id)
    .all<Record<string, any>>();

  const products = (res.results || []).map((p) => ({
    ...p,
    priceVnd: Number(p.priceVnd || 0),
    compareAtPriceVnd: p.compareAtPriceVnd ? Number(p.compareAtPriceVnd) : undefined,
    stockQty: Number(p.stockQty || 0),
    variants: JSON.parse(p.variantsJson || '[]'),
  }));

  return json({ products });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const name = String(body.name || '').trim();
  if (!name) return errorJson('Vui lòng nhập tên sản phẩm', 400);

  const id = String(body.id || `prd_${randomHex(6)}`);
  const now = new Date().toISOString();
  const sku = String(body.sku || `SKU-${randomHex(3).toUpperCase()}`);
  const priceVnd = Math.max(0, Number(body.priceVnd || 0));
  const compareAtPriceVnd = body.compareAtPriceVnd ? Math.max(0, Number(body.compareAtPriceVnd)) : null;
  const imageUrl = String(
    body.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'
  );
  const category = String(body.category || 'Sản phẩm chính');
  const stockQty = Math.max(0, Number(body.stockQty ?? 99));
  const variants = Array.isArray(body.variants) ? body.variants.map(String) : [];
  const status = body.status === 'draft' ? 'draft' : 'active';

  const existing = await env.DB.prepare('SELECT id FROM products WHERE id = ?1 AND user_id = ?2')
    .bind(id, user.id)
    .first();

  if (existing) {
    await env.DB.prepare(
      `UPDATE products
       SET sku = ?1, name = ?2, description = ?3, price_vnd = ?4, compare_at_price_vnd = ?5,
           image_url = ?6, category = ?7, stock_qty = ?8, variants_json = ?9, status = ?10, updated_at = ?11
       WHERE id = ?12 AND user_id = ?13`
    )
      .bind(sku, name, String(body.description || ''), priceVnd, compareAtPriceVnd, imageUrl, category, stockQty, JSON.stringify(variants), status, now, id, user.id)
      .run();
  } else {
    await env.DB.prepare(
      `INSERT INTO products (id, user_id, sku, name, description, price_vnd, compare_at_price_vnd, image_url, category, stock_qty, variants_json, status, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?13)`
    )
      .bind(id, user.id, sku, name, String(body.description || ''), priceVnd, compareAtPriceVnd, imageUrl, category, stockQty, JSON.stringify(variants), status, now)
      .run();
  }

  return json(
    {
      product: {
        id,
        sku,
        name,
        description: String(body.description || ''),
        priceVnd,
        compareAtPriceVnd: compareAtPriceVnd || undefined,
        imageUrl,
        category,
        stockQty,
        variants,
        status,
        createdAt: body.createdAt || now,
        updatedAt: now,
      },
    },
    201
  );
};
