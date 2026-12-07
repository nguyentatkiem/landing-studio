import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../../_lib/env';

function mapCampaign(r: Record<string, any>) {
  return {
    id: r.id,
    name: r.name,
    type: r.type === 'drip' ? 'drip' : 'broadcast',
    status: r.status || 'draft',
    subject: r.subject || '',
    preheader: r.preheader || '',
    targetTag: r.targetTag || r.target_tag || '',
    blocks: JSON.parse(r.blocksJson || r.blocks_json || '[]'),
    steps: JSON.parse(r.stepsJson || r.steps_json || '[]'),
    sentCount: Number(r.sentCount ?? r.sent_count ?? 0),
    openCount: Number(r.openCount ?? r.open_count ?? 0),
    clickCount: Number(r.clickCount ?? r.click_count ?? 0),
    unsubCount: Number(r.unsubCount ?? r.unsub_count ?? 0),
    lastSentAt: r.lastSentAt || r.last_sent_at || null,
    createdAt: r.createdAt || r.created_at,
    updatedAt: r.updatedAt || r.updated_at,
  };
}

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const res = await env.DB.prepare(
    `SELECT id, name, type, status, subject, preheader, target_tag as targetTag,
            blocks_json as blocksJson, steps_json as stepsJson,
            sent_count as sentCount, open_count as openCount,
            click_count as clickCount, unsub_count as unsubCount,
            last_sent_at as lastSentAt, created_at as createdAt, updated_at as updatedAt
     FROM email_campaigns
     WHERE user_id = ?1
     ORDER BY updated_at DESC`
  )
    .bind(user.id)
    .all<Record<string, any>>();

  return json({ campaigns: (res.results || []).map(mapCampaign) });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const name = String(body.name || '').trim();
  const subject = String(body.subject || '').trim();
  if (!name || !subject) return errorJson('Vui lòng nhập tên chiến dịch và tiêu đề Email', 400);

  const id = String(body.id || `emc_${randomHex(6)}`);
  const now = new Date().toISOString();
  const type = body.type === 'drip' ? 'drip' : 'broadcast';
  const status = String(body.status || 'draft');
  const preheader = String(body.preheader || '');
  const targetTag = String(body.targetTag || '');
  const blocks = Array.isArray(body.blocks) ? body.blocks : [];
  const steps = Array.isArray(body.steps) ? body.steps : [];

  const existing = await env.DB.prepare('SELECT id FROM email_campaigns WHERE id = ?1 AND user_id = ?2')
    .bind(id, user.id)
    .first();

  if (existing) {
    await env.DB.prepare(
      `UPDATE email_campaigns
       SET name = ?1, type = ?2, status = ?3, subject = ?4, preheader = ?5, target_tag = ?6,
           blocks_json = ?7, steps_json = ?8, updated_at = ?9
       WHERE id = ?10 AND user_id = ?11`
    )
      .bind(name, type, status, subject, preheader, targetTag, JSON.stringify(blocks), JSON.stringify(steps), now, id, user.id)
      .run();
  } else {
    await env.DB.prepare(
      `INSERT INTO email_campaigns (id, user_id, name, type, status, subject, preheader, target_tag, blocks_json, steps_json, sent_count, open_count, click_count, unsub_count, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 0, 0, 0, 0, ?11, ?11)`
    )
      .bind(id, user.id, name, type, status, subject, preheader, targetTag, JSON.stringify(blocks), JSON.stringify(steps), now)
      .run();
  }

  return json(
    {
      campaign: {
        id,
        name,
        type,
        status,
        subject,
        preheader,
        targetTag,
        blocks,
        steps,
        sentCount: Number(body.sentCount || 0),
        openCount: Number(body.openCount || 0),
        clickCount: Number(body.clickCount || 0),
        unsubCount: Number(body.unsubCount || 0),
        lastSentAt: body.lastSentAt || null,
        createdAt: body.createdAt || now,
        updatedAt: now,
      },
    },
    201
  );
};
