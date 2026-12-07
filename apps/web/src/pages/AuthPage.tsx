import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Cloud,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import { useWorkspaceStore } from '@landing-studio/core';
import { saasApi, syncWorkspaceFromCloud } from '../lib/api';
import { ThemeToggleButton } from '../lib/uiTheme';

interface AuthPageProps {
  initialMode: 'login' | 'register';
}

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: 'bg-slate-700' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { score: 1, label: 'Yếu (nên ≥ 8 ký tự)', color: 'bg-rose-500' };
  if (score === 2) return { score: 2, label: 'Khá tốt', color: 'bg-amber-400' };
  return { score: 3, label: 'Mật khẩu mạnh', color: 'bg-emerald-500' };
}

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get('next') || '/dashboard';
  const refParam = searchParams.get('ref');

  useEffect(() => {
    if (refParam) {
      try {
        localStorage.setItem('ls_ref_code', refParam.trim().toUpperCase());
      } catch {
        // ignore
      }
    }
  }, [refParam]);

  const user = useWorkspaceStore((s) => s.user);
  const setAuth = useWorkspaceStore((s) => s.setAuth);

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [resetInfo, setResetInfo] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
  }, [initialMode]);

  useEffect(() => {
    if (user) {
      navigate(nextPath, { replace: true });
    }
  }, [user, navigate, nextPath]);

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const storedRef = (() => {
        try {
          return localStorage.getItem('ls_ref_code') || undefined;
        } catch {
          return undefined;
        }
      })();
      const res =
        mode === 'register'
          ? await saasApi.register({ name: name.trim(), email: email.trim(), password, refCode: storedRef })
          : await saasApi.login({ email: email.trim(), password });
      setAuth(res.user, res.token);
      await syncWorkspaceFromCloud();
      navigate(nextPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra, vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetInfo(null);
    setLoading(true);
    try {
      const res = await saasApi.forgotPassword({
        email: email.trim(),
        resetCode: resetCode.trim() || undefined,
        newPassword: resetCode.trim() ? password : undefined,
      });
      setResetInfo(res.message);
      if (res.demoResetCode) {
        setResetCode(res.demoResetCode);
      } else {
        setForgotMode(false);
        setResetCode('');
        setPassword('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi khôi phục mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-slate-950 text-slate-100 lg:grid-cols-12">
      {/* Left Brand Showcase Panel */}
      <div data-ls-keep-dark="true" className="relative hidden flex-col justify-between overflow-hidden border-r border-slate-800/80 bg-gradient-to-br from-slate-950 via-indigo-950/90 to-slate-900 p-10 lg:col-span-6 lg:flex xl:col-span-7">
        <div className="pointer-events-none absolute -top-28 -left-28 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-28 -bottom-28 h-96 w-96 rounded-full bg-fuchsia-600/20 blur-3xl" />

        {/* Top Logo */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="text-lg font-black tracking-tight text-white">LandingStudio</div>
              <div className="text-[10px] font-bold tracking-wider text-indigo-300 uppercase">
                ALL-IN-ONE SAAS BUILDER
              </div>
            </div>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-bold text-slate-200 backdrop-blur transition hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Về trang chủ
          </Link>
        </div>

        {/* Center Pitch */}
        <div className="relative z-10 my-auto max-w-xl py-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-200">
            <Cloud className="h-3.5 w-3.5" /> Cloudflare Edge + D1 Cloud + Workers AI
          </span>

          <h1 className="mt-5 text-4xl leading-tight font-black text-white">
            Xây Dựng Landing Page Chuyển Đổi Cao Nhanh Gấp 10 Lần
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Chỉ một tài khoản duy nhất để truy cập trọn bộ 104 Template đa ngành (10 kiến trúc thiết kế), trình kéo thả Free-Form (x,y), A/B Testing, Lead CRM và xuất bản tốc độ biên toàn cầu.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3">
            {[
              '54+ Template 10 ngành chuyên sâu',
              '30 Block chốt đơn & Vòng quay',
              'Cloudflare Workers AI tạo trang',
              'A/B Testing 50/50 & Webhook',
              'Custom Domain CNAME & Pixel',
              'Xuất code HTML / React / Next.js',
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-slate-200 backdrop-blur"
              >
                <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          {/* Testimonial Card */}
          <div className="mt-8 rounded-2xl border border-white/10 bg-slate-950/60 p-5 backdrop-blur">
            <div className="flex gap-1 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
              ))}
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
              “Mình chuyển toàn bộ 20 chiến dịch quảng cáo từ nền tảng cũ sang LandingStudio. Tốc độ tải trên Mobile nhanh hơn hẳn, tỷ lệ điền Form tăng rõ rệt và Lead bắn về Telegram tức thì.”
            </p>
            <div className="mt-3 flex items-center gap-2.5">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80"
                alt="Nguyễn Minh Hoàng"
                className="h-8 w-8 rounded-full object-cover"
              />
              <div>
                <div className="text-xs font-bold text-white">Nguyễn Minh Hoàng</div>
                <div className="text-[11px] text-slate-400">Head of Growth, Vela Commerce</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Security Seal */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" /> Bảo mật PBKDF2-SHA256 & Cloudflare Edge SSL
          </span>
          <span>© 2026 LandingStudio</span>
        </div>
      </div>

      {/* Right Auth Form Column */}
      <div className="relative flex flex-col justify-center px-5 py-10 sm:px-10 lg:col-span-6 xl:col-span-5">
        <div className="absolute top-4 right-5">
          <ThemeToggleButton compact />
        </div>
        <div className="mx-auto w-full max-w-md">
          {/* Mobile Header */}
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="text-base font-black text-white">LandingStudio</span>
            </Link>
            <Link to="/" className="text-xs font-bold text-slate-400 hover:text-white">
              ← Trang chủ
            </Link>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                navigate('/login', { replace: true });
              }}
              className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
                mode === 'login' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
                navigate('/register', { replace: true });
              }}
              className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
                mode === 'register' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              Đăng ký miễn phí
            </button>
          </div>

          <div className="mt-7">
            <h2 className="text-2xl font-black text-white">
              {mode === 'login' ? 'Chào mừng trở lại!' : 'Tạo Workspace SaaS miễn phí'}
            </h2>
            <p className="mt-1.5 text-xs text-slate-400">
              {mode === 'login'
                ? 'Đăng nhập để đồng bộ toàn bộ dự án, Leads CRM và kho Media trên Cloudflare D1.'
                : 'Chỉ mất 10 giây — nhận ngay 104 Template đa ngành (12–13 phần) & xuất bản link công khai miễn phí.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-300">
                {error}
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-300">
                  Họ tên hoặc Tên doanh nghiệp
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="VD: Nguyễn Minh Quân / Vela Studio"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 py-3 pr-3.5 pl-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-300">Địa chỉ Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ban@congty.vn"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 py-3 pr-3.5 pl-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-bold text-slate-300">
                  {forgotMode ? 'Mật khẩu mới' : 'Mật khẩu'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode((v) => !v);
                      setError(null);
                      setResetInfo(null);
                    }}
                    className="text-[11px] font-bold text-indigo-400 hover:underline"
                  >
                    {forgotMode ? 'Quay lại đăng nhập' : 'Quên mật khẩu?'}
                  </button>
                )}
              </div>
              {forgotMode && (
                <div className="mb-3 space-y-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-xs">
                  <p className="text-indigo-200">
                    Nhập Email để nhận mã khôi phục 6 ký tự, sau đó nhập Mã + Mật khẩu mới.
                  </p>
                  {resetInfo && <div className="font-bold text-emerald-300">{resetInfo}</div>}
                  <input
                    type="text"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="Mã khôi phục 6 ký tự (để trống nếu chưa lấy mã)"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                  />
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleForgotSubmit}
                    className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                  >
                    {resetCode.trim() ? 'Đặt lại mật khẩu ngay' : 'Lấy mã khôi phục'}
                  </button>
                </div>
              )}
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 py-3 pr-10 pl-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {mode === 'register' && password.length > 0 && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[1, 2, 3].map((step) => (
                      <div
                        key={step}
                        className={`h-1 flex-1 rounded-full transition ${
                          strength.score >= step ? strength.color : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">{strength.label}</div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-indigo-600/25 transition hover:opacity-95 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>{mode === 'register' ? 'Tạo tài khoản & Vào Workspace' : 'Đăng nhập Cloud SaaS'}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Guest Sandbox Option */}
          <div className="mt-6">
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-slate-800" />
              <span className="mx-3 shrink text-[11px] font-semibold text-slate-500">HOẶC TRẢI NGHIỆM NHANH</span>
              <div className="flex-grow border-t border-slate-800" />
            </div>

            <Link
              to="/dashboard"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 py-3 text-xs font-bold text-slate-200 transition hover:border-indigo-500/60 hover:bg-slate-900 hover:text-white"
            >
              Vào thử Editor ngay không cần đăng nhập →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
