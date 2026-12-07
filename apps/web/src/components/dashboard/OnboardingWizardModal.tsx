import React, { useState } from 'react';
import { CheckCircle2, Loader2, Mail, Rocket, Sparkles, X } from 'lucide-react';
import { useWorkspaceStore, type TemplateId } from '@landing-studio/core';
import { saasApi } from '../../lib/api';

interface OnboardingWizardModalProps {
  open: boolean;
  onClose: () => void;
  onCreatedPage?: (pageId: string) => void;
}

const QUICK_INDUSTRIES: Array<{ label: string; templateId: TemplateId; desc: string }> = [
  { label: '💆 Spa & Thẩm Mỹ Viện', templateId: 'spa-aesthetic', desc: 'Đủ 12 phần + Booking + Before/After' },
  { label: '🦷 Nha Khoa / Phòng Khám', templateId: 'dental-clinic', desc: 'Chuẩn y khoa + Lịch khám Round-Robin' },
  { label: '🛒 TMĐT / Mỹ Phẩm / Bán Lẻ', templateId: 'ecommerce-sale', desc: 'VN Checkout + Mã giảm giá + VietQR' },
  { label: '🎓 Khóa Học / Coaching / LMS', templateId: 'graphic-uiux-course', desc: 'Thu Lead + Cổng học viên /portal' },
  { label: '🏢 Bất Động Sản / Nội Thất', templateId: 'shophouse-commercial', desc: 'Luxury Serif + Báo giá Ký điện tử' },
  { label: '🤖 SaaS / Agency / Công Nghệ', templateId: 'ai-saas-agent', desc: 'Dark Cyber Neon + Bảng giá Tháng/Năm' },
];

export const OnboardingWizardModal: React.FC<OnboardingWizardModalProps> = ({
  open,
  onClose,
  onCreatedPage,
}) => {
  const token = useWorkspaceStore((s) => s.token);
  const createProject = useWorkspaceStore((s) => s.createProject);
  const saveProject = useWorkspaceStore((s) => s.saveProject);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [brandName, setBrandName] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState(QUICK_INDUSTRIES[0]);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const handleLaunch = async () => {
    setBusy(true);
    try {
      const title = `${brandName.trim() || 'Thương Hiệu Của Tôi'} — Trang Chính`;
      let page = createProject(title, selectedIndustry.templateId);
      page = { ...page, status: 'published' };
      saveProject(page);
      if (token) {
        try {
          const res = await saasApi.upsertPage(page);
          page = res.page;
          saveProject(page);
        } catch {
          // ignore
        }
      }
      localStorage.setItem('ls_onboarding_done', '1');
      setStep(3);
      window.setTimeout(() => {
        onCreatedPage?.(page.id);
      }, 900);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-indigo-500/40 bg-slate-900 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-indigo-950 to-fuchsia-950/60 px-6 py-4">
          <div className="flex items-center gap-2">
            <Rocket className="h-5 w-5 text-indigo-400" />
            <h2 className="text-sm font-black">Thiết Lập Nhanh Trong 60 Giây (Onboarding)</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.setItem('ls_onboarding_done', '1');
              onClose();
            }}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="text-xs font-black text-indigo-300 uppercase">Bước 1 / 2 • Chọn ngành & tên thương hiệu</div>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Nhập tên Shop / Phòng khám / Thương hiệu của bạn..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm font-bold text-white outline-none focus:border-indigo-500"
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {QUICK_INDUSTRIES.map((ind) => (
                  <button
                    key={ind.templateId}
                    type="button"
                    onClick={() => setSelectedIndustry(ind)}
                    className={`rounded-xl border p-3 text-left transition ${
                      selectedIndustry.templateId === ind.templateId
                        ? 'border-indigo-500 bg-indigo-600/20'
                        : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-white">{ind.label}</div>
                    <div className="mt-0.5 text-[10px] text-slate-400">{ind.desc}</div>
                  </button>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-black text-white hover:bg-indigo-500"
                >
                  Tiếp tục →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="text-xs font-black text-emerald-300 uppercase">
                Bước 2 / 2 • Cài App Mobile (PWA) & Bật Email Thật @takiuni.com
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-xs leading-relaxed text-slate-300 space-y-2">
                <div className="flex items-center gap-1.5 font-extrabold text-white">
                  <Sparkles className="h-4 w-4 text-amber-400" /> Cài lên điện thoại (PWA App):
                </div>
                <p>
                  Mở <strong>https://landing.takiuni.com</strong> trên Safari (iPhone) hoặc Chrome (Android) → chọn <strong>Thêm vào Màn hình chính (Add to Home Screen)</strong> để nhận đơn & trả lời Inbox như ứng dụng riêng.
                </p>
              </div>
              <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/20 p-4 text-xs leading-relaxed text-slate-300 space-y-1.5">
                <div className="flex items-center gap-1.5 font-extrabold text-indigo-300">
                  <Mail className="h-4 w-4" /> Bật gửi Email Broadcast/Drip thật từ @takiuni.com (Tùy chọn):
                </div>
                <p>1. Tạo API Key miễn phí tại <strong>resend.com</strong> (3.000 email/tháng miễn phí) và xác thực domain <code>takiuni.com</code>.</p>
                <p>2. Chạy 1 lệnh: <code>wrangler pages secret put RESEND_API_KEY --project-name landing-studio</code>.</p>
              </div>
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-bold text-slate-300"
                >
                  ← Quay lại
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleLaunch}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 px-5 py-2.5 text-xs font-black text-white shadow-lg hover:brightness-110 disabled:opacity-50"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
                  Khởi Tạo Landing Page Đầu Tiên Ngay!
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
              <h3 className="mt-3 text-lg font-black text-white">Đã Sẵn Sàng! Đang Mở Trình Thiết Kế...</h3>
              <p className="mt-1 text-xs text-slate-400">
                Toàn bộ 33 Phase (104 Template, 38 Block, CRM, Email, LMS, Proposals, Community) đã mở khóa miễn phí 100%.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
