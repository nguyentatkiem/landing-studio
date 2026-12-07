import React, { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Code2,
  Command,
  Eye,
  FlaskConical,
  Globe,
  Megaphone,
  Monitor,
  Palette,
  Pencil,
  QrCode,
  Redo2,
  Save,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
  Undo2,
  Upload,
} from 'lucide-react';
import { useEditorStore, type ViewportMode } from '@landing-studio/core';
import { evaluatePageAudit } from './PageAuditModal';
import { ThemeToggleButton } from '../../lib/uiTheme';

interface TopToolbarProps {
  lastAutoSavedAt: string | null;
  onOpenCommandPalette: () => void;
  onOpenCopilot: () => void;
  onOpenAudit: () => void;
  onOpenBrandKit: () => void;
  onOpenShare: () => void;
  onOpenMarketing: () => void;
  onOpenAbTest: () => void;
  onOpenExportCode: () => void;
  onSave: () => void;
  onPublish: () => void;
  onImportJson: (content: string) => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  lastAutoSavedAt,
  onOpenCommandPalette,
  onOpenCopilot,
  onOpenAudit,
  onOpenBrandKit,
  onOpenShare,
  onOpenMarketing,
  onOpenAbTest,
  onOpenExportCode,
  onSave,
  onPublish,
  onImportJson,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const doc = useEditorStore((s) => s.doc);
  const viewport = useEditorStore((s) => s.viewport);
  const isPreview = useEditorStore((s) => s.isPreview);
  const isDirty = useEditorStore((s) => s.isDirty);
  const canUndo = useEditorStore((s) => s.past.length > 0);
  const canRedo = useEditorStore((s) => s.future.length > 0);

  const setPageName = useEditorStore((s) => s.setPageName);
  const setViewport = useEditorStore((s) => s.setViewport);
  const setPreview = useEditorStore((s) => s.setPreview);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  const auditScore = useMemo(() => evaluatePageAudit(doc).score, [doc]);

  const viewports: Array<{ mode: ViewportMode; icon: React.ComponentType<{ className?: string }>; label: string }> = [
    { mode: 'desktop', icon: Monitor, label: 'Desktop' },
    { mode: 'tablet', icon: Tablet, label: 'Tablet (768px)' },
    { mode: 'mobile', icon: Smartphone, label: 'Mobile (390px)' },
  ];

  const auditBadgeClass =
    auditScore >= 85
      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950'
      : auditScore >= 60
      ? 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500 hover:text-slate-950'
      : 'border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500 hover:text-white';

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-950 px-3">
      {/* Left: Back + Editable Title + Auto-save */}
      <div className="flex min-w-0 items-center gap-2">
        <Link
          to="/dashboard"
          title="Quay lại Dashboard"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-slate-700 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={doc.name}
            onChange={(e) => setPageName(e.target.value)}
            className="w-36 rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-bold text-white outline-none hover:border-slate-800 focus:border-indigo-500 focus:bg-slate-900 sm:w-48"
          />
          <span
            className={`hidden rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline-flex ${
              doc.status === 'published'
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {doc.status === 'published' ? 'Live' : 'Nháp'}
          </span>
          {isDirty ? (
            <span className="h-2 w-2 rounded-full bg-amber-400" title="Có thay đổi chưa lưu lên Cloud" />
          ) : (
            lastAutoSavedAt && (
              <span className="hidden text-[10px] text-slate-500 2xl:inline">
                Tự lưu {lastAutoSavedAt}
              </span>
            )
          )}
        </div>
      </div>

      {/* Center: Command Palette + Viewport Switcher + Undo/Redo */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          title="Mở Bảng Lệnh Nhanh (Cmd/Ctrl + K)"
          className="hidden items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-400 transition hover:border-indigo-500/60 hover:text-white lg:inline-flex"
        >
          <Command className="h-3.5 w-3.5 text-indigo-400" />
          <span>Tìm lệnh...</span>
          <kbd className="rounded bg-slate-800 px-1 py-0.5 font-mono text-[9px] text-slate-300">⌘K</kbd>
        </button>

        <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900 p-0.5">
          {viewports.map(({ mode, icon: Icon, label }) => (
            <button
              key={mode}
              type="button"
              title={label}
              onClick={() => setViewport(mode)}
              className={`rounded-md p-1.5 transition ${
                viewport === mode
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>

        <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900 p-0.5">
          <button
            type="button"
            title="Hoàn tác (Cmd+Z)"
            disabled={!canUndo}
            onClick={undo}
            className="rounded-md p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:opacity-30"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Làm lại (Cmd+Shift+Z)"
            disabled={!canRedo}
            onClick={redo}
            className="rounded-md p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:opacity-30"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Right: Audit, Brand Kit, Marketing, A/B, Preview, Export, QR, Save, Publish */}
      <div className="flex items-center gap-1.5">
        <ThemeToggleButton compact />

        <button
          type="button"
          onClick={onOpenCopilot}
          title="AI Copilot trực tiếp trong Editor (Đổi Style, Chèn Section, Dịch & CRO)"
          className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-purple-600 px-2.5 py-1.5 text-xs font-extrabold text-white shadow-md shadow-fuchsia-500/25 transition hover:brightness-110"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden md:inline">AI Copilot</span>
        </button>

        <button
          type="button"
          onClick={onOpenAudit}
          title="Điểm SEO & Tối ưu chuyển đổi (CRO Audit)"
          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-extrabold transition ${auditBadgeClass}`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{auditScore}đ</span>
        </button>

        <button
          type="button"
          onClick={onOpenBrandKit}
          title="Brand Kit & Đồng bộ màu thương hiệu"
          className="inline-flex items-center gap-1 rounded-lg border border-fuchsia-500/40 bg-fuchsia-500/10 p-1.5 text-xs font-bold text-fuchsia-300 transition hover:bg-fuchsia-500 hover:text-white xl:px-2.5"
        >
          <Palette className="h-3.5 w-3.5" />
          <span className="hidden 2xl:inline">Brand Kit</span>
        </button>

        <button
          type="button"
          onClick={onOpenMarketing}
          title="Marketing, Popup, Webhook, Tracking Pixel, SEO & Domain"
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-1.5 text-xs font-bold text-amber-300 transition hover:bg-amber-500 hover:text-slate-950 xl:px-2.5"
        >
          <Megaphone className="h-3.5 w-3.5" />
          <span className="hidden 2xl:inline">Marketing</span>
        </button>

        <button
          type="button"
          onClick={onOpenAbTest}
          title="A/B Testing chia traffic 50/50"
          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 p-1.5 text-xs font-bold text-cyan-300 transition hover:bg-cyan-500 hover:text-slate-950 xl:px-2.5"
        >
          <FlaskConical className="h-3.5 w-3.5" />
          <span className="hidden 2xl:inline">A/B Test</span>
        </button>

        <button
          type="button"
          onClick={() => setPreview(!isPreview)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
            isPreview
              ? 'border-indigo-500 bg-indigo-600 text-white'
              : 'border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800'
          }`}
        >
          {isPreview ? <Pencil className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          <span className="hidden md:inline">{isPreview ? 'Sửa tiếp' : 'Xem trước'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenShare}
          title="Chia sẻ link UTM & Mã QR"
          className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 transition hover:border-indigo-500 hover:text-white"
        >
          <QrCode className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onOpenExportCode}
          title="Xuất HTML / React / Next.js / JSON"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-xs font-semibold text-slate-200 transition hover:border-indigo-500 hover:text-white xl:px-2.5"
        >
          <Code2 className="h-3.5 w-3.5 text-indigo-400" />
          <span className="hidden 2xl:inline">Xuất Code</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Import JSON Template"
          className="hidden items-center justify-center rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white sm:inline-flex"
        >
          <Upload className="h-4 w-4" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                onImportJson(reader.result);
              }
            };
            reader.readAsText(file);
            e.target.value = '';
          }}
        />

        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700"
        >
          <Save className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Lưu</span>
        </button>

        <button
          type="button"
          onClick={onPublish}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-500"
        >
          <Globe className="h-3.5 w-3.5" />
          <span>Xuất bản</span>
        </button>
      </div>
    </header>
  );
};
