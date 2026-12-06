import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import type { BlockNode, StyleProperties, ThemeConfig } from '@landing-studio/core';
import { stylePropertiesToCss } from './styleUtils';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  zap: Zap,
  smartphone: Smartphone,
  rocket: Rocket,
  shield: ShieldCheck,
  sparkles: Sparkles,
  star: Star,
  flame: Flame,
};

interface BlockContentProps {
  node: BlockNode;
  resolvedStyles: StyleProperties;
  theme: ThemeConfig;
  isEditor: boolean;
  onInlineTextChange?: (propKey: string, value: string) => void;
  onFormSubmit?: (data: Record<string, string>) => void;
  childrenSlot?: React.ReactNode;
}

function CountdownWidget({
  label,
  hoursFromNow,
  css,
}: {
  label: string;
  hoursFromNow: number;
  css: React.CSSProperties;
}) {
  const [secondsLeft, setSecondsLeft] = useState(Math.max(60, Math.round((hoursFromNow || 24) * 3600)));

  useEffect(() => {
    setSecondsLeft(Math.max(60, Math.round((hoursFromNow || 24) * 3600)));
  }, [hoursFromNow]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div style={css} className="w-full text-center">
      {label && <div className="mb-3 text-sm font-medium opacity-85">{label}</div>}
      <div className="grid grid-cols-4 gap-2.5">
        {[
          { val: pad(days), unit: 'Ngày' },
          { val: pad(hours), unit: 'Giờ' },
          { val: pad(mins), unit: 'Phút' },
          { val: pad(secs), unit: 'Giây' },
        ].map((item) => (
          <div
            key={item.unit}
            className="rounded-lg bg-white/10 px-2 py-2.5 backdrop-blur-sm"
          >
            <div className="text-2xl font-extrabold tabular-nums">{item.val}</div>
            <div className="mt-0.5 text-[11px] uppercase tracking-wider opacity-75">
              {item.unit}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LeadFormWidget({
  node,
  css,
  theme,
  isEditor,
  onFormSubmit,
}: {
  node: BlockNode;
  css: React.CSSProperties;
  theme: ThemeConfig;
  isEditor: boolean;
  onFormSubmit?: (data: Record<string, string>) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const fields: Array<{
    name: string;
    label: string;
    type: string;
    placeholder?: string;
    required?: boolean;
  }> = Array.isArray(node.props.fields) ? node.props.fields : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditor) return;
    onFormSubmit?.(values);
    setSubmitted(true);
  };

  return (
    <div style={css}>
      <h3 className="text-xl font-bold text-slate-900">
        {node.props.title || 'Đăng ký nhận tư vấn'}
      </h3>
      {node.props.subtitle && (
        <p className="mt-1.5 text-sm text-slate-500">{node.props.subtitle}</p>
      )}

      {submitted ? (
        <div className="mt-5 flex flex-col items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center text-emerald-800">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          <p className="font-semibold">
            {node.props.successMessage || 'Đăng ký thành công!'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setValues({});
            }}
            className="mt-1 text-xs font-medium text-emerald-700 underline"
          >
            Gửi thêm phản hồi khác
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {fields.map((field) => (
            <div key={field.name} className="text-left">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {field.label}
                {field.required && <span className="ml-0.5 text-rose-500">*</span>}
              </label>
              <input
                type={field.type || 'text'}
                required={field.required}
                placeholder={field.placeholder || ''}
                value={values[field.name] ?? ''}
                disabled={isEditor}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white"
              />
            </div>
          ))}
          <button
            type="submit"
            disabled={isEditor}
            style={{ backgroundColor: theme.primaryColor }}
            className="mt-2 w-full rounded-lg px-4 py-3 text-sm font-bold text-white shadow-md transition hover:opacity-95 disabled:cursor-default"
          >
            {node.props.submitText || 'Gửi ngay'}
          </button>
        </form>
      )}
    </div>
  );
}

export const BlockContent: React.FC<BlockContentProps> = ({
  node,
  resolvedStyles,
  theme,
  isEditor,
  onInlineTextChange,
  onFormSubmit,
  childrenSlot,
}) => {
  const css = stylePropertiesToCss(resolvedStyles);

  switch (node.type) {
    case 'section': {
      const Tag = node.props.tag === 'footer' ? 'footer' : 'section';
      return (
        <Tag id={node.props.anchorId || undefined} style={css}>
          {childrenSlot}
        </Tag>
      );
    }

    case 'container':
    case 'columns':
      return <div style={css}>{childrenSlot}</div>;

    case 'heading': {
      const level = node.props.level || 'h2';
      const HeadingTag = (['h1', 'h2', 'h3', 'h4'].includes(level) ? level : 'h2') as
        | 'h1'
        | 'h2'
        | 'h3'
        | 'h4';
      return (
        <HeadingTag
          style={css}
          contentEditable={isEditor && !node.locked}
          suppressContentEditableWarning
          onBlur={(e) => {
            const next = e.currentTarget.textContent ?? '';
            if (next !== node.props.text) {
              onInlineTextChange?.('text', next);
            }
          }}
          className={isEditor ? 'outline-none' : undefined}
        >
          {node.props.text || 'Tiêu đề'}
        </HeadingTag>
      );
    }

    case 'text':
      return (
        <p
          style={css}
          contentEditable={isEditor && !node.locked}
          suppressContentEditableWarning
          onBlur={(e) => {
            const next = e.currentTarget.textContent ?? '';
            if (next !== node.props.text) {
              onInlineTextChange?.('text', next);
            }
          }}
          className={isEditor ? 'outline-none' : undefined}
        >
          {node.props.text || 'Nội dung văn bản'}
        </p>
      );

    case 'badge': {
      const align = node.props.align || 'center';
      const justify =
        align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
      return (
        <div style={{ display: 'flex', justifyContent: justify, width: '100%' }}>
          <span
            style={{ display: 'inline-flex', alignItems: 'center', ...css }}
            contentEditable={isEditor && !node.locked}
            suppressContentEditableWarning
            onBlur={(e) => {
              const next = e.currentTarget.textContent ?? '';
              if (next !== node.props.text) {
                onInlineTextChange?.('text', next);
              }
            }}
            className={isEditor ? 'outline-none' : undefined}
          >
            {node.props.text || 'Badge'}
          </span>
        </div>
      );
    }

    case 'button': {
      const align = node.props.align || 'center';
      const justify =
        align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
      const btnStyle: React.CSSProperties = {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        textDecoration: 'none',
        cursor: 'pointer',
        transition: 'transform 0.15s ease, opacity 0.15s ease',
        ...css,
      };
      return (
        <div style={{ display: 'flex', justifyContent: justify, width: '100%' }}>
          {isEditor ? (
            <span
              style={btnStyle}
              contentEditable={!node.locked}
              suppressContentEditableWarning
              onBlur={(e) => {
                const next = e.currentTarget.textContent ?? '';
                if (next !== node.props.label) {
                  onInlineTextChange?.('label', next);
                }
              }}
              className="outline-none"
            >
              {node.props.label || 'Nút bấm'}
            </span>
          ) : (
            <a
              href={node.props.href || '#'}
              target={node.props.openInNewTab ? '_blank' : undefined}
              rel={node.props.openInNewTab ? 'noreferrer' : undefined}
              style={btnStyle}
              className="hover:opacity-90 active:scale-[0.99]"
            >
              {node.props.label || 'Nút bấm'}
            </a>
          )}
        </div>
      );
    }

    case 'image':
      return (
        <img
          src={node.props.src || ''}
          alt={node.props.alt || 'Image'}
          style={{ display: 'block', ...css }}
          loading="lazy"
        />
      );

    case 'video': {
      const url: string = node.props.url || '';
      const isDirectVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);
      if (isDirectVideo) {
        return <video src={url} controls style={{ display: 'block', ...css }} />;
      }
      return (
        <div style={{ position: 'relative', overflow: 'hidden', ...css }}>
          <iframe
            src={url}
            title={node.props.title || 'Embedded Video'}
            style={{ width: '100%', height: '100%', border: 0 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
          {isEditor && <div className="absolute inset-0 bg-transparent" />}
        </div>
      );
    }

    case 'icon-box': {
      const IconComp = ICON_MAP[node.props.icon || 'zap'] || Zap;
      return (
        <div style={css}>
          <div
            style={{
              backgroundColor: `${theme.primaryColor}18`,
              color: theme.primaryColor,
            }}
            className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl"
          >
            <IconComp className="h-5 w-5" />
          </div>
          <h4
            contentEditable={isEditor && !node.locked}
            suppressContentEditableWarning
            onBlur={(e) => {
              const next = e.currentTarget.textContent ?? '';
              if (next !== node.props.title) {
                onInlineTextChange?.('title', next);
              }
            }}
            className="text-lg font-bold text-slate-900 outline-none"
          >
            {node.props.title || 'Tính năng'}
          </h4>
          <p
            contentEditable={isEditor && !node.locked}
            suppressContentEditableWarning
            onBlur={(e) => {
              const next = e.currentTarget.textContent ?? '';
              if (next !== node.props.description) {
                onInlineTextChange?.('description', next);
              }
            }}
            className="mt-2 text-sm leading-relaxed text-slate-600 outline-none"
          >
            {node.props.description || 'Mô tả ngắn gọn giá trị tính năng.'}
          </p>
        </div>
      );
    }

    case 'divider':
      return <hr style={{ border: 0, ...css }} />;

    case 'spacer':
      return (
        <div
          style={css}
          className={
            isEditor
              ? 'flex items-center justify-center border border-dashed border-slate-300/80 text-[11px] text-slate-400'
              : undefined
          }
        >
          {isEditor ? `Spacer (${resolvedStyles.height || '32px'})` : null}
        </div>
      );

    case 'countdown':
      return (
        <CountdownWidget
          label={node.props.label || ''}
          hoursFromNow={Number(node.props.hoursFromNow || 24)}
          css={css}
        />
      );

    case 'form':
      return (
        <LeadFormWidget
          node={node}
          css={css}
          theme={theme}
          isEditor={isEditor}
          onFormSubmit={onFormSubmit}
        />
      );
  }
};
