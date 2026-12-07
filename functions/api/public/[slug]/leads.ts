import { errorJson, json, randomHex, type PagesContext } from '../../../_lib/env';
import { dispatchLeadWebhooks } from '../../../_lib/webhooks';
import { executeWorkflowsForTrigger } from '../../../_lib/workflowEngine';
import { extractContactFields, syncInboundToCrm } from '../../../_lib/crmSync';

function extractPhone(data: Record<string, string>): string | null {
  for (const [k, v] of Object.entries(data)) {
    if (/(phone|sdt|tel|điện thoại|zalo)/i.test(k) && v && v.trim()) {
      return v.replace(/[\s.-]/g, '').replace(/^\+84/, '0');
    }
  }
  return null;
}

export const onRequestPost = async ({ request, env, params }: PagesContext<{ slug: string }>) => {
  if (!env.DB) return errorJson('Database chưa kết nối', 503);

  const page = await env.DB.prepare(
    `SELECT id, user_id as userId, name, slug, document_json as documentJson
     FROM pages WHERE slug = ?1 AND status = 'published'`
  )
    .bind(params.slug)
    .first<{ id: string; userId: string; name: string; slug: string; documentJson: string }>();

  if (!page) return errorJson('Không tìm thấy trang', 404);

  try {
    const body = (await request.json()) as {
      data?: Record<string, string>;
      abTestId?: string | null;
      variant?: 'A' | 'B' | null;
      utmSource?: string;
      utmMedium?: string;
      utmCampaign?: string;
      device?: string;
    };
    const rawData = body.data || {};

    // Phase 12 Anti-Spam 1: Silent honeypot bot trap
    if (rawData._hp && String(rawData._hp).trim().length > 0) {
      return json({ ok: true, id: 'filtered_bot' }, 200);
    }
    const leadData: Record<string, string> = {};
    for (const [k, v] of Object.entries(rawData)) {
      if (k !== '_hp') leadData[k] = String(v ?? '').slice(0, 500);
    }

    // Phase 12 Anti-Spam 2: Duplicate phone throttle (10 min window per page)
    const phone = extractPhone(leadData);
    if (phone && phone.length >= 9) {
      const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
      const recent = await env.DB.prepare(
        `SELECT id FROM leads WHERE page_id = ?1 AND created_at >= ?2 AND data_json LIKE ?3 LIMIT 1`
      )
        .bind(page.id, tenMinAgo, `%${phone}%`)
        .first();
      if (recent && !leadData._isUpsell) {
        return errorJson(
          'Số điện thoại này vừa gửi đăng ký cách đây ít phút. Nhân viên đang liên hệ với bạn!',
          429
        );
      }
    }

    const leadId = `lead_${randomHex(8)}`;
    const now = new Date().toISOString();
    const utmSource = (body.utmSource || 'direct').slice(0, 64);
    const utmCampaign = (body.utmCampaign || '').slice(0, 100);
    const device = ['desktop', 'tablet', 'mobile'].includes(body.device || '') ? body.device! : 'desktop';
    const cfCountry = ((request as unknown as { cf?: { country?: string } }).cf?.country || 'VN').slice(0, 8);

    const enrichedData = body.variant
      ? { ...leadData, _abVariant: `Bản ${body.variant}` }
      : leadData;

    await env.DB.prepare(
      `INSERT INTO leads (id, page_id, user_id, page_name, data_json, status, notes, utm_source, utm_campaign, device, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, 'new', '', ?6, ?7, ?8, ?9, ?9)`
    )
      .bind(
        leadId,
        page.id,
        page.userId,
        page.name,
        JSON.stringify(enrichedData),
        utmSource,
        utmCampaign,
        device,
        now
      )
      .run();

    await env.DB.prepare(
      `INSERT INTO page_events (id, page_id, user_id, event_type, utm_source, utm_medium, utm_campaign, device, referrer, country, created_at)
       VALUES (?1, ?2, ?3, 'form_submit', ?4, ?5, ?6, ?7, '', ?8, ?9)`
    )
      .bind(
        `evt_${randomHex(8)}`,
        page.id,
        page.userId,
        utmSource,
        (body.utmMedium || '').slice(0, 64),
        utmCampaign,
        device,
        cfCountry,
        now
      )
      .run();

    if (body.abTestId && (body.variant === 'A' || body.variant === 'B')) {
      const col = body.variant === 'B' ? 'leads_b' : 'leads_a';
      await env.DB.prepare(`UPDATE ab_tests SET ${col} = ${col} + 1 WHERE id = ?1`)
        .bind(body.abTestId)
        .run();
    }

    const parsedDoc = JSON.parse(page.documentJson || '{}');
    const webhookResults = await dispatchLeadWebhooks(env, {
      pageId: page.id,
      userId: page.userId,
      pageName: page.name,
      slug: page.slug,
      webhooks: parsedDoc?.settings?.webhooks,
      posConnectors: parsedDoc?.settings?.posConnectors,
      leadData: enrichedData,
    });

    // Phase 17: Execute matching Automation Workflows on Cloudflare Edge
    const detectedTrigger = enrichedData._isUpsell
      ? 'upsell_accepted'
      : enrichedData.orderCode
      ? 'vn_checkout_order'
      : Object.keys(enrichedData).some((k) => k.startsWith('quiz_'))
      ? 'quiz_completed'
      : 'lead_submitted';

    const workflowsTriggered = await executeWorkflowsForTrigger(env, {
      userId: page.userId,
      pageId: page.id,
      pageName: page.name,
      slug: page.slug,
      leadId,
      triggerType: detectedTrigger,
      utmSource,
      utmCampaign,
      leadData: enrichedData,
    });

    // Phase 21 & 22: Sync into Contacts 360°, Unified Inbox & Default Sales Pipeline
    const extracted = extractContactFields(enrichedData);
    const isBooking = Boolean(enrichedData.bookingDate || enrichedData.bookingTime);
    const channel = isBooking ? 'booking' : 'form';
    const autoTags = [
      isBooking ? '#Booking' : enrichedData.orderCode ? '#VNCheckout' : '#FormLead',
      utmSource && utmSource !== 'direct' ? `#${utmSource}` : '',
    ].filter(Boolean);
    const summaryBody = Object.entries(enrichedData)
      .filter(([k]) => !k.startsWith('_'))
      .map(([k, v]) => `${k}: ${v}`)
      .join(' • ');

    await syncInboundToCrm(env, {
      userId: page.userId,
      pageName: page.name,
      channel,
      fullName: extracted.fullName,
      phone: extracted.phone,
      email: extracted.email,
      source: utmSource,
      tags: autoTags,
      messageBody: summaryBody || `Khách vừa gửi form trên trang ${page.name}`,
      activityType: isBooking ? 'booking' : 'form_submit',
      activityTitle: isBooking
        ? `Đặt lịch hẹn từ "${page.name}" (${enrichedData.bookingDate || ''} ${enrichedData.bookingTime || ''})`
        : `Gửi form từ "${page.name}" (${utmSource})`,
      dealValueVnd: extracted.estimatedValueVnd,
      createOpportunity: true,
      meta: { leadId, slug: page.slug, utmSource, utmCampaign },
    });

    // Phase 25: Auto-create Appointment in Calendar Suite with Round-Robin staff assignment
    if (isBooking) {
      try {
        const bDate = String(enrichedData.bookingDate || new Date().toISOString().slice(0, 10));
        const bTime = String(enrichedData.bookingTime || '10:00');
        const cfgRow = await env.DB.prepare(
          `SELECT settings_json as settingsJson FROM calendar_settings WHERE user_id = ?1`
        )
          .bind(page.userId)
          .first<{ settingsJson: string }>();
        const cfg = cfgRow ? JSON.parse(cfgRow.settingsJson || '{}') : {};
        const staffList = Array.isArray(cfg.staff)
          ? cfg.staff.filter((s: any) => s && s.active !== false)
          : [];
        const cntRow = await env.DB.prepare(
          `SELECT COUNT(*) as cnt FROM appointments WHERE user_id = ?1`
        )
          .bind(page.userId)
          .first<{ cnt: number }>();
        const assignedStaff =
          staffList.length > 0
            ? staffList[Number(cntRow?.cnt || 0) % staffList.length].name
            : 'Chuyên viên trực lịch';

        await env.DB.prepare(
          `INSERT INTO appointments (id, user_id, page_slug, service_name, booking_date, booking_time, duration_min, customer_name, customer_phone, customer_email, assigned_staff, status, notes, reminder_sent, created_at, updated_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, 'pending', ?12, 0, ?13, ?13)`
        )
          .bind(
            `apt_${randomHex(7)}`,
            page.userId,
            page.slug,
            String(enrichedData.service || enrichedData.bookingService || page.name),
            bDate,
            bTime,
            Number(cfg.slotDurationMin || 45),
            extracted.fullName,
            extracted.phone || 'Chưa có SĐT',
            extracted.email || null,
            assignedStaff,
            summaryBody,
            now
          )
          .run();
      } catch {
        // non-fatal
      }
    }

    // Phase 26 & 29: Auto-create Commerce Order + track Coupon used_count + Auto-Enroll LMS Course
    let enrolledPortalUrl: string | null = null;
    if (enrichedData.orderCode || extracted.estimatedValueVnd > 0) {
      try {
        const orderCode =
          String(enrichedData.orderCode || '').trim() || `ORD${randomHex(3).toUpperCase()}`;
        const payMethod = /vietqr|qr|chuyển khoản|bank/i.test(String(enrichedData.paymentMethod || ''))
          ? 'vietqr'
          : 'cod';
        const couponCode = String(enrichedData.couponCode || '').trim().toUpperCase();
        const discountVnd = Math.max(0, Number(enrichedData.discountVnd || 0));
        const total = extracted.estimatedValueVnd || 490000;
        const subtotal = total + discountVnd;

        await env.DB.prepare(
          `INSERT INTO commerce_orders (id, user_id, order_code, page_slug, customer_name, customer_phone, customer_email, shipping_address, items_summary, subtotal_vnd, discount_vnd, coupon_code, total_vnd, payment_method, payment_status, fulfillment_status, abandoned_recovered, created_at, updated_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, 'unpaid', 'pending', 0, ?15, ?15)`
        )
          .bind(
            `ord_${randomHex(7)}`,
            page.userId,
            orderCode,
            page.slug,
            extracted.fullName,
            extracted.phone || 'Chưa có SĐT',
            extracted.email || null,
            String(enrichedData.address || enrichedData.fullAddress || ''),
            String(enrichedData.product || enrichedData.variant || page.name),
            subtotal,
            discountVnd,
            couponCode,
            total,
            payMethod,
            now
          )
          .run();

        if (couponCode) {
          await env.DB.prepare(
            `UPDATE coupons SET used_count = used_count + 1 WHERE user_id = ?1 AND code = ?2`
          )
            .bind(page.userId, couponCode)
            .run();
        }
      } catch {
        // non-fatal
      }
    }

    // Phase 29: Auto-Enroll LMS Course when autoEnrollCourseSlug & customer email are provided
    const targetCourseSlug = String(enrichedData.autoEnrollCourseSlug || '').trim();
    if (targetCourseSlug && extracted.email) {
      try {
        const course = await env.DB.prepare(
          `SELECT id, slug FROM courses WHERE slug = ?1 AND user_id = ?2 LIMIT 1`
        )
          .bind(targetCourseSlug, page.userId)
          .first<{ id: string; slug: string }>();
        if (course) {
          const existsEnr = await env.DB.prepare(
            `SELECT id FROM course_enrollments WHERE course_id = ?1 AND student_email = ?2 LIMIT 1`
          )
            .bind(course.id, extracted.email)
            .first();
          if (!existsEnr) {
            await env.DB.prepare(
              `INSERT INTO course_enrollments (id, course_id, user_id, student_name, student_email, student_phone, completed_lessons_json, progress_pct, enrolled_at, updated_at)
               VALUES (?1, ?2, ?3, ?4, ?5, ?6, '[]', 0, ?7, ?7)`
            )
              .bind(`enr_${randomHex(7)}`, course.id, page.userId, extracted.fullName, extracted.email, extracted.phone || '', now)
              .run();
          }
          enrolledPortalUrl = `/portal/${course.slug}`;
        }
      } catch {
        // non-fatal
      }
    }

    return json({ ok: true, id: leadId, webhooks: webhookResults, workflowsTriggered, enrolledPortalUrl }, 201);
  } catch (err) {
    return errorJson(err instanceof Error ? err.message : 'Lỗi gửi form', 500);
  }
};
