import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Chưa đăng nhập', 401);
  return json({ user });
};
