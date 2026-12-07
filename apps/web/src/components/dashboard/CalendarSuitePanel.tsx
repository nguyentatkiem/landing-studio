import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  Phone,
  Plus,
  Save,
  Settings,
  Trash2,
  User,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  DEFAULT_CALENDAR_SETTINGS,
  pickRoundRobinStaff,
  useWorkspaceStore,
  type AppointmentRecord,
  type AppointmentStatus,
  type CalendarSettings,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

const LOCAL_APTS_KEY = 'landing-studio-appointments-v1';
const LOCAL_CAL_CFG_KEY = 'landing-studio-calendar-cfg-v1';

const STATUS_BADGE: Record<AppointmentStatus, { label: string; cls: string }> = {
  pending: { label: 'Chờ xác nhận', cls: 'bg-amber-500/20 text-amber-300' },
  confirmed: { label: 'Đã xác nhận', cls: 'bg-sky-500/20 text-sky-300' },
  completed: { label: 'Đã đến / Xong', cls: 'bg-emerald-500/20 text-emerald-300' },
  noshow: { label: 'Bùng hẹn (No-Show)', cls: 'bg-rose-500/20 text-rose-300' },
  cancelled: { label: 'Đã hủy', cls: 'bg-slate-800 text-slate-400' },
};

function todayIso(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const CalendarSuitePanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);

  const [subTab, setSubTab] = useState<'week' | 'list' | 'settings'>('week');
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [settings, setSettings] = useState<CalendarSettings>(DEFAULT_CALENDAR_SETTINGS);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newApt, setNewApt] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    serviceName: 'Tư vấn chuyên sâu 1-1',
    bookingDate: todayIso(0),
    bookingTime: '10:00',
    assignedStaff: '',
  });
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('Chuyên viên tư vấn');

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3600);
  };

  useEffect(() => {
    if (!token) {
      let localApts = loadJson<AppointmentRecord[]>(LOCAL_APTS_KEY, []);
      if (localApts.length === 0) {
        const now = new Date().toISOString();
        localApts = [
          {
            id: 'apt_demo_1',
            serviceName: 'Soi da & Tư vấn Liệu trình Trẻ hóa',
            bookingDate: todayIso(0),
            bookingTime: '10:00',
            durationMin: 45,
            customerName: 'Nguyễn Minh Anh',
            customerPhone: '0912888999',
            customerEmail: 'minhanh@example.com',
            assignedStaff: DEFAULT_CALENDAR_SETTINGS.staff[0].name,
            status: 'confirmed',
            reminderSent: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 'apt_demo_2',
            serviceName: 'Khám & Chụp phim Implant 3D',
            bookingDate: todayIso(1),
            bookingTime: '14:30',
            durationMin: 45,
            customerName: 'Trần Quốc Bảo',
            customerPhone: '0987654321',
            customerEmail: 'quocbao@example.com',
            assignedStaff: DEFAULT_CALENDAR_SETTINGS.staff[1].name,
            status: 'pending',
            reminderSent: false,
            createdAt: now,
            updatedAt: now,
          },
        ];
        localStorage.setItem(LOCAL_APTS_KEY, JSON.stringify(localApts));
      }
      setAppointments(localApts);
      setSettings(loadJson<CalendarSettings>(LOCAL_CAL_CFG_KEY, DEFAULT_CALENDAR_SETTINGS));
      return;
    }

    setLoading(true);
    saasApi
      .getCalendarData()
      .then((res) => {
        setAppointments(res.appointments);
        setSettings(res.settings);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const weekDays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const iso = todayIso(i);
        const d = new Date(`${iso}T00:00:00`);
        return {
          iso,
          label: d.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' }),
        };
      }),
    []
  );

  const stats = useMemo(() => {
    const total = appointments.length;
    const pending = appointments.filter((a) => a.status === 'pending').length;
    const confirmed = appointments.filter((a) => a.status === 'confirmed').length;
    const completed = appointments.filter((a) => a.status === 'completed').length;
    const noshow = appointments.filter((a) => a.status === 'noshow').length;
    const noShowPct = total > 0 ? Math.round((noshow / total) * 100) : 0;
    return { total, pending, confirmed, completed, noShowPct };
  }, [appointments]);

  const persistLocalApts = (next: AppointmentRecord[]) => {
    setAppointments(next);
    if (!token) localStorage.setItem(LOCAL_APTS_KEY, JSON.stringify(next));
  };

  const handleCreateApt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApt.customerName.trim()) return;

    if (!token) {
      const staffName =
        newApt.assignedStaff || pickRoundRobinStaff(settings.staff, appointments.length);
      const clash = appointments.some(
        (a) =>
          a.assignedStaff === staffName &&
          a.bookingDate === newApt.bookingDate &&
          a.bookingTime === newApt.bookingTime &&
          a.status !== 'cancelled' &&
          a.status !== 'noshow'
      );
      if (clash) {
        flash(`⚠️ Trùng lịch! "${staffName}" đã có khách lúc ${newApt.bookingTime} ngày ${newApt.bookingDate}.`);
        return;
      }
      const now = new Date().toISOString();
      const created: AppointmentRecord = {
        id: `apt_${Date.now().toString(36)}`,
        serviceName: newApt.serviceName,
        bookingDate: newApt.bookingDate,
        bookingTime: newApt.bookingTime,
        durationMin: settings.slotDurationMin,
        customerName: newApt.customerName.trim(),
        customerPhone: newApt.customerPhone.trim() || '—',
        customerEmail: newApt.customerEmail.trim(),
        assignedStaff: staffName,
        status: 'confirmed',
        reminderSent: false,
        createdAt: now,
        updatedAt: now,
      };
      persistLocalApts([...appointments, created]);
      setShowNewModal(false);
      setNewApt({ ...newApt, customerName: '', customerPhone: '', customerEmail: '' });
      flash(`✅ Đã xếp lịch cho ${created.customerName} (Phân bổ Round-Robin → ${staffName})!`);
      return;
    }

    try {
      const res = await saasApi.createAppointment(newApt);
      setAppointments((prev) => [...prev, res.appointment]);
      setShowNewModal(false);
      setNewApt({ ...newApt, customerName: '', customerPhone: '', customerEmail: '' });
      flash(`✅ Đã xếp lịch thành công (Phân bổ → ${res.appointment.assignedStaff})!`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi tạo lịch hẹn');
    }
  };

  const handleUpdateApt = async (
    apt: AppointmentRecord,
    patch: Partial<AppointmentRecord> & { sendReminder?: boolean }
  ) => {
    const next = appointments.map((a) =>
      a.id === apt.id
        ? {
            ...a,
            ...patch,
            reminderSent: patch.sendReminder ? true : a.reminderSent,
          }
        : a
    );
    persistLocalApts(next);
    if (token) {
      try {
        const res = await saasApi.updateAppointment(apt.id, patch);
        if (res.reminderNote) flash(res.reminderNote);
      } catch {
        // ignore
      }
    } else if (patch.sendReminder) {
      flash(`🔔 Đã gửi nhắc lịch hẹn cho ${apt.customerName} (${apt.customerPhone})!`);
    }
  };

  const handleSaveSettings = async () => {
    if (!token) {
      localStorage.setItem(LOCAL_CAL_CFG_KEY, JSON.stringify(settings));
      flash('Đã lưu cấu hình Round-Robin & Giờ làm việc!');
      return;
    }
    try {
      await saasApi.saveCalendarSettings(settings);
      flash('Đã đồng bộ cấu hình Lịch hẹn & Round-Robin lên Cloudflare D1!');
    } catch {
      flash('Lỗi lưu cấu hình lịch');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-500/30 bg-gradient-to-r from-sky-950/60 via-slate-900 to-slate-950 p-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-3 py-1 text-[10px] font-black text-sky-300 ring-1 ring-sky-400/30">
            <Calendar className="h-3.5 w-3.5" /> PHASE 25 • APPOINTMENT CALENDAR SUITE & ROUND-ROBIN (GHL)
          </div>
          <h2 className="mt-2 text-xl font-black text-white">
            Quản Lý Lịch Hẹn Tuần, Chặn Trùng Slot & Tự Động Phân Bổ Nhân Viên
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Đồng bộ tự động từ Block #38 Booking Calendar, chia đều lịch cho nhân viên/bác sĩ (Round-Robin) & gửi nhắc hẹn 1 chạm.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
            {[
              { id: 'week', label: 'Lịch 7 Ngày' },
              { id: 'list', label: `Danh sách (${appointments.length})` },
              { id: 'settings', label: 'Round-Robin & Giờ' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id as typeof subTab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  subTab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-extrabold text-white shadow hover:bg-sky-500"
          >
            <Plus className="h-4 w-4" /> Xếp Lịch Mới
          </button>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}

      {/* 4 Calendar KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Tổng Lịch Hẹn</div>
          <div className="mt-1.5 text-2xl font-black text-white">{stats.total}</div>
        </div>
        <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4">
          <div className="text-[11px] font-bold text-amber-300 uppercase">Chờ Xác Nhận</div>
          <div className="mt-1.5 text-2xl font-black text-amber-300">{stats.pending}</div>
        </div>
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4">
          <div className="text-[11px] font-bold text-emerald-300 uppercase">Đã Xác Nhận / Xong</div>
          <div className="mt-1.5 text-2xl font-black text-emerald-400">
            {stats.confirmed + stats.completed}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Tỷ Lệ No-Show</div>
          <div className="mt-1.5 text-2xl font-black text-rose-400">{stats.noShowPct}%</div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-sky-400" />
        </div>
      ) : subTab === 'week' ? (
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[980px] grid-cols-7 gap-3">
            {weekDays.map((day) => {
              const dayApts = appointments
                .filter((a) => a.bookingDate === day.iso)
                .sort((a, b) => a.bookingTime.localeCompare(b.bookingTime));
              return (
                <div key={day.iso} className="flex min-h-[340px] flex-col rounded-2xl border border-slate-800 bg-slate-900/75">
                  <div className="border-b border-slate-800 bg-slate-950/60 p-3 text-center">
                    <div className="text-xs font-black text-white">{day.label}</div>
                    <div className="text-[10px] text-slate-500">{dayApts.length} lịch hẹn</div>
                  </div>
                  <div className="flex-1 space-y-2 p-2.5">
                    {dayApts.length === 0 ? (
                      <div className="py-8 text-center text-[10px] text-slate-600">Trống lịch</div>
                    ) : (
                      dayApts.map((apt) => (
                        <div key={apt.id} className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-[11px]">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1 font-black text-sky-300">
                              <Clock className="h-3 w-3" /> {apt.bookingTime}
                            </span>
                            <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${STATUS_BADGE[apt.status].cls}`}>
                              {STATUS_BADGE[apt.status].label}
                            </span>
                          </div>
                          <div className="mt-1.5 font-extrabold text-white">{apt.customerName}</div>
                          <div className="text-[10px] text-slate-400">{apt.serviceName}</div>
                          <div className="mt-1 flex items-center gap-1 text-[10px] text-indigo-300">
                            <User className="h-3 w-3" /> {apt.assignedStaff}
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1 border-t border-slate-800 pt-2">
                            {apt.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateApt(apt, { status: 'confirmed' })}
                                className="rounded bg-sky-600/20 px-1.5 py-0.5 text-[9px] font-bold text-sky-300 hover:bg-sky-600 hover:text-white"
                              >
                                Xác nhận
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleUpdateApt(apt, { status: 'completed' })}
                              className="rounded bg-emerald-600/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300 hover:bg-emerald-600 hover:text-white"
                            >
                              Đã đến
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateApt(apt, { sendReminder: true })}
                              className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 hover:bg-amber-500 hover:text-slate-950"
                            >
                              {apt.reminderSent ? '✓ Đã nhắc' : 'Nhắc hẹn'}
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : subTab === 'list' ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/75">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/70 text-[11px] text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3">Ngày & Giờ</th>
                <th className="px-4 py-3">Khách hàng</th>
                <th className="px-4 py-3">Dịch vụ</th>
                <th className="px-4 py-3">Phụ trách (Round-Robin)</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {appointments.map((apt) => (
                <tr key={apt.id} className="hover:bg-slate-800/30">
                  <td className="px-4 py-3 font-mono font-bold text-sky-300">
                    {apt.bookingDate} • {apt.bookingTime}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-white">{apt.customerName}</div>
                    <div className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Phone className="h-3 w-3" /> {apt.customerPhone}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{apt.serviceName}</td>
                  <td className="px-4 py-3 font-semibold text-indigo-300">{apt.assignedStaff}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[apt.status].cls}`}>
                      {STATUS_BADGE[apt.status].label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        title="Gửi nhắc hẹn"
                        onClick={() => handleUpdateApt(apt, { sendReminder: true })}
                        className="rounded-lg border border-slate-700 p-1.5 text-amber-300 hover:bg-amber-500 hover:text-slate-950"
                      >
                        <Bell className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Đánh dấu Đã đến"
                        onClick={() => handleUpdateApt(apt, { status: 'completed' })}
                        className="rounded-lg border border-slate-700 p-1.5 text-emerald-400 hover:bg-emerald-600 hover:text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Đánh dấu No-Show"
                        onClick={() => handleUpdateApt(apt, { status: 'noshow' })}
                        className="rounded-lg border border-slate-700 p-1.5 text-rose-400 hover:bg-rose-600 hover:text-white"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Xóa lịch"
                        onClick={async () => {
                          persistLocalApts(appointments.filter((x) => x.id !== apt.id));
                          if (token) await saasApi.deleteAppointment(apt.id).catch(() => {});
                        }}
                        className="rounded-lg border border-slate-700 p-1.5 text-slate-500 hover:bg-rose-600 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Round-Robin Staff & Buffer Settings */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-black text-white">
              <Settings className="h-4 w-4 text-sky-400" /> Giờ Làm Việc & Thời Gian Nghỉ Đệm (Buffer)
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="mb-1 block text-slate-400">Giờ mở cửa</label>
                <input
                  type="time"
                  value={settings.workingHoursStart}
                  onChange={(e) => setSettings({ ...settings, workingHoursStart: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Giờ đóng cửa</label>
                <input
                  type="time"
                  value={settings.workingHoursEnd}
                  onChange={(e) => setSettings({ ...settings, workingHoursEnd: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Thời lượng mỗi ca (phút)</label>
                <input
                  type="number"
                  value={settings.slotDurationMin}
                  onChange={(e) => setSettings({ ...settings, slotDurationMin: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Nghỉ đệm Buffer (phút)</label>
                <input
                  type="number"
                  value={settings.bufferMinutes}
                  onChange={(e) => setSettings({ ...settings, bufferMinutes: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-bold text-slate-200">
              <input
                type="checkbox"
                checked={settings.roundRobinEnabled}
                onChange={(e) => setSettings({ ...settings, roundRobinEnabled: e.target.checked })}
              />
              Bật tự động xoay vòng Round-Robin cho đội ngũ nhân viên/bác sĩ
            </label>

            <button
              type="button"
              onClick={handleSaveSettings}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black text-white hover:bg-emerald-500"
            >
              <Save className="h-4 w-4" /> Lưu Cấu Hình Lịch
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-black text-white">
              <Users className="h-4 w-4 text-indigo-400" /> Danh Sách Chuyên Viên / Bác Sĩ Nhận Lịch
            </div>
            <div className="space-y-2">
              {settings.staff.map((st) => (
                <div key={st.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                  <div>
                    <div className="font-extrabold text-white">{st.name}</div>
                    <div className="text-[11px] text-slate-400">{st.role}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        staff: settings.staff.filter((x) => x.id !== st.id),
                      })
                    }
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-600 hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newStaffName}
                onChange={(e) => setNewStaffName(e.target.value)}
                placeholder="Tên nhân viên / bác sĩ..."
                className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newStaffName.trim()) return;
                  setSettings({
                    ...settings,
                    staff: [
                      ...settings.staff,
                      {
                        id: `stf_${Date.now().toString(36)}`,
                        name: newStaffName.trim(),
                        role: newStaffRole,
                        color: '#6366f1',
                        active: true,
                      },
                    ],
                  });
                  setNewStaffName('');
                  setNewStaffRole('Chuyên viên tư vấn');
                }}
                className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white"
              >
                + Thêm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal New Appointment */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <form onSubmit={handleCreateApt} className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">Xếp Lịch Hẹn Mới (Tự Chống Trùng)</h3>
              <button type="button" onClick={() => setShowNewModal(false)} className="rounded-lg p-1 text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <input
                required
                type="text"
                value={newApt.customerName}
                onChange={(e) => setNewApt({ ...newApt, customerName: e.target.value })}
                placeholder="Họ tên khách hàng *"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <input
                type="tel"
                value={newApt.customerPhone}
                onChange={(e) => setNewApt({ ...newApt, customerPhone: e.target.value })}
                placeholder="Số điện thoại / Zalo"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={newApt.serviceName}
                onChange={(e) => setNewApt({ ...newApt, serviceName: e.target.value })}
                placeholder="Dịch vụ đặt hẹn"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  type="date"
                  value={newApt.bookingDate}
                  onChange={(e) => setNewApt({ ...newApt, bookingDate: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  type="time"
                  value={newApt.bookingTime}
                  onChange={(e) => setNewApt({ ...newApt, bookingTime: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <select
                value={newApt.assignedStaff}
                onChange={(e) => setNewApt({ ...newApt, assignedStaff: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                <option value="">Tự động phân bổ Round-Robin</option>
                {settings.staff.map((s) => (
                  <option key={s.id} value={s.name}>
                    Chỉ định: {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setShowNewModal(false)} className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-bold text-slate-300">
                Hủy
              </button>
              <button type="submit" className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-500">
                Lưu Lịch Hẹn
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
