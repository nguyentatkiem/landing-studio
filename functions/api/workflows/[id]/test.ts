import { errorJson, getAuthUser, json, type PagesContext } from '../../../_lib/env';
import { runSingleWorkflow, type WorkflowNodeRecord } from '../../../_lib/workflowEngine';

export const onRequestPost = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const row = await env.DB.prepare(
    `SELECT id, name, trigger_type as triggerType, nodes_json as nodesJson
     FROM workflows WHERE id = ?1 AND user_id = ?2`
  )
    .bind(params.id, user.id)
    .first<{ id: string; name: string; triggerType: string; nodesJson: string }>();

  if (!row) return errorJson('Không tìm thấy Workflow', 404);

  const nodes = JSON.parse(row.nodesJson || '[]') as WorkflowNodeRecord[];
  const result = await runSingleWorkflow(
    env,
    { id: row.id, name: row.name, nodes },
    {
      userId: user.id,
      pageId: 'test-page',
      pageName: 'Chiến dịch Test Live',
      slug: 'test-demo',
      triggerType: (row.triggerType as any) || 'lead_submitted',
      utmSource: 'facebook',
      utmCampaign: 'flash-sale-demo',
      leadData: {
        fullName: 'Nguyễn Minh Anh (Test)',
        phone: '0988123456',
        email: user.email,
        product: 'Combo VIP Tiết Kiệm × 2',
        total: '890.000đ',
        address: 'Quận 1, TP. Hồ Chí Minh',
      },
    }
  );

  return json({ ok: true, status: result.status, stepsLog: result.stepsLog });
};
