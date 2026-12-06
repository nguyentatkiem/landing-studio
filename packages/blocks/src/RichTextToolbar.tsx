import React from 'react';
import { Bold, Highlighter, Italic, RemoveFormatting, Strikethrough, Underline } from 'lucide-react';

const TEXT_COLORS = [
  { label: 'Trắng', value: '#ffffff' },
  { label: 'Đen', value: '#0f172a' },
  { label: 'Đỏ Sale', value: '#f43f5e' },
  { label: 'Vàng nổi bật', value: '#fbbf24' },
  { label: 'Xanh ngọc', value: '#34d399' },
  { label: 'Indigo', value: '#6366f1' },
];

export const RichTextToolbar: React.FC<{ onCommandExecuted?: () => void }> = ({
  onCommandExecuted,
}) => {
  const exec = (cmd: string, value?: string) => {
    document.execCommand(cmd, false, value);
    onCommandExecuted?.();
  };

  return (
    <div
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onClick={(e) => e.stopPropagation()}
      className="absolute -top-11 left-1/2 z-50 flex -translate-x-1/2 items-center gap-0.5 rounded-xl border border-slate-700 bg-slate-900/95 px-2 py-1 text-slate-100 shadow-2xl backdrop-blur"
    >
      <button
        type="button"
        title="In đậm"
        onClick={() => exec('bold')}
        className="rounded p-1 hover:bg-slate-700"
      >
        <Bold className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        title="In nghiêng"
        onClick={() => exec('italic')}
        className="rounded p-1 hover:bg-slate-700"
      >
        <Italic className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        title="Gạch chân"
        onClick={() => exec('underline')}
        className="rounded p-1 hover:bg-slate-700"
      >
        <Underline className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        title="Gạch ngang (Giá gốc)"
        onClick={() => exec('strikeThrough')}
        className="rounded p-1 hover:bg-slate-700"
      >
        <Strikethrough className="h-3.5 w-3.5" />
      </button>

      <div className="mx-1 h-4 w-px bg-slate-700" />

      {TEXT_COLORS.map((c) => (
        <button
          key={c.value}
          type="button"
          title={`Đổi màu: ${c.label}`}
          onClick={() => exec('foreColor', c.value)}
          style={{ backgroundColor: c.value }}
          className="h-4 w-4 rounded-full border border-white/30 transition hover:scale-110"
        />
      ))}

      <div className="mx-1 h-4 w-px bg-slate-700" />

      <button
        type="button"
        title="Highlight vàng nổi bật"
        onClick={() => exec('hiliteColor', '#fef08a')}
        className="rounded p-1 text-amber-300 hover:bg-slate-700"
      >
        <Highlighter className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        title="Xóa định dạng"
        onClick={() => exec('removeFormat')}
        className="rounded p-1 text-slate-400 hover:bg-slate-700 hover:text-white"
      >
        <RemoveFormatting className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
