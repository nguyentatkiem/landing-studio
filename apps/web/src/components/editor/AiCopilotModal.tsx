import React, { useMemo, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Languages,
  Loader2,
  Palette,
  Plus,
  Send,
  ShieldAlert,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  applyTextSlots,
  auditPageForCopilot,
  buildCopilotSection,
  COPILOT_STYLE_PRESETS,
  extractEditableTextSlots,
  restylePageDocument,
  useEditorStore,
  type CopilotSectionKind,
} from '@landing-studio/core';
import { saasApi } from '../../lib/api';

interface AiCopilotModalProps {
  open: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const SECTION_QUICK_ADDS: Array<{ kind: CopilotSectionKind; label: string; desc: string }> = [
  { kind: 'booking-calendar', label: '📅 Lịch Đặt Hẹn (Calendly)', desc: 'Chọn dịch vụ, ngày giờ & thêm Google Calendar' },
  { kind: 'comparison-table', label: '⚖️ Bảng So Sánh ✓/✕', desc: 'Tăng niềm tin so với đối thủ/giải pháp cũ' },
  { kind: 'pricing-toggle', label: '💎 Bảng Giá Tháng / Năm', desc: 'Toggle giảm giá 30% & 3 gói nổi bật' },
  { kind: 'lucky-spin', label: '🎰 Vòng Quay May Mắn', desc: 'Gamification thu SĐT nhận mã ưu đãi' },
  { kind: 'quiz-funnel', label: '🎯 Khảo Sát Quiz Funnel', desc: 'Sàng lọc nhu cầu & báo giá cá nhân hóa' },
  { kind: 'vn-checkout', label: '🛒 Form Chốt Đơn VN + VietQR', desc: 'Chọn Tỉnh/Huyện/Xã + tính phí ship + VietQR' },
  { kind: 'marquee-ticker', label: '⚡ Thanh Chữ Chạy Marquee', desc: 'Chạy ưu đãi liên tục thu hút chú ý' },
  { kind: 'faq', label: '❓ Khối Hỏi Đáp (FAQ)', desc: 'Xử lý từ chối giúp tăng tỷ lệ chốt đơn' },
];

export const AiCopilotModal: React.FC<AiCopilotModalProps> = ({ open, onClose, onToast }) => {
  const doc = useEditorStore((s) => s.doc);
  const applyDocumentTransform = useEditorStore((s) => s.applyDocumentTransform);

  const [tab, setTab] = useState<'chat' | 'style' | 'sections' | 'translate' | 'cro'>('chat');
  const [command, setCommand] = useState('');
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<Array<{ role: 'user' | 'ai'; text: string }>>([
    {
      role: 'ai',
      text: 'Xin chào! Tôi là AI Copilot trực tiếp trong Editor. Bạn có thể ra lệnh đổi phong cách toàn trang, chèn thêm Section mới, viết lại nội dung chốt đơn hoặc dịch toàn trang giữ nguyên bố cục (hỗ trợ hoàn tác Cmd+Z bất kỳ lúc nào).',
    },
  ]);

  const cro = useMemo(() => auditPageForCopilot(doc), [doc]);

  if (!open) return null;

  const brandName =
    (doc.root.find((n) => n.type === 'navbar')?.props?.brand as string) || doc.name || 'Brand';

  const applyPresetById = (presetId: string) => {
    const preset = COPILOT_STYLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    applyDocumentTransform((draft) => {
      restylePageDocument(draft, preset);
    });
    const msg = `✨ Đã chuyển toàn bộ trang sang phong cách "${preset.label}"! (Nhấn Cmd+Z để hoàn tác nếu muốn)`;
    setHistory((h) => [...h, { role: 'ai', text: msg }]);
    onToast(msg);
  };

  const insertSection = async (kind: CopilotSectionKind) => {
    setBusy(true);
    try {
      const res = await saasApi
        .runAiCopilot({
          action: 'generate-section',
          sectionKind: kind,
          brand: brandName,
          pageName: doc.name,
        })
        .catch(() => ({ ok: true, heading: undefined, customProps: undefined, message: `Đã chèn Section ${kind}!` }));

      applyDocumentTransform((draft) => {
        const sec = buildCopilotSection(kind, {
          brand: brandName,
          primaryColor: draft.theme.primaryColor,
          pageBg: draft.theme.backgroundColor,
          textColor: draft.theme.textColor,
          heading: res.heading,
          customProps: res.customProps,
        });
        if (kind === 'marquee-ticker') {
          draft.root.unshift(sec);
        } else {
          // Insert right before footer if footer exists
          const footerIdx = draft.root.findIndex((n) => n.props?.tag === 'footer');
          if (footerIdx >= 0) {
            draft.root.splice(footerIdx, 0, sec);
          } else {
            draft.root.push(sec);
          }
        }
      });

      const msg = res.message || `Đã chèn khối ${kind} mới vào trang!`;
      setHistory((h) => [...h, { role: 'ai', text: msg }]);
      onToast(msg);
    } finally {
      setBusy(false);
    }
  };

  const runTranslateOrTone = async (mode: 'translate' | 'rewrite-tone', value: string) => {
    setBusy(true);
    try {
      const slots = extractEditableTextSlots(doc, 30);
      if (slots.length === 0) {
        onToast('Trang chưa có văn bản để xử lý.');
        return;
      }
      const res = await saasApi.runAiCopilot({
        action: mode,
        brand: brandName,
        pageName: doc.name,
        targetLang: mode === 'translate' ? (value as 'en' | 'vi' | 'ja' | 'ko') : undefined,
        tone: mode === 'rewrite-tone' ? (value as 'fomo' | 'luxury' | 'b2b') : undefined,
        slots,
      });
      if (res.updates && res.updates.length > 0) {
        applyDocumentTransform((draft) => {
          applyTextSlots(draft, res.updates || []);
        });
      }
      const msg = res.message || 'Đã cập nhật nội dung toàn trang!';
      setHistory((h) => [...h, { role: 'ai', text: msg }]);
      onToast(msg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Lỗi kết nối AI Copilot';
      setHistory((h) => [...h, { role: 'ai', text: `⚠️ ${msg}` }]);
      onToast(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleSendCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = command.trim();
    if (!text || busy) return;
    setCommand('');
    setHistory((h) => [...h, { role: 'user', text }]);
    setBusy(true);
    try {
      const res = await saasApi.runAiCopilot({
        action: 'command',
        command: text,
        brand: brandName,
        pageName: doc.name,
      });

      if (res.intent === 'restyle' && res.presetId) {
        applyPresetById(res.presetId);
      } else if (res.intent === 'add-section' && res.sectionKind) {
        await insertSection(res.sectionKind as CopilotSectionKind);
      } else if (res.intent === 'translate') {
        await runTranslateOrTone('translate', res.targetLang || 'en');
      } else {
        setHistory((h) => [...h, { role: 'ai', text: res.message || 'Đã thực hiện yêu cầu!' }]);
      }
    } catch (err) {
      setHistory((h) => [
        ...h,
        { role: 'ai', text: `⚠️ ${err instanceof Error ? err.message : 'Không thể xử lý câu lệnh'}` },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-slate-800 bg-slate-950 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-indigo-950/70 to-fuchsia-950/40 px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-lg">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-black text-white">AI Copilot Editor</h2>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-black text-emerald-300 uppercase">
                FREE 100%
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Đổi giao diện • Chèn Section • Dịch toàn trang</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="grid grid-cols-5 border-b border-slate-800 bg-slate-900/70 p-1 text-[10px] font-bold">
        {[
          { id: 'chat', label: 'Lệnh AI', icon: Sparkles },
          { id: 'style', label: 'Đổi Style', icon: Palette },
          { id: 'sections', label: '+ Section', icon: Plus },
          { id: 'translate', label: 'Dịch/Viết', icon: Languages },
          { id: 'cro', label: `CRO ${cro.score}`, icon: ShieldAlert },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`flex flex-col items-center gap-1 rounded-lg py-1.5 transition ${
                tab === t.id ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {tab === 'chat' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                'Đổi sang phong cách Luxury Kem Vàng',
                'Đổi sang Dark Cyber Neon tím',
                'Thêm lịch đặt hẹn tư vấn',
                'Thêm bảng so sánh 5 tiêu chí',
                'Dịch toàn trang sang tiếng Anh',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setCommand(prompt)}
                  className="rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-[10px] font-semibold text-indigo-300 transition hover:border-indigo-500 hover:bg-indigo-500/10"
                >
                  “{prompt}”
                </button>
              ))}
            </div>

            <div className="space-y-2.5 pt-1">
              {history.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'ml-8 bg-indigo-600 text-white'
                      : 'mr-4 border border-slate-800 bg-slate-900 text-slate-200'
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {busy && (
                <div className="flex items-center gap-2 text-xs text-indigo-300">
                  <Loader2 className="h-4 w-4 animate-spin" /> AI Copilot đang xử lý trên trang của bạn...
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'style' && (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-400">
              1-Click thay đổi toàn bộ bảng màu bề mặt, kiểu chữ & phong cách thiết kế cho trang hiện tại (giữ nguyên 100% nội dung & ảnh):
            </p>
            {COPILOT_STYLE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPresetById(p.id)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 text-left transition hover:border-indigo-500 hover:bg-slate-900"
              >
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-white">{p.label}</div>
                  <p className="mt-0.5 text-[11px] text-slate-400">{p.desc}</p>
                  <span className="mt-1 inline-block font-mono text-[10px] text-indigo-300">
                    Font: {p.fontFamily} • {p.isDark ? 'Dark Theme' : 'Light Theme'}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1 rounded-full bg-slate-950 p-1.5 ring-1 ring-slate-800">
                  <span style={{ backgroundColor: p.pageBg }} className="h-4 w-4 rounded-full ring-1 ring-white/30" />
                  <span style={{ backgroundColor: p.primaryColor }} className="h-4 w-4 rounded-full ring-1 ring-white/30" />
                  <span style={{ backgroundColor: p.secondaryColor }} className="h-4 w-4 rounded-full ring-1 ring-white/30" />
                </div>
              </button>
            ))}
          </div>
        )}

        {tab === 'sections' && (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-400">
              AI tự động sinh nội dung khớp với thương hiệu <strong>{brandName}</strong> & chèn thẳng vào trang:
            </p>
            {SECTION_QUICK_ADDS.map((item) => (
              <button
                key={item.kind}
                type="button"
                disabled={busy}
                onClick={() => insertSection(item.kind)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3 text-left transition hover:border-indigo-500 disabled:opacity-50"
              >
                <div>
                  <div className="text-xs font-extrabold text-white">{item.label}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{item.desc}</div>
                </div>
                <Plus className="h-4 w-4 shrink-0 text-indigo-400" />
              </button>
            ))}
          </div>
        )}

        {tab === 'translate' && (
          <div className="space-y-5">
            <div>
              <div className="mb-2 text-xs font-extrabold text-white">Dịch toàn bộ trang giữ nguyên bố cục</div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { code: 'en', label: '🇬🇧 Dịch sang Tiếng Anh' },
                  { code: 'vi', label: '🇻🇳 Dịch sang Tiếng Việt' },
                  { code: 'ja', label: '🇯🇵 Dịch sang Tiếng Nhật' },
                  { code: 'ko', label: '🇰🇷 Dịch sang Tiếng Hàn' },
                ].map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    disabled={busy}
                    onClick={() => runTranslateOrTone('translate', lang.code)}
                    className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 text-xs font-bold text-slate-200 transition hover:border-indigo-500 hover:bg-indigo-600 hover:text-white disabled:opacity-50"
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 text-xs font-extrabold text-white">Viết lại văn phong chốt đơn toàn trang</div>
              <div className="space-y-2">
                {[
                  { id: 'fomo', label: '🔥 Chốt đơn mạnh & FOMO', desc: 'Tăng cảm giác cấp bách, nhấn mạnh lợi ích & ưu đãi' },
                  { id: 'luxury', label: '👑 Sang trọng & Đẳng cấp Luxury', desc: 'Ngôn từ tinh tế, uy tín dành cho sản phẩm giá trị cao' },
                  { id: 'b2b', label: '📐 Chuyên nghiệp B2B & ROI', desc: 'Súc tích, nhấn mạnh con số & hiệu quả doanh nghiệp' },
                ].map((tone) => (
                  <button
                    key={tone.id}
                    type="button"
                    disabled={busy}
                    onClick={() => runTranslateOrTone('rewrite-tone', tone.id)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900 p-3 text-left transition hover:border-fuchsia-500 disabled:opacity-50"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-white">{tone.label}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">{tone.desc}</div>
                    </div>
                    <Wand2 className="h-4 w-4 shrink-0 text-fuchsia-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'cro' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 text-center">
              <div className="text-xs font-bold text-slate-400">Điểm tối ưu chuyển đổi AI CRO</div>
              <div
                className={`mt-1 text-4xl font-black ${
                  cro.score >= 85 ? 'text-emerald-400' : cro.score >= 65 ? 'text-amber-400' : 'text-rose-400'
                }`}
              >
                {cro.score}/100
              </div>
            </div>

            {cro.issues.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                Tuyệt vời! Trang đã hội tụ đầy đủ các đòn bẩy chuyển đổi cao.
              </div>
            ) : (
              <div className="space-y-2.5">
                {cro.issues.map((issue) => (
                  <div
                    key={issue.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5 text-xs"
                  >
                    <div className="font-bold text-white">{issue.title}</div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => insertSection(issue.fixSection)}
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
                    >
                      <Wand2 className="h-3.5 w-3.5" /> {issue.fixLabel}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Chat Input */}
      <form onSubmit={handleSendCommand} className="border-t border-slate-800 bg-slate-900/80 p-3">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            placeholder="Ra lệnh AI: Đổi sang Luxury, Thêm lịch đặt hẹn, Dịch tiếng Anh..."
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={busy || !command.trim()}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white shadow hover:opacity-95 disabled:opacity-40"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </div>
      </form>
    </div>
  );
};
