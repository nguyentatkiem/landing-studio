import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  CreditCard,
  Loader2,
  Mail,
  MessageCircle,
  Play,
  Plug,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useWorkspaceStore } from '@landing-studio/core';
import { saasApi } from '../../lib/api';

export const IntegrationsPanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const user = useWorkspaceStore((s) => s.user);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [status, setStatus] = useState({
    db: true,
    ai: true,
    r2: false,
    globalResend: false,
    cronSecret: false,
  });

  const [webhooks, setWebhooks] = useState({
    sepay: `${window.location.origin}/api/billing/webhook`,
    telegram: `${window.location.origin}/api/webhooks/telegram/${user?.id || 'YOUR_USER_ID'}`,
    zalo: `${window.location.origin}/api/webhooks/zalo/${user?.id || 'YOUR_USER_ID'}`,
    meta: `${window.location.origin}/api/webhooks/meta/${user?.id || 'YOUR_USER_ID'}`,
    cron: `${window.location.origin}/api/automation/run-scheduled`,
  });

  const [badges, setBadges] = useState({
    resendConfigured: false,
    resendMasked: '',
    telegramConfigured: false,
    telegramMasked: '',
    telegramBotUsername: '',
    zaloConfigured: false,
    zaloMasked: '',
    metaConfigured: false,
    metaMasked: '',
    sepayConfigured: false,
    sepayMasked: '',
  });

  const [form, setForm] = useState({
    resendApiKey: '',
    emailFrom: 'LandingStudio <no-reply@takiuni.com>',
    telegramBotToken: '',
    zaloOaAccessToken: '',
    zaloOaSecret: '',
    metaPageAccessToken: '',
    metaVerifyToken: 'landingstudio_verify_2026',
    sepayApiKey: '',
    vietqrBankId: 'MB',
    vietqrAccountNo: '',
    vietqrAccountName: '',
  });

  const [simCode, setSimCode] = useState('ORD123456');
  const [simAmount, setSimAmount] = useState('500000');
  const [runningCron, setRunningCron] = useState(false);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((prev) => (prev === msg ? null : prev)), 5000);
  };

  const copyText = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const loadData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await saasApi.getIntegrations();
      setStatus(res.platformStatus);
      setWebhooks(res.webhooks);
      setBadges({
        resendConfigured: res.integrations.resendConfigured,
        resendMasked: res.integrations.resendMasked,
        telegramConfigured: res.integrations.telegramConfigured,
        telegramMasked: res.integrations.telegramMasked,
        telegramBotUsername: res.integrations.telegramBotUsername,
        zaloConfigured: res.integrations.zaloConfigured,
        zaloMasked: res.integrations.zaloMasked,
        metaConfigured: res.integrations.metaConfigured,
        metaMasked: res.integrations.metaMasked,
        sepayConfigured: res.integrations.sepayConfigured,
        sepayMasked: res.integrations.sepayMasked,
      });
      setForm((prev) => ({
        ...prev,
        emailFrom: res.integrations.emailFrom || prev.emailFrom,
        metaVerifyToken: res.integrations.metaVerifyToken || prev.metaVerifyToken,
        vietqrBankId: res.integrations.vietqrBankId || 'MB',
        vietqrAccountNo: res.integrations.vietqrAccountNo || '',
        vietqrAccountName: res.integrations.vietqrAccountName || '',
      }));
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Không tải được cấu hình tích hợp');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const handleSave = async () => {
    if (!token) {
      flash('Vui lòng đăng nhập Cloud D1 để lưu cấu hình tích hợp thật.');
      return;
    }
    setSaving(true);
    try {
      await saasApi.saveIntegrations(form);
      setForm((prev) => ({
        ...prev,
        resendApiKey: '',
        telegramBotToken: '',
        zaloOaAccessToken: '',
        zaloOaSecret: '',
        metaPageAccessToken: '',
        sepayApiKey: '',
      }));
      await loadData();
      flash('Đã lưu cấu hình Kết nối & API Key lên Cloudflare D1 thành công!');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi lưu cấu hình');
    } finally {
      setSaving(false);
    }
  };

  const handleRegisterTelegram = async () => {
    if (!token) return flash('Vui lòng đăng nhập Cloud D1 trước.');
    try {
      const res = await saasApi.registerTelegramWebhook(form.telegramBotToken || undefined);
      await loadData();
      flash(res.note);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi đăng ký Telegram Webhook');
    }
  };

  const handleTestEmail = async () => {
    if (!token) return flash('Vui lòng đăng nhập Cloud D1 trước.');
    try {
      const res = await saasApi.testIntegrationEmail(user?.email);
      flash(`${res.note} (chế độ: ${res.mode})`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi gửi email test');
    }
  };

  const handleRunCronNow = async () => {
    if (!token) return flash('Vui lòng đăng nhập Cloud D1 trước.');
    setRunningCron(true);
    try {
      const res = await saasApi.runScheduledAutomation();
      flash(
        `Cron chạy xong: ${res.remindersSent} nhắc hẹn • ${res.dripEmailsQueued} Drip • ${res.abandonedRecovered ?? 0} thu hồi giỏ hàng • ${res.socialPostsPublished ?? 0} bài Social tự đăng!`
      );
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi chạy Cron');
    } finally {
      setRunningCron(false);
    }
  };

  const handleSimulateSepay = async () => {
    try {
      const res = await saasApi.simulateSepayWebhook({
        content: `CHUYEN KHOAN ${simCode.trim().toUpperCase()}`,
        transferAmount: Number(simAmount) || 0,
      });
      if (res.ignored) {
        flash(`Webhook nhận thành công nhưng bỏ qua: ${res.reason}`);
      } else {
        flash(
          `✅ Gạch nợ tự động thành công (${res.type})! ${
            res.result?.enrolledCourseSlug ? `Đã mở khóa học /portal/${res.result.enrolledCourseSlug}` : ''
          }`
        );
      }
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi mô phỏng SePay');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/70 via-slate-900 to-emerald-950/50 p-5">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3 py-1 text-[11px] font-black text-indigo-300">
            <Plug className="h-3.5 w-3.5" /> PRODUCTION INTEGRATIONS HUB (PHASE 34–38)
          </div>
          <h2 className="mt-2 text-xl font-extrabold text-white">
            Kết Nối Kênh Thật 2 Chiều, Tự Động Gạch Nợ VietQR & Cron Chạy Ngầm
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            Gắn API Key Resend Email, Telegram Bot, Zalo OA, Facebook Messenger & SePay trực tiếp cho Workspace của bạn — không cần sửa code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRunCronNow}
            disabled={runningCron}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-600 hover:text-white disabled:opacity-50"
          >
            {runningCron ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            Chạy 4 Job Cron ngay
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Lưu toàn bộ cấu hình
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* Platform Infrastructure Live Health */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Cloudflare D1', ok: status.db, desc: 'Database 14 migrations' },
          { label: 'Workers AI (Llama 3.1)', ok: status.ai, desc: 'AI Copilot & Copywriter' },
          { label: 'Cloudflare R2 CDN', ok: status.r2, desc: status.r2 ? 'Bucket đã gắn' : 'D1 Fallback' },
          { label: 'Resend Email Live', ok: badges.resendConfigured || status.globalResend, desc: 'Broadcast & Drip' },
          { label: 'Cron Scheduler 15m', ok: status.cronSecret, desc: '4 Job chạy ngầm' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">{item.label}</span>
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  item.ok ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-amber-400'
                }`}
              />
            </div>
            <div className="mt-1 text-[11px] text-slate-400">{item.desc}</div>
          </div>
        ))}
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Đang tải trạng thái kết nối...
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* 1. Resend Email */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">1. Resend Email Thật (Broadcast, Drip & Biên lai)</h3>
                <p className="text-[11px] text-slate-400">
                  {badges.resendConfigured
                    ? `Đã kích hoạt (${badges.resendMasked || 'Global Env'})`
                    : 'Chưa gắn key — đang ở chế độ edge-preview'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleTestEmail}
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-bold text-amber-300 hover:bg-amber-500 hover:text-slate-950"
            >
              Gửi mail test
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                Resend API Key (bắt đầu bằng <code>re_...</code>)
              </label>
              <input
                type="password"
                value={form.resendApiKey}
                onChange={(e) => setForm({ ...form, resendApiKey: e.target.value })}
                placeholder={badges.resendMasked || 're_xxxxxxxxxxxxxxxxxxxx'}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                Địa chỉ người gửi (Email From)
              </label>
              <input
                type="text"
                value={form.emailFrom}
                onChange={(e) => setForm({ ...form, emailFrom: e.target.value })}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* 2. Telegram Bot 2-Way */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
                <Send className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">2. Telegram Bot 2 Chiều (Inbox)</h3>
                <p className="text-[11px] text-slate-400">
                  {badges.telegramConfigured
                    ? `Đã kết nối ${badges.telegramBotUsername ? `@${badges.telegramBotUsername}` : badges.telegramMasked}`
                    : 'Nhận & trả lời khách Telegram trực tiếp trong Hộp thư hợp nhất'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRegisterTelegram}
              className="inline-flex items-center gap-1 rounded-lg bg-cyan-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-cyan-500"
            >
              <Sparkles className="h-3 w-3" /> 1-Click Gắn Webhook
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                Telegram Bot Token (từ @BotFather)
              </label>
              <input
                type="password"
                value={form.telegramBotToken}
                onChange={(e) => setForm({ ...form, telegramBotToken: e.target.value })}
                placeholder={badges.telegramMasked || '123456789:AAHxxxxxxxxxxxxxxxx'}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-400">Webhook URL</label>
              <div className="flex items-center gap-1.5">
                <code className="flex-1 truncate rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-[11px] text-cyan-300">
                  {webhooks.telegram}
                </code>
                <button
                  type="button"
                  onClick={() => copyText('tg', webhooks.telegram)}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-slate-700"
                >
                  {copiedKey === 'tg' ? 'Đã chép' : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Zalo OA 2-Way */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
              <MessageCircle className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white">3. Zalo OA v3 (Chat 2 Chiều)</h3>
              <p className="text-[11px] text-slate-400">
                {badges.zaloConfigured ? `Đã gắn token (${badges.zaloMasked})` : 'Dán Webhook URL vào trang Zalo Developers → OA Webhook'}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-300">Zalo OA Access Token</label>
              <input
                type="password"
                value={form.zaloOaAccessToken}
                onChange={(e) => setForm({ ...form, zaloOaAccessToken: e.target.value })}
                placeholder={badges.zaloMasked || 'Dán Zalo OA Access Token v3...'}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-400">Zalo Webhook URL</label>
              <div className="flex items-center gap-1.5">
                <code className="flex-1 truncate rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-[11px] text-blue-300">
                  {webhooks.zalo}
                </code>
                <button
                  type="button"
                  onClick={() => copyText('zalo', webhooks.zalo)}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-slate-700"
                >
                  {copiedKey === 'zalo' ? 'Đã chép' : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Facebook Messenger 2-Way */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <MessageCircle className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white">4. Facebook Messenger (Meta Graph v20)</h3>
              <p className="text-[11px] text-slate-400">
                {badges.metaConfigured ? `Đã kết nối (${badges.metaMasked})` : 'Hỗ trợ xác thực hub.challenge & trả lời tin nhắn Fanpage'}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-300">Page Access Token</label>
                <input
                  type="password"
                  value={form.metaPageAccessToken}
                  onChange={(e) => setForm({ ...form, metaPageAccessToken: e.target.value })}
                  placeholder={badges.metaMasked || 'EAAB...'}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-300">Verify Token</label>
                <input
                  type="text"
                  value={form.metaVerifyToken}
                  onChange={(e) => setForm({ ...form, metaVerifyToken: e.target.value })}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-400">Meta Callback URL</label>
              <div className="flex items-center gap-1.5">
                <code className="flex-1 truncate rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-[11px] text-indigo-300">
                  {webhooks.meta}
                </code>
                <button
                  type="button"
                  onClick={() => copyText('meta', webhooks.meta)}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-slate-700"
                >
                  {copiedKey === 'meta' ? 'Đã chép' : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. SePay / Casso Auto-Reconcile VietQR */}
      <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <CreditCard className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white">
                5. SePay / Casso Tự Động Gạch Nợ VietQR (Đơn Hàng <code>ORD...</code> & Đặt Cọc Hợp Đồng <code>HD...</code>)
              </h3>
              <p className="text-[11px] text-slate-400">
                Tiền về tài khoản → tự chuyển đơn sang <strong>Đã thanh toán</strong>, tự mở khóa học LMS & gửi biên lai email.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" /> Hỗ trợ ORD / HD / LSPRO
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-300">Mã Ngân Hàng</label>
            <input
              type="text"
              value={form.vietqrBankId}
              onChange={(e) => setForm({ ...form, vietqrBankId: e.target.value.toUpperCase() })}
              placeholder="MB, VCB, TCB, ACB..."
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-300">Số Tài Khoản</label>
            <input
              type="text"
              value={form.vietqrAccountNo}
              onChange={(e) => setForm({ ...form, vietqrAccountNo: e.target.value })}
              placeholder="0988886688"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-300">Tên Chủ Tài Khoản</label>
            <input
              type="text"
              value={form.vietqrAccountName}
              onChange={(e) => setForm({ ...form, vietqrAccountName: e.target.value.toUpperCase() })}
              placeholder="NGUYEN VAN A"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-300">SePay Webhook API Key</label>
            <input
              type="password"
              value={form.sepayApiKey}
              onChange={(e) => setForm({ ...form, sepayApiKey: e.target.value })}
              placeholder={badges.sepayMasked || 'Tùy chọn bảo mật header'}
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 border-t border-slate-800 pt-4 lg:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-400">
              Webhook URL dán vào SePay / Casso
            </label>
            <div className="flex items-center gap-1.5">
              <code className="flex-1 truncate rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-[11px] text-emerald-300">
                {webhooks.sepay}
              </code>
              <button
                type="button"
                onClick={() => copyText('sepay', webhooks.sepay)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-[11px] font-bold text-slate-200 hover:bg-slate-700"
              >
                {copiedKey === 'sepay' ? 'Đã chép' : 'Copy'}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-400">
              Mô phỏng giao dịch SePay kiểm thử (nhập mã ORD... hoặc HD...)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={simCode}
                onChange={(e) => setSimCode(e.target.value)}
                placeholder="ORD123456"
                className="w-32 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs font-bold text-white uppercase outline-none focus:border-emerald-500"
              />
              <input
                type="number"
                value={simAmount}
                onChange={(e) => setSimAmount(e.target.value)}
                placeholder="500000"
                className="flex-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs text-white outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={handleSimulateSepay}
                className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                Test gạch nợ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
