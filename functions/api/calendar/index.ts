import { errorJson, getAuthUser, json, randomHex, type PagesContext } from '../../_lib/env';

const DEFAULT_SETTINGS = {
  workingHoursStart: '08:30',
  workingHoursEnd: '20:00',
  bufferMinutes: 15,
  slotDurationMin: 45,
  roundRobinEnabled: true,
  staff: [
    { id: 'stf_1', name: 'BS. Nguyễn Lan Anh', role: 'Chuyên gia Tư vấn Chính', color: '#6366f1', active: true },
    { id: 'stf_2', name: 'ThS. Trần Quốc Huy', role: 'Chuyên viên Giải pháp', color: '#10b981', active: true },
    { id: 'stf_3', name: 'Lê Minh Thư', role: 'Quản lý Khách hàng VIP', color: '#f59e0b', active: true },
  ],
};

export const onRequestGet = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const [aptsRes, cfgRow] = await Promise.all([
    env.DB.prepare(
      `SELECT id, page_slug as pageSlug, service_name as serviceName, booking_date as bookingDate,
              booking_time as bookingTime, duration_min as durationMin, customer_name as customerName,
              customer_phone as customerPhone, customer_email as customerEmail, assigned_staff as assignedStaff,
              status, notes, reminder_sent as reminderSent, created_at as createdAt, updated_at as updatedAt
       FROM appointments WHERE user_id = ?1 ORDER BY booking_date ASC, booking_time ASC LIMIT 200`
    )
      .bind(user.id)
      .all<Record<string, any>>(),
    env.DB.prepare(`SELECT settings_json as settingsJson FROM calendar_settings WHERE user_id = ?1`)
      .bind(user.id)
      .first<{ settingsJson: string }>(),
  ]);

  const settings = cfgRow ? JSON.parse(cfgRow.settingsJson || '{}') : DEFAULT_SETTINGS;
  const appointments = (aptsRes.results || []).map((a) => ({
    ...a,
    durationMin: Number(a.durationMin || 45),
    reminderSent: Boolean(a.reminderSent),
  }));

  return json({ appointments, settings });
};

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const customerName = String(body.customerName || '').trim();
  const customerPhone = String(body.customerPhone || '').trim();
  const bookingDate = String(body.bookingDate || '').trim();
  const bookingTime = String(body.bookingTime || '').trim();
  if (!customerName || !bookingDate || !bookingTime) {
    return errorJson('Thiếu họ tên khách, ngày hoặc giờ hẹn', 400);
  }

  const cfgRow = await env.DB.prepare(`SELECT settings_json as settingsJson FROM calendar_settings WHERE user_id = ?1`)
    .bind(user.id)
    .first<{ settingsJson: string }>();
  const settings = cfgRow ? JSON.parse(cfgRow.settingsJson || '{}') : DEFAULT_SETTINGS;
  const activeStaff = (settings.staff || DEFAULT_SETTINGS.staff).filter((s: any) => s.active !== false);

  // Determine assigned staff (explicit or Round-Robin)
  let assignedStaff = String(body.assignedStaff || '').trim();
  if (!assignedStaff) {
    const cnt = await env.DB.prepare('SELECT COUNT(*) as cnt FROM appointments WHERE user_id = ?1')
      .bind(user.id)
      .first<{ cnt: number }>();
    assignedStaff =
      activeStaff.length > 0
        ? activeStaff[Number(cnt?.cnt || 0) % activeStaff.length].name
        : 'Chuyên viên trực lịch';
  }

  // Anti double-booking check for same staff + date + time
  const clash = await env.DB.prepare(
    `SELECT id FROM appointments
     WHERE user_id = ?1 AND assigned_staff = ?2 AND booking_date = ?3 AND booking_time = ?4 AND status NOT IN ('cancelled', 'noshow')
     LIMIT 1`
  )
    .bind(user.id, assignedStaff, bookingDate, bookingTime)
    .first();

  if (clash) {
    return errorJson(
      `Khung giờ ${bookingTime} ngày ${bookingDate} của "${assignedStaff}" đã có khách đặt. Vui lòng chọn giờ hoặc nhân viên khác!`,
      409
    );
  }

  const id = `apt_${randomHex(7)}`;
  const now = new Date().toISOString();
  const serviceName = String(body.serviceName || 'Tư vấn chuyên sâu 1-1');
  const durationMin = Number(body.durationMin || settings.slotDurationMin || 45);

  await env.DB.prepare(
    `INSERT INTO appointments (id, user_id, page_slug, service_name, booking_date, booking_time, duration_min, customer_name, customer_phone, customer_email, assigned_staff, status, notes, reminder_sent, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, 'confirmed', ?12, 0, ?13, ?13)`
  )
    .bind(
      id,
      user.id,
      String(body.pageSlug || ''),
      serviceName,
      bookingDate,
      bookingTime,
      durationMin,
      customerName,
      customerPhone || '—',
      String(body.customerEmail || ''),
      assignedStaff,
      String(body.notes || ''),
      now
    )
    .run();

  return json(
    {
      appointment: {
        id,
        pageSlug: String(body.pageSlug || ''),
        serviceName,
        bookingDate,
        bookingTime,
        durationMin,
        customerName,
        customerPhone: customerPhone || '—',
        customerEmail: String(body.customerEmail || ''),
        assignedStaff,
        status: 'confirmed',
        notes: String(body.notes || ''),
        reminderSent: false,
        createdAt: now,
        updatedAt: now,
      },
    },
    201
  );
};

export const onRequestPut = async ({ request, env }: PagesContext) => {
  const user = await getAuthUser(request, env);
  if (!user) return errorJson('Vui lòng đăng nhập', 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const now = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO calendar_settings (user_id, settings_json, updated_at)
     VALUES (?1, ?2, ?3)
     ON CONFLICT(user_id) DO UPDATE SET settings_json = excluded.settings_json, updated_at = excluded.updated_at`
  )
    .bind(user.id, JSON.stringify(body), now)
    .run();

  return json({ ok: true, settings: body });
};
