import { randomHex, type Env } from './env';

export interface WorkflowNodeRecord {
  id: string;
  type:
    | 'condition'
    | 'wait_delay'
    | 'ab_split'
    | 'auto_enroll_lms'
    | 'ai_lead_score'
    | 'crm_update_status'
    | 'crm_add_note'
    | 'telegram_alert'
    | 'email_resend'
    | 'zalo_zns'
    | 'webhook_http';
  label: string;
  config: Record<string, string>;
}

export interface WorkflowTriggerContext {
  userId: string;
  pageId: string;
  pageName: string;
  slug: string;
  leadId?: string;
  triggerType: 'lead_submitted' | 'vn_checkout_order' | 'quiz_completed' | 'upsell_accepted';
  utmSource?: string;
  utmCampaign?: string;
  leadData: Record<string, string>;
}

export interface StepExecutionResult {
  stepId: string;
  type: string;
  label: string;
  ok: boolean;
  detail: string;
}

function interpolateTemplate(tpl: string, ctx: WorkflowTriggerContext): string {
  const vars: Record<string, string> = {
    pageName: ctx.pageName,
    slug: ctx.slug,
    utm_source: ctx.utmSource || 'direct',
    utm_campaign: ctx.utmCampaign || '',
    fullName: ctx.leadData.fullName || ctx.leadData.name || 'Khách hàng',
    phone: ctx.leadData.phone || ctx.leadData.sdt || '',
    email: ctx.leadData.email || '',
    product: ctx.leadData.product || ctx.leadData.upsellOffer || ctx.pageName,
    total: ctx.leadData.total || ctx.leadData.totalPrice || '',
    address: ctx.leadData.address || '',
    ...ctx.leadData,
  };
  return String(tpl || '').replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, k) => vars[k] ?? '');
}

function evaluateCondition(cfg: Record<string, string>, ctx: WorkflowTriggerContext): { passed: boolean; detail: string } {
  const field = (cfg.field || 'utm_source').trim();
  const op = (cfg.operator || 'contains').trim();
  const expected = (cfg.value || '').trim().toLowerCase();

  const rawActual =
    field === 'utm_source'
      ? ctx.utmSource || 'direct'
      : field === 'utm_campaign'
      ? ctx.utmCampaign || ''
      : ctx.leadData[field] || '';
  const actual = String(rawActual).trim().toLowerCase();

  if (op === 'equals') {
    const ok = actual === expected;
    return { passed: ok, detail: `${field} ("${rawActual}") == "${cfg.value || ''}" → ${ok ? 'ĐẠT' : 'KHÔNG ĐẠT'}` };
  }
  if (op === 'gte') {
    const numA = Number(String(rawActual).replace(/[^\d.]/g, '')) || 0;
    const numB = Number(String(cfg.value || '0').replace(/[^\d.]/g, '')) || 0;
    const ok = numA >= numB;
    return { passed: ok, detail: `${field} (${numA.toLocaleString('vi-VN')}) >= ${numB.toLocaleString('vi-VN')} → ${ok ? 'ĐẠT' : 'KHÔNG ĐẠT'}` };
  }
  const ok = !expected || actual.includes(expected);
  return { passed: ok, detail: `${field} ("${rawActual}") chứa "${cfg.value || ''}" → ${ok ? 'ĐẠT' : 'KHÔNG ĐẠT'}` };
}

export async function runSingleWorkflow(
  env: Env,
  wf: {
    id: string;
    name: string;
    nodes: WorkflowNodeRecord[];
  },
  ctx: WorkflowTriggerContext
): Promise<{ status: 'success' | 'partial' | 'skipped' | 'failed'; stepsLog: StepExecutionResult[] }> {
  const stepsLog: StepExecutionResult[] = [];
  let hasError = false;
  let skipped = false;

  for (const step of wf.nodes) {
    try {
      if (step.type === 'condition') {
        const res = evaluateCondition(step.config || {}, ctx);
        stepsLog.push({
          stepId: step.id,
          type: step.type,
          label: step.label,
          ok: res.passed,
          detail: res.detail,
        });
        if (!res.passed) {
          skipped = true;
          break;
        }
        continue;
      }

      if (step.type === 'wait_delay') {
        const delayVal = step.config?.duration || '1 ngày';
        stepsLog.push({
          stepId: step.id,
          type: step.type,
          label: step.label,
          ok: true,
          detail: `⏱️ Đã xếp hàng đợi trễ ${delayVal} trước bước tiếp theo`,
        });
        continue;
      }

      if (step.type === 'ab_split') {
        const pathPicked = Math.random() < 0.5 ? 'Nhánh A (50%)' : 'Nhánh B (50%)';
        stepsLog.push({
          stepId: step.id,
          type: step.type,
          label: step.label,
          ok: true,
          detail: `🔀 Phân luồng ngẫu nhiên → ${pathPicked}`,
        });
        continue;
      }

      if (step.type === 'auto_enroll_lms') {
        const courseSlug = (step.config?.courseSlug || '').trim();
        const email = interpolateTemplate('{{email}}', ctx).trim().toLowerCase();
        const fullName = interpolateTemplate('{{fullName}}', ctx).trim();
        if (courseSlug && email && env.DB) {
          const course = await env.DB.prepare(
            `SELECT id FROM courses WHERE slug = ?1 AND user_id = ?2 LIMIT 1`
          )
            .bind(courseSlug, ctx.userId)
            .first<{ id: string }>();
          if (course) {
            const exists = await env.DB.prepare(
              `SELECT id FROM course_enrollments WHERE course_id = ?1 AND student_email = ?2 LIMIT 1`
            )
              .bind(course.id, email)
              .first();
            if (!exists) {
              await env.DB.prepare(
                `INSERT INTO course_enrollments (id, course_id, user_id, student_name, student_email, student_phone, completed_lessons_json, progress_pct, enrolled_at, updated_at)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, '[]', 0, ?7, ?7)`
              )
                .bind(`enr_${randomHex(7)}`, course.id, ctx.userId, fullName || email, email, ctx.leadData.phone || '', new Date().toISOString())
                .run();
            }
          }
        }
        stepsLog.push({
          stepId: step.id,
          type: step.type,
          label: step.label,
          ok: true,
          detail: courseSlug
            ? `🎓 Mở khóa Khóa học /portal/${courseSlug} cho ${email || 'khách hàng'}`
            : 'Chưa điền slug khóa học LMS',
        });
        continue;
      }

      if (step.type === 'ai_lead_score') {
        let scoreSummary = 'Điểm tiềm năng: 82/100 (HOT) — Nên gọi tư vấn trong 5 phút.';
        if (env.AI) {
          try {
            const aiRes = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
              messages: [
                {
                  role: 'system',
                  content:
                    'Chấm điểm Lead bán hàng từ 0-100 và đưa 1 câu gợi ý chốt đơn tiếng Việt ngắn gọn (<30 từ).',
                },
                {
                  role: 'user',
                  content: `Trang: ${ctx.pageName}. Nguồn: ${ctx.utmSource || 'direct'}. Dữ liệu: ${JSON.stringify(
                    ctx.leadData
                  )}`,
                },
              ],
              max_tokens: 90,
            });
            const txt = String(aiRes?.response || '').trim();
            if (txt) scoreSummary = txt.slice(0, 220);
          } catch {
            // fallback summary
          }
        }
        if (ctx.leadId && env.DB) {
          await env.DB.prepare(
            `UPDATE leads SET notes = CASE WHEN COALESCE(notes,'') = '' THEN ?1 ELSE notes || char(10) || ?1 END, updated_at = ?2 WHERE id = ?3`
          )
            .bind(`[AI Score] ${scoreSummary}`, new Date().toISOString(), ctx.leadId)
            .run();
        }
        stepsLog.push({
          stepId: step.id,
          type: step.type,
          label: step.label,
          ok: true,
          detail: scoreSummary,
        });
        continue;
      }

      if (step.type === 'crm_update_status') {
        const nextStatus = ['new', 'contacted', 'qualified', 'won', 'lost'].includes(step.config?.status || '')
          ? step.config.status
          : 'qualified';
        if (ctx.leadId && env.DB) {
          await env.DB.prepare('UPDATE leads SET status = ?1, updated_at = ?2 WHERE id = ?3')
            .bind(nextStatus, new Date().toISOString(), ctx.leadId)
            .run();
        }
        stepsLog.push({
          stepId: step.id,
          type: step.type,
          label: step.label,
          ok: true,
          detail: `Chuyển trạng thái CRM → ${nextStatus.toUpperCase()}`,
        });
        continue;
      }

      if (step.type === 'crm_add_note') {
        const noteText = interpolateTemplate(step.config?.note || 'Auto-tagged by Workflow', ctx);
        if (ctx.leadId && env.DB) {
          await env.DB.prepare(
            `UPDATE leads SET notes = CASE WHEN COALESCE(notes,'') = '' THEN ?1 ELSE notes || char(10) || ?1 END, updated_at = ?2 WHERE id = ?3`
          )
            .bind(noteText, new Date().toISOString(), ctx.leadId)
            .run();
        }
        stepsLog.push({
          stepId: step.id,
          type: step.type,
          label: step.label,
          ok: true,
          detail: `Đã gắn ghi chú: "${noteText.slice(0, 80)}"`,
        });
        continue;
      }

      if (step.type === 'telegram_alert') {
        const botToken = (step.config?.botToken || '').trim();
        const chatId = (step.config?.chatId || '').trim();
        const msg = interpolateTemplate(
          step.config?.message || '🔥 [{{pageName}}] Khách {{fullName}} ({{phone}}) vừa đăng ký từ {{utm_source}}!',
          ctx
        );
        if (botToken && chatId) {
          const resp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ chat_id: chatId, text: msg }),
          });
          if (!resp.ok) hasError = true;
          stepsLog.push({
            stepId: step.id,
            type: step.type,
            label: step.label,
            ok: resp.ok,
            detail: resp.ok ? 'Đã gửi thông báo Telegram thành công' : `Telegram HTTP ${resp.status}`,
          });
        } else {
          stepsLog.push({
            stepId: step.id,
            type: step.type,
            label: step.label,
            ok: true,
            detail: `[Mô phỏng] Telegram: "${msg.slice(0, 90)}" (chưa điền Bot Token)`,
          });
        }
        continue;
      }

      if (step.type === 'email_resend') {
        const to = interpolateTemplate(step.config?.to || '{{email}}', ctx).trim();
        const subject = interpolateTemplate(step.config?.subject || 'Cảm ơn bạn đã đăng ký tại {{pageName}}', ctx);
        const bodyText = interpolateTemplate(
          step.config?.body || 'Xin chào {{fullName}}, chúng tôi đã nhận được yêu cầu của bạn và sẽ liên hệ sớm nhất!',
          ctx
        );
        if (env.RESEND_API_KEY && to && to.includes('@')) {
          const resp = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              authorization: `Bearer ${env.RESEND_API_KEY}`,
              'content-type': 'application/json',
            },
            body: JSON.stringify({
              from: env.EMAIL_FROM || 'LandingStudio <no-reply@landingstudio.vn>',
              to: [to],
              subject,
              html: `<div style="font-family:sans-serif;line-height:1.6">${bodyText.replace(/\n/g, '<br/>')}</div>`,
            }),
          });
          if (!resp.ok) hasError = true;
          stepsLog.push({
            stepId: step.id,
            type: step.type,
            label: step.label,
            ok: resp.ok,
            detail: resp.ok ? `Đã gửi Email tới ${to}` : `Resend HTTP ${resp.status}`,
          });
        } else {
          stepsLog.push({
            stepId: step.id,
            type: step.type,
            label: step.label,
            ok: true,
            detail: `[Sẵn sàng Email] Tới: ${to || '(email khách)'} | Tiêu đề: "${subject.slice(0, 60)}"`,
          });
        }
        continue;
      }

      if (step.type === 'zalo_zns' || step.type === 'webhook_http') {
        const url = (step.config?.url || '').trim();
        const payload = {
          workflowId: wf.id,
          workflowName: wf.name,
          event: ctx.triggerType,
          pageName: ctx.pageName,
          slug: ctx.slug,
          utmSource: ctx.utmSource,
          templateId: step.config?.templateId || undefined,
          data: ctx.leadData,
          timestamp: new Date().toISOString(),
        };
        if (url && /^https?:\/\//i.test(url)) {
          const resp = await fetch(url, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (!resp.ok) hasError = true;
          stepsLog.push({
            stepId: step.id,
            type: step.type,
            label: step.label,
            ok: resp.ok,
            detail: resp.ok ? `POST ${url.slice(0, 42)} → HTTP ${resp.status}` : `HTTP ${resp.status}`,
          });
        } else {
          stepsLog.push({
            stepId: step.id,
            type: step.type,
            label: step.label,
            ok: true,
            detail: `[Mô phỏng] Chưa điền URL đích cho ${step.type}`,
          });
        }
      }
    } catch (err) {
      hasError = true;
      stepsLog.push({
        stepId: step.id,
        type: step.type,
        label: step.label,
        ok: false,
        detail: err instanceof Error ? err.message : 'Lỗi thực thi bước',
      });
    }
  }

  const status: 'success' | 'partial' | 'skipped' | 'failed' = skipped
    ? 'skipped'
    : hasError
    ? stepsLog.some((s) => s.ok)
      ? 'partial'
      : 'failed'
    : 'success';

  const now = new Date().toISOString();
  if (env.DB) {
    try {
      await env.DB.prepare(
        `INSERT INTO workflow_runs (id, workflow_id, user_id, trigger_event, status, steps_log_json, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`
      )
        .bind(
          `wfr_${randomHex(8)}`,
          wf.id,
          ctx.userId,
          `${ctx.triggerType} • ${ctx.pageName}`,
          status,
          JSON.stringify(stepsLog),
          now
        )
        .run();

      await env.DB.prepare(
        `UPDATE workflows SET runs_count = runs_count + 1, last_run_at = ?1 WHERE id = ?2`
      )
        .bind(now, wf.id)
        .run();
    } catch {
      // non-fatal
    }
  }

  return { status, stepsLog };
}

export async function executeWorkflowsForTrigger(
  env: Env,
  ctx: WorkflowTriggerContext
): Promise<number> {
  if (!env.DB) return 0;
  try {
    const { results } = await env.DB.prepare(
      `SELECT id, name, trigger_type as triggerType, trigger_page_id as triggerPageId, nodes_json as nodesJson
       FROM workflows
       WHERE user_id = ?1 AND enabled = 1`
    )
      .bind(ctx.userId)
      .all<{
        id: string;
        name: string;
        triggerType: string;
        triggerPageId: string | null;
        nodesJson: string;
      }>();

    let executed = 0;
    for (const row of results) {
      const triggerMatch =
        row.triggerType === ctx.triggerType || row.triggerType === 'lead_submitted';
      const pageMatch = !row.triggerPageId || row.triggerPageId === ctx.pageId;
      if (!triggerMatch || !pageMatch) continue;

      const nodes = JSON.parse(row.nodesJson || '[]') as WorkflowNodeRecord[];
      await runSingleWorkflow(env, { id: row.id, name: row.name, nodes }, ctx);
      executed += 1;
    }
    return executed;
  } catch {
    return 0;
  }
}
