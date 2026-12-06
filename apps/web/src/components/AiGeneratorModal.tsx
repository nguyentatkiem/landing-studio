import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Sparkles, Wand2, X } from 'lucide-react';
import { buildPageFromAiCopy, useWorkspaceStore } from '@landing-studio/core';
import { saasApi } from '../lib/api';

const EXAMPLE_PROMPTS = [
  'Phần mềm CRM tự động chăm sóc khách hàng qua Zalo & AI cho chủ shop bán hàng online',
  'Khóa học thực chiến xây kênh TikTok & bán hàng tự động cho người mới bắt đầu',
  'Phòng khám nha khoa thẩm mỹ công nghệ cao, dán sứ Veneer không mài răng tại TP.HCM',
];

interface AiGeneratorModalProps {
  open: boolean;
  onClose: () => void;
}

export const AiGeneratorModal: React.FC<AiGeneratorModalProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState('');
  const [industry, setIndustry] = useState('saas');
  const [tone, setTone] = useState('chuyên nghiệp, thuyết phục cao');
  const [language, setLanguage] = useState<'vi' | 'en'>('vi');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const token = useWorkspaceStore((s) => s.token);
  const saveProject = useWorkspaceStore((s) => s.saveProject);

  if (!open) return null;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const { copy } = await saasApi.aiGeneratePage({
        prompt: prompt.trim(),
        industry,
        tone,
        language,
      });
      const generatedDoc = buildPageFromAiCopy(copy);
      saveProject(generatedDoc);
      if (token) {
        try {
          const res = await saasApi.upsertPage(generatedDoc);
          saveProject(res.page);
        } catch {
          // local saved
        }
      }
      onClose();
      setPrompt('');
      navigate(`/editor/${generatedDoc.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi AI tạo trang, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-indigo-500/40 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-indigo-950 to-slate-900 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30">
              <Wand2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                AI Landing Page Generator (Cloudflare Workers AI)
              </h2>
              <p className="text-xs text-indigo-200/80">
                Nhập mô tả sản phẩm — AI tự viết toàn bộ 10 khối nội dung chốt đơn & dựng giao diện hoàn chỉnh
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

        <form onSubmit={handleGenerate} className="space-y-4 p-5 text-xs">
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block font-semibold text-slate-200">
              Bạn muốn bán sản phẩm / dịch vụ gì? (Càng chi tiết AI viết càng hay)
            </label>
            <textarea
              rows={4}
              required
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ví dụ: Nền tảng phần mềm kế toán tự động bằng AI cho doanh nghiệp vừa và nhỏ, giảm 70% chi phí nhân sự, dùng thử miễn phí 14 ngày..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-slate-400">Gợi ý nhanh (Click để điền):</span>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_PROMPTS.map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPrompt(ex)}
                  className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-left text-[11px] text-slate-300 transition hover:border-indigo-500 hover:text-white"
                >
                  ✨ {ex.slice(0, 56)}...
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-semibold text-slate-300">Ngành nghề</label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              >
                <option value="saas">SaaS / Công nghệ</option>
                <option value="ecommerce">Bán hàng / E-Commerce</option>
                <option value="course">Khóa học / Giáo dục</option>
                <option value="real-estate">Bất Động Sản</option>
                <option value="agency">Dịch vụ / Agency / Spa</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-300">Giọng văn</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              >
                <option value="chuyên nghiệp, thuyết phục cao">Chuyên nghiệp & Tin cậy</option>
                <option value="chốt đơn mạnh mẽ, tạo cảm giác khẩn cấp FOMO">Chốt đơn mạnh / FOMO</option>
                <option value="sang trọng, tinh tế, đẳng cấp">Sang trọng & Đẳng cấp</option>
                <option value="thân thiện, gần gũi, dễ hiểu">Thân thiện & Gần gũi</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-300">Ngôn ngữ</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'vi' | 'en')}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              >
                <option value="vi">Tiếng Việt</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2.5 font-semibold text-slate-300 hover:bg-slate-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:opacity-95 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> AI đang thiết kế trang...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Tạo Landing Page bằng AI
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
