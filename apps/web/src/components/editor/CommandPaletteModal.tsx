import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Code2,
  Command,
  FlaskConical,
  Globe,
  Layers,
  Megaphone,
  Monitor,
  Palette,
  Plus,
  QrCode,
  Redo2,
  Save,
  Search,
  ShieldCheck,
  Smartphone,
  Tablet,
  Undo2,
} from 'lucide-react';
import {
  STARTER_SECTIONS,
  useEditorStore,
  type BlockNode,
} from '@landing-studio/core';

interface CommandPaletteModalProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
  onPublish: () => void;
  onOpenAudit: () => void;
  onOpenBrandKit: () => void;
  onOpenMarketing: () => void;
  onOpenAbTest: () => void;
  onOpenExport: () => void;
  onOpenShare: () => void;
  onNotify: (msg: string) => void;
}

interface PaletteItem {
  id: string;
  group: 'Thao tác nhanh' | 'Thêm Section' | 'Khối trên trang';
  title: string;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
}

function flattenSections(nodes: BlockNode[]): Array<{ id: string; name: string; type: string }> {
  const out: Array<{ id: string; name: string; type: string }> = [];
  for (const n of nodes) {
    out.push({ id: n.id, name: n.name, type: n.type });
    if (n.children) {
      for (const c of n.children) {
        if (c.type !== 'container') {
          out.push({ id: c.id, name: c.name, type: c.type });
        }
      }
    }
  }
  return out;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  onClose,
  onSave,
  onPublish,
  onOpenAudit,
  onOpenBrandKit,
  onOpenMarketing,
  onOpenAbTest,
  onOpenExport,
  onOpenShare,
  onNotify,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const doc = useEditorStore((s) => s.doc);
  const setViewport = useEditorStore((s) => s.setViewport);
  const setSelectedId = useEditorStore((s) => s.setSelectedId);
  const addBlockNode = useEditorStore((s) => s.addBlockNode);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const actions: PaletteItem[] = [
      {
        id: 'act-publish',
        group: 'Thao tác nhanh',
        title: 'Xuất bản Landing Page lên Cloud D1',
        subtitle: 'Cập nhật link công khai /p/' + doc.slug,
        icon: Globe,
        run: () => onPublish(),
      },
      {
        id: 'act-save',
        group: 'Thao tác nhanh',
        title: 'Lưu dự án ngay (Cmd+S)',
        subtitle: 'Đồng bộ local & Cloudflare D1',
        icon: Save,
        run: () => onSave(),
      },
      {
        id: 'act-audit',
        group: 'Thao tác nhanh',
        title: 'Chấm điểm SEO & Tối ưu Chuyển Đổi (CRO Audit)',
        subtitle: 'Kiểm tra H1, Alt ảnh, Form, Social Proof, Tracking',
        icon: ShieldCheck,
        run: () => onOpenAudit(),
      },
      {
        id: 'act-brand',
        group: 'Thao tác nhanh',
        title: 'Mở Brand Kit & Đồng bộ Màu Thương Hiệu',
        subtitle: 'Đổi bảng màu, Font chữ & tô màu toàn bộ CTA 1-click',
        icon: Palette,
        run: () => onOpenBrandKit(),
      },
      {
        id: 'act-share',
        group: 'Thao tác nhanh',
        title: 'Chia sẻ Link UTM & Tạo Mã QR',
        subtitle: 'Tạo link đo Facebook/TikTok Ads & tải ảnh QR',
        icon: QrCode,
        run: () => onOpenShare(),
      },
      {
        id: 'act-marketing',
        group: 'Thao tác nhanh',
        title: 'Mở Cài đặt Marketing, Popup, Webhook & Pixel',
        subtitle: 'Sticky Bar, Multi-Popup, Google Sheets, Telegram, GA4/Meta Pixel',
        icon: Megaphone,
        run: () => onOpenMarketing(),
      },
      {
        id: 'act-ab',
        group: 'Thao tác nhanh',
        title: 'Mở A/B Testing (Chia Traffic 50/50)',
        subtitle: 'Tạo Bản B & đo tỷ lệ chuyển đổi',
        icon: FlaskConical,
        run: () => onOpenAbTest(),
      },
      {
        id: 'act-export',
        group: 'Thao tác nhanh',
        title: 'Xuất Mã Nguồn (HTML / React TSX / Next.js / JSON)',
        subtitle: 'Export Code Studio',
        icon: Code2,
        run: () => onOpenExport(),
      },
      {
        id: 'vp-desktop',
        group: 'Thao tác nhanh',
        title: 'Chuyển giao diện Desktop',
        icon: Monitor,
        run: () => setViewport('desktop'),
      },
      {
        id: 'vp-tablet',
        group: 'Thao tác nhanh',
        title: 'Chuyển giao diện Tablet (768px)',
        icon: Tablet,
        run: () => setViewport('tablet'),
      },
      {
        id: 'vp-mobile',
        group: 'Thao tác nhanh',
        title: 'Chuyển giao diện Mobile (390px)',
        icon: Smartphone,
        run: () => setViewport('mobile'),
      },
      {
        id: 'act-undo',
        group: 'Thao tác nhanh',
        title: 'Hoàn tác (Undo)',
        icon: Undo2,
        run: () => undo(),
      },
      {
        id: 'act-redo',
        group: 'Thao tác nhanh',
        title: 'Làm lại (Redo)',
        icon: Redo2,
        run: () => redo(),
      },
    ];

    const sections: PaletteItem[] = STARTER_SECTIONS.map((sec) => ({
      id: `sec-${sec.id}`,
      group: 'Thêm Section',
      title: `Thêm: ${sec.label}`,
      subtitle: sec.description,
      icon: Plus,
      run: () => {
        const node = sec.build();
        addBlockNode(node, null);
        onNotify(`Đã thêm khối "${sec.label}" vào trang`);
      },
    }));

    const existing: PaletteItem[] = flattenSections(doc.root).map((n) => ({
      id: `node-${n.id}`,
      group: 'Khối trên trang',
      title: n.name,
      subtitle: `Loại: ${n.type}`,
      icon: Layers,
      run: () => setSelectedId(n.id),
    }));

    return [...actions, ...sections, ...existing];
  }, [
    doc,
    onPublish,
    onSave,
    onOpenAudit,
    onOpenBrandKit,
    onOpenShare,
    onOpenMarketing,
    onOpenAbTest,
    onOpenExport,
    setViewport,
    undo,
    redo,
    addBlockNode,
    onNotify,
    setSelectedId,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 18);
    return items
      .filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          (i.subtitle || '').toLowerCase().includes(q) ||
          i.group.toLowerCase().includes(q)
      )
      .slice(0, 24);
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(filtered.length - 1, prev + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].run();
      onClose();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/80 px-4 pt-20 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3.5">
          <Search className="h-4 w-4 text-indigo-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Gõ lệnh, tên khối hoặc Section cần thêm... (VD: Vòng quay, SEO, Mobile, Xuất bản)"
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none"
          />
          <kbd className="rounded-md border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              Không tìm thấy lệnh phù hợp với “{query}”
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    item.run();
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    active ? 'bg-indigo-600 text-white' : 'text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        active ? 'bg-white/20 text-white' : 'bg-slate-800 text-indigo-400'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold">{item.title}</div>
                      {item.subtitle && (
                        <div className={`truncate text-[10px] ${active ? 'text-indigo-100' : 'text-slate-400'}`}>
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                        active ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.group}
                    </span>
                    {active && <ArrowRight className="h-3.5 w-3.5" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/70 px-4 py-2 text-[10px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Command className="h-3 w-3" /> Command Palette Pro
          </span>
          <span>↑↓ Di chuyển • Enter Thực thi • Esc Đóng</span>
        </div>
      </div>
    </div>
  );
};
