import React, { useEffect } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  BookmarkPlus,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Copy,
  EyeOff,
  Lock,
  Paintbrush,
  Trash2,
} from 'lucide-react';
import { findNodeById, useEditorStore, type BlockNode } from '@landing-studio/core';

interface CanvasContextMenuProps {
  menu: { x: number; y: number; nodeId: string } | null;
  onClose: () => void;
  onSavePersonalBlock: (node: BlockNode) => void;
  onNotify: (msg: string) => void;
}

export const CanvasContextMenu: React.FC<CanvasContextMenuProps> = ({
  menu,
  onClose,
  onSavePersonalBlock,
  onNotify,
}) => {
  const doc = useEditorStore((s) => s.doc);
  const copiedStyle = useEditorStore((s) => s.copiedStyle);
  const duplicateBlock = useEditorStore((s) => s.duplicateBlock);
  const deleteBlock = useEditorStore((s) => s.deleteBlock);
  const copyBlockStyle = useEditorStore((s) => s.copyBlockStyle);
  const pasteBlockStyle = useEditorStore((s) => s.pasteBlockStyle);
  const bringBlockLayer = useEditorStore((s) => s.bringBlockLayer);
  const toggleBlockHidden = useEditorStore((s) => s.toggleBlockHidden);
  const toggleBlockLocked = useEditorStore((s) => s.toggleBlockLocked);

  useEffect(() => {
    if (!menu) return;
    const handleClick = () => onClose();
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('click', handleClick);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [menu, onClose]);

  if (!menu) return null;
  const node = findNodeById(doc.root, menu.nodeId);
  if (!node) return null;

  const left = Math.min(menu.x, window.innerWidth - 230);
  const top = Math.min(menu.y, window.innerHeight - 360);

  return (
    <div
      style={{ left: `${Math.max(8, left)}px`, top: `${Math.max(8, top)}px` }}
      onClick={(e) => e.stopPropagation()}
      className="fixed z-50 w-56 overflow-hidden rounded-xl border border-slate-700 bg-slate-900/95 p-1.5 text-xs text-slate-200 shadow-2xl backdrop-blur"
    >
      <div className="truncate border-b border-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-indigo-300">
        {node.name} ({node.type})
      </div>

      <div className="py-1">
        <button
          type="button"
          onClick={() => {
            duplicateBlock(node.id);
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-slate-800"
        >
          <Copy className="h-3.5 w-3.5 text-slate-400" /> Nhân bản (Cmd+D)
        </button>

        <button
          type="button"
          onClick={() => {
            copyBlockStyle(node.id);
            onNotify('Đã copy Style & Hiệu ứng!');
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-slate-800"
        >
          <Paintbrush className="h-3.5 w-3.5 text-indigo-400" /> Copy Style
        </button>

        <button
          type="button"
          disabled={!copiedStyle || node.locked}
          onClick={() => {
            pasteBlockStyle(node.id);
            onNotify('Đã dán Style thành công!');
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-slate-800 disabled:opacity-35"
        >
          <ClipboardPaste className="h-3.5 w-3.5 text-emerald-400" /> Paste Style
        </button>
      </div>

      <div className="border-t border-slate-800 py-1">
        <button
          type="button"
          disabled={node.locked}
          onClick={() => {
            bringBlockLayer(node.id, 'front');
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-slate-800 disabled:opacity-35"
        >
          <ArrowUpToLine className="h-3.5 w-3.5 text-slate-400" /> Đưa lên trên cùng
        </button>
        <button
          type="button"
          disabled={node.locked}
          onClick={() => {
            bringBlockLayer(node.id, 'forward');
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-slate-800 disabled:opacity-35"
        >
          <ChevronUp className="h-3.5 w-3.5 text-slate-400" /> Đưa lên 1 lớp
        </button>
        <button
          type="button"
          disabled={node.locked}
          onClick={() => {
            bringBlockLayer(node.id, 'backward');
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-slate-800 disabled:opacity-35"
        >
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" /> Đẩy xuống 1 lớp
        </button>
        <button
          type="button"
          disabled={node.locked}
          onClick={() => {
            bringBlockLayer(node.id, 'back');
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-slate-800 disabled:opacity-35"
        >
          <ArrowDownToLine className="h-3.5 w-3.5 text-slate-400" /> Đẩy xuống dưới cùng
        </button>
      </div>

      <div className="border-t border-slate-800 py-1">
        <button
          type="button"
          onClick={() => {
            onSavePersonalBlock(node);
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-amber-300 hover:bg-slate-800"
        >
          <BookmarkPlus className="h-3.5 w-3.5" /> Lưu thành Khối cá nhân
        </button>
        <button
          type="button"
          onClick={() => {
            toggleBlockHidden(node.id);
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-slate-800"
        >
          <EyeOff className="h-3.5 w-3.5 text-slate-400" /> Ẩn/Hiện trên thiết bị này
        </button>
        <button
          type="button"
          onClick={() => {
            toggleBlockLocked(node.id);
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-slate-800"
        >
          <Lock className="h-3.5 w-3.5 text-slate-400" /> {node.locked ? 'Mở khóa' : 'Khóa phần tử'}
        </button>
      </div>

      {!node.locked && (
        <div className="border-t border-slate-800 pt-1">
          <button
            type="button"
            onClick={() => {
              deleteBlock(node.id);
              onClose();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left font-semibold text-rose-400 hover:bg-rose-600 hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" /> Xóa phần tử
          </button>
        </div>
      )}
    </div>
  );
};
