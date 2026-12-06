import React, { useMemo, useState } from 'react';
import { Check, Code2, Copy, Download, FileCode, FileJson, X } from 'lucide-react';
import type { PageDocument } from '@landing-studio/core';
import {
  downloadTextFile,
  exportPageToHtml,
  exportPageToJson,
  exportPageToNextJsAppRouter,
  exportPageToReactTsx,
} from '@landing-studio/exporter';

interface ExportCodeModalProps {
  open: boolean;
  doc: PageDocument;
  onClose: () => void;
}

type FormatTab = 'html' | 'react' | 'nextjs' | 'json';

export const ExportCodeModal: React.FC<ExportCodeModalProps> = ({ open, doc, onClose }) => {
  const [format, setFormat] = useState<FormatTab>('react');
  const [copied, setCopied] = useState(false);

  const code = useMemo(() => {
    if (!open) return '';
    if (format === 'html') return exportPageToHtml(doc);
    if (format === 'react') return exportPageToReactTsx(doc, false);
    if (format === 'nextjs') return exportPageToNextJsAppRouter(doc);
    return exportPageToJson(doc);
  }, [open, format, doc]);

  if (!open) return null;

  const meta: Record<FormatTab, { filename: string; mime: string; label: string; desc: string }> = {
    html: {
      filename: `${doc.slug || 'landing-page'}.html`,
      mime: 'text/html;charset=utf-8',
      label: 'HTML / CSS / JS',
      desc: 'File độc lập 100%, up lên bất kỳ hosting/Cloudflare/Netlify nào là chạy ngay (gồm Pixel & Widgets).',
    },
    react: {
      filename: 'LandingPage.tsx',
      mime: 'text/plain;charset=utf-8',
      label: 'React + Tailwind (.tsx)',
      desc: 'Component TypeScript + Tailwind CSS sạch, kèm sẵn Countdown, FAQ Accordion & LeadForm state.',
    },
    nextjs: {
      filename: 'page.tsx',
      mime: 'text/plain;charset=utf-8',
      label: 'Next.js App Router',
      desc: 'Chuẩn Next.js 14/15 App Router gồm Server SEO Metadata + Client Interactive Component.',
    },
    json: {
      filename: `${doc.slug || 'landing-page'}.json`,
      mime: 'application/json;charset=utf-8',
      label: 'JSON Schema',
      desc: 'Sao lưu toàn bộ cấu trúc cây trang để chia sẻ hoặc Import lại vào LandingStudio.',
    },
  };

  const current = meta[format];

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Code2 className="h-5 w-5 text-indigo-400" />
            <div>
              <h2 className="text-base font-extrabold text-white">Xuất Mã Nguồn Đa Định Dạng (Phase 4)</h2>
              <p className="text-xs text-slate-400">{current.desc}</p>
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

        {/* Format Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/60 px-5 py-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(['html', 'react', 'nextjs', 'json'] as FormatTab[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  format === f
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {f === 'json' ? <FileJson className="h-3.5 w-3.5" /> : <FileCode className="h-3.5 w-3.5" />}
                {meta[f].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Đã copy!' : 'Copy Code'}
            </button>
            <button
              type="button"
              onClick={() => downloadTextFile(current.filename, code, current.mime)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
            >
              <Download className="h-3.5 w-3.5" /> Tải {current.filename}
            </button>
          </div>
        </div>

        {/* Code Preview */}
        <div className="flex-1 overflow-auto bg-[#0b1120] p-4">
          <pre className="font-mono text-[11px] leading-relaxed text-slate-300">
            <code>{code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
