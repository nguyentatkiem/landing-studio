import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';
import { dispatchLeadWebhooks, type WebhookConfig } from '../../_lib/webhooks';

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập Cloud D1 để test Webhook', 401);

  try {
    const body = (await request.json()) as {
      pageId?: string;
      pageName?: string;
      slug?: string;
      webhooks?: WebhookConfig;
    };

    const results = await dispatchLeadWebhooks(env, {
      pageId: body.pageId || 'test',
      userId: user.id,
      pageName: body.pageName || 'Test Landing Page',
      slug: body.slug || 'test',
      webhooks: body.webhooks,
      leadData: {
        fullName: 'Nguyễn Văn Test (LandingStudio)',
        phone: '0901234567',
        email: 'test@landingstudio.vn',
        note: 'Tin nhắn kiểm tra kết nối Webhook thành công!',
      },
      force: true,
    });

    if (results.length === 0) {
      return errorJson('Bạn chưa nhập URL Webhook hoặc Telegram Bot Token + Chat ID', 400);
    }

    return json({ results });
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi gửi thử Webhook', 500);
  }
};
