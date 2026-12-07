import { errorJson, getAuthUser, json, type PagesContext } from '../../_lib/env';

export const onRequestPatch = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const existing = await env.DB.prepare('SELECT * FROM appointments WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .first<Record<string, any>>();
  if (!existing) return errorJson('Không tìm thấy lịch hẹn', 404);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const now = new Date().toISOString();
  let reminderSent = existing.reminder_sent;
  let reminderNote = '';

  if (body.sendReminder) {
    reminderSent = 1;
    if (env.RESEND_API_KEY && existing.customer_email && String(existing.customer_email).includes('@')) {
      try {
        const resp = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            authorization: `Bearer ${env.RESEND_API_KEY}`,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            from: env.EMAIL_FROM || 'LandingStudio <no-reply@takiuni.com>',
            to: [existing.customer_email],
            subject: `📅 Nhắc lịch hẹn ${existing.booking_time} ngày ${existing.booking_date} — ${existing.service_name}`,
            html: `<p>Xin chào <strong>${existing.customer_name}</strong>,</p><p>Nhắc bạn lịch hẹn <strong>${existing.service_name}</strong> vào lúc <strong>${existing.booking_time}</strong> ngày <strong>${existing.booking_date}</strong> cùng <strong>${existing.assigned_staff}</strong>.</p>`,
          }),
        });
        reminderNote = resp.ok ? `Đã gửi Email nhắc hẹn tới ${existing.customer_email}` : `Resend HTTP ${resp.status}`;
      } catch {
        reminderNote = 'Đã đánh dấu nhắc lịch (lỗi mạng Resend)';
      }
    } else {
      reminderNote = `Đã ghi nhận nhắc lịch hẹn cho ${existing.customer_name} (${existing.customer_phone})`;
    }
  }

  await env.DB.prepare(
    `UPDATE appointments
     SET status = ?1, booking_date = ?2, booking_time = ?3, assigned_staff = ?4, notes = ?5, reminder_sent = ?6, updated_at = ?7
     WHERE id = ?8 AND user_id = ?9`
  )
    .bind(
      body.status ?? existing.status,
      body.bookingDate ?? existing.booking_date,
      body.bookingTime ?? existing.booking_time,
      body.assignedStaff ?? existing.assigned_staff,
      body.notes !== undefined ? body.notes : existing.notes,
      reminderSent,
      now,
      params.id,
      user.id
    )
    .run();

  return json({ ok: true, id: params.id, reminderNote, updatedAt: now });
};

export const onRequestDelete = async ({ request, env, params }: PagesContext<{ id: string }>) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  await env.DB.prepare('DELETE FROM appointments WHERE id = ?1 AND user_id = ?2')
    .bind(params.id, user.id)
    .run();

  return json({ ok: true });
};
