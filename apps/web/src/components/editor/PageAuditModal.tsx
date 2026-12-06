import React, { useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  STARTER_SECTIONS,
  useEditorStore,
  type BlockNode,
  type PageDocument,
} from '@landing-studio/core';

export interface AuditCheck {
  id: string;
  pillar: 'SEO' | 'Chuyển đổi (CRO)' | 'Mobile & UX' | 'Tracking & Tự động';
  title: string;
  passed: boolean;
  points: number;
  advice: string;
  actionLabel?: string;
  actionType?: 'open-marketing' | 'add-form' | 'add-reviews' | 'add-faq' | 'add-scarcity' | 'select-node';
  targetNodeId?: string;
}

function walkNodes(nodes: BlockNode[], visit: (n: BlockNode) => void) {
  for (const n of nodes) {
    visit(n);
    if (n.children) walkNodes(n.children, visit);
  }
}

export function evaluatePageAudit(doc: PageDocument): { score: number; checks: AuditCheck[] } {
  let h1Count = 0;
  let missingAltNodeId: string | undefined;
  let hasCta = false;
  let hasForm = false;
  let hasSocialProof = false;
  let hasUrgency = false;
  let hasFaq = false;

  walkNodes(doc.root, (n) => {
    if (n.type === 'heading' && n.props?.level === 'h1') h1Count += 1;
    if (n.type === 'image' && (!n.props?.alt || String(n.props.alt).trim().length < 2)) {
      if (!missingAltNodeId) missingAltNodeId = n.id;
    }
    if (n.type === 'button') hasCta = true;
    if (n.type === 'form') hasForm = true;
    if (['testimonial', 'shopee-reviews', 'stats', 'video-reels', 'logo-cloud'].includes(n.type)) {
      hasSocialProof = true;
    }
    if (['countdown', 'progress-bar', 'lucky-spin', 'sticker'].includes(n.type)) {
      hasUrgency = true;
    }
    if (n.type === 'accordion') hasFaq = true;
  });

  const titleLen = (doc.meta?.title || '').trim().length;
  const descLen = (doc.meta?.description || '').trim().length;
  const tracking = doc.settings?.tracking;
  const hasPixel = Boolean(
    tracking?.ga4Id || tracking?.metaPixelId || tracking?.tiktokPixelId || tracking?.gtmId
  );
  const hasWebhook = Boolean(
    doc.settings?.webhooks?.enabled &&
      (doc.settings.webhooks.webhookUrl || doc.settings.webhooks.telegramBotToken)
  );
  const hasWidget = Boolean(
    doc.settings?.widgets?.stickyBar?.enabled ||
      doc.settings?.widgets?.floatingCta?.enabled ||
      doc.settings?.widgets?.popup?.enabled ||
      (doc.settings?.popups && doc.settings.popups.length > 0)
  );

  const checks: AuditCheck[] = [
    {
      id: 'seo-title',
      pillar: 'SEO',
      title: 'Thẻ tiêu đề SEO (Title 10–70 ký tự)',
      passed: titleLen >= 10 && titleLen <= 75,
      points: 8,
      advice: `Hiện tại ${titleLen} ký tự. Nên viết rõ lợi ích chính & từ khóa ngành.`,
      actionLabel: 'Sửa SEO',
      actionType: 'open-marketing',
    },
    {
      id: 'seo-desc',
      pillar: 'SEO',
      title: 'Mô tả SEO (Meta Description ≥ 25 ký tự)',
      passed: descLen >= 25,
      points: 7,
      advice: `Hiện tại ${descLen} ký tự. Giúp tăng CTR khi chia sẻ Facebook / Google.`,
      actionLabel: 'Sửa SEO',
      actionType: 'open-marketing',
    },
    {
      id: 'seo-h1',
      pillar: 'SEO',
      title: 'Có đúng 1 thẻ tiêu đề chính H1',
      passed: h1Count === 1,
      points: 5,
      advice: h1Count === 0 ? 'Chưa có thẻ H1 nào trên trang.' : `Đang có ${h1Count} thẻ H1 (chuẩn Google là 1 H1).`,
    },
    {
      id: 'seo-alt',
      pillar: 'SEO',
      title: 'Tất cả hình ảnh đều có mô tả Alt',
      passed: !missingAltNodeId,
      points: 5,
      advice: missingAltNodeId ? 'Có hình ảnh chưa điền thẻ Alt.' : '100% ảnh đã có Alt chuẩn SEO.',
      actionLabel: missingAltNodeId ? 'Tới ảnh này' : undefined,
      actionType: missingAltNodeId ? 'select-node' : undefined,
      targetNodeId: missingAltNodeId,
    },
    {
      id: 'cro-cta',
      pillar: 'Chuyển đổi (CRO)',
      title: 'Có nút kêu gọi hành động (CTA Button)',
      passed: hasCta,
      points: 8,
      advice: 'Nút CTA nổi bật giúp dẫn hướng khách hàng điền Form ngay lập tức.',
    },
    {
      id: 'cro-form',
      pillar: 'Chuyển đổi (CRO)',
      title: 'Có Form thu thập thông tin khách hàng (Lead)',
      passed: hasForm,
      points: 12,
      advice: 'Landing Page chuyển đổi cần ít nhất 1 Form chốt đơn / đăng ký tư vấn.',
      actionLabel: 'Thêm Form ngay',
      actionType: 'add-form',
    },
    {
      id: 'cro-social',
      pillar: 'Chuyển đổi (CRO)',
      title: 'Có bằng chứng xã hội (Đánh giá / KPI / Reviews)',
      passed: hasSocialProof,
      points: 10,
      advice: 'Thêm đánh giá Shopee 4.9★ hoặc Feedback giúp tăng niềm tin +45%.',
      actionLabel: 'Thêm Shopee Reviews',
      actionType: 'add-reviews',
    },
    {
      id: 'cro-urgency',
      pillar: 'Chuyển đổi (CRO)',
      title: 'Có yếu tố thúc đẩy chốt nhanh (Countdown / Khan hiếm / Lucky Spin)',
      passed: hasUrgency,
      points: 8,
      advice: 'Tạo cảm giác ưu đãi giới hạn để khách hàng hành động ngay hôm nay.',
      actionLabel: 'Thêm Thanh khan hiếm',
      actionType: 'add-scarcity',
    },
    {
      id: 'cro-faq',
      pillar: 'Chuyển đổi (CRO)',
      title: 'Có mục Hỏi đáp (FAQ) xử lý từ chối',
      passed: hasFaq,
      points: 7,
      advice: 'Giải đáp trước các thắc mắc về giá, bảo hành, giao hàng giúp tăng tỷ lệ chốt.',
      actionLabel: 'Thêm FAQ',
      actionType: 'add-faq',
    },
    {
      id: 'ux-sections',
      pillar: 'Mobile & UX',
      title: 'Cấu trúc bài bản (từ 4 Section trở lên)',
      passed: doc.root.length >= 4,
      points: 10,
      advice: `Trang hiện có ${doc.root.length} Section.`,
    },
    {
      id: 'trk-pixel',
      pillar: 'Tracking & Tự động',
      title: 'Đã gắn Tracking Pixel (GA4 / Meta / TikTok / GTM)',
      passed: hasPixel,
      points: 8,
      advice: 'Gắn Pixel để bám đuổi (Retargeting) và tối ưu chi phí quảng cáo.',
      actionLabel: 'Gắn Pixel',
      actionType: 'open-marketing',
    },
    {
      id: 'trk-webhook',
      pillar: 'Tracking & Tự động',
      title: 'Kết nối Webhook (Google Sheets / Telegram / Zalo)',
      passed: hasWebhook,
      points: 6,
      advice: 'Nhận thông báo đơn hàng tức thì về điện thoại Sales trong 1 giây.',
      actionLabel: 'Cài Webhook',
      actionType: 'open-marketing',
    },
    {
      id: 'trk-widget',
      pillar: 'Tracking & Tự động',
      title: 'Kích hoạt Widget chuyển đổi (Sticky Bar / Floating CTA / Popup)',
      passed: hasWidget,
      points: 6,
      advice: 'Nút Gọi/Zalo nổi hoặc Popup giúp giữ chân khách trước khi rời trang.',
      actionLabel: 'Bật Widget',
      actionType: 'open-marketing',
    },
  ];

  const score = checks.reduce((sum, c) => sum + (c.passed ? c.points : 0), 0);
  return { score, checks };
}

interface PageAuditModalProps {
  open: boolean;
  onClose: () => void;
  onOpenMarketing: () => void;
  onNotify: (msg: string) => void;
}

export const PageAuditModal: React.FC<PageAuditModalProps> = ({
  open,
  onClose,
  onOpenMarketing,
  onNotify,
}) => {
  const doc = useEditorStore((s) => s.doc);
  const addBlockNode = useEditorStore((s) => s.addBlockNode);
  const setSelectedId = useEditorStore((s) => s.setSelectedId);

  const { score, checks } = useMemo(() => evaluatePageAudit(doc), [doc]);

  if (!open) return null;

  const passedCount = checks.filter((c) => c.passed).length;
  const scoreColor =
    score >= 85 ? 'text-emerald-400' : score >= 60 ? 'text-amber-300' : 'text-rose-400';

  const handleAction = (check: AuditCheck) => {
    if (check.actionType === 'open-marketing') {
      onClose();
      onOpenMarketing();
    } else if (check.actionType === 'select-node' && check.targetNodeId) {
      setSelectedId(check.targetNodeId);
      onClose();
    } else if (check.actionType === 'add-form') {
      const preset = STARTER_SECTIONS.find((s) => s.id === 'conversion-form');
      if (preset) addBlockNode(preset.build(), null);
      onNotify('Đã thêm khối Countdown + Form chốt đơn vào trang!');
    } else if (check.actionType === 'add-reviews') {
      const preset = STARTER_SECTIONS.find((s) => s.id === 'shopee-reviews-sec');
      if (preset) addBlockNode(preset.build(), null);
      onNotify('Đã thêm khối Đánh giá Shopee 4.9★ vào trang!');
    } else if (check.actionType === 'add-scarcity') {
      const preset = STARTER_SECTIONS.find((s) => s.id === 'scarcity-sec');
      if (preset) addBlockNode(preset.build(), null);
      onNotify('Đã thêm Thanh khan hiếm số lượng vào trang!');
    } else if (check.actionType === 'add-faq') {
      const preset = STARTER_SECTIONS.find((s) => s.id === 'faq-accordion');
      if (preset) addBlockNode(preset.build(), null);
      onNotify('Đã thêm khối Hỏi đáp FAQ vào trang!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                Chấm Điểm SEO & Tối Ưu Chuyển Đổi (CRO Audit)
              </h2>
              <p className="text-xs text-slate-400">
                Đạt {passedCount}/{checks.length} tiêu chí chuẩn Landing Page ra đơn cao
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Score Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-950/70 px-5 py-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900">
              <span className={`text-2xl font-black ${scoreColor}`}>{score}</span>
              <span className="text-[9px] font-bold text-slate-500">/100</span>
            </div>
            <div>
              <div className="text-sm font-extrabold text-white">
                {score >= 85
                  ? 'Xuất sắc! Trang đã sẵn sàng chạy Ads mạnh'
                  : score >= 65
                  ? 'Khá tốt — Bổ sung thêm vài yếu tố để tăng CR'
                  : 'Cần tối ưu thêm trước khi chạy quảng cáo'}
              </div>
              <div className="mt-1.5 h-2 w-60 overflow-hidden rounded-full bg-slate-800">
                <div
                  style={{ width: `${score}%` }}
                  className={`h-full rounded-full transition-all ${
                    score >= 85 ? 'bg-emerald-500' : score >= 65 ? 'bg-amber-400' : 'bg-rose-500'
                  }`}
                />
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-3 py-1 text-[11px] font-bold text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" /> Kiểm tra trực tiếp
          </span>
        </div>

        {/* Checklist */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-5">
          {checks.map((c) => (
            <div
              key={c.id}
              className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 ${
                c.passed
                  ? 'border-emerald-500/20 bg-emerald-500/5'
                  : 'border-amber-500/30 bg-amber-500/5'
              }`}
            >
              <div className="flex items-start gap-3">
                {c.passed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-white">{c.title}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold text-slate-400">
                      {c.pillar} • +{c.points}đ
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">{c.advice}</p>
                </div>
              </div>

              {!c.passed && c.actionLabel && (
                <button
                  type="button"
                  onClick={() => handleAction(c)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500"
                >
                  {c.actionType === 'open-marketing' ? (
                    <Settings className="h-3 w-3" />
                  ) : (
                    <Plus className="h-3 w-3" />
                  )}
                  {c.actionLabel}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
