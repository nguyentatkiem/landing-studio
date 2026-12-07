import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  await env.DB.prepare('DELETE FROM social_posts WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .run();

  return json({ ok: true });
};
