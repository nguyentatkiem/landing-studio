import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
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
import { ShapeDivider } from './ShapeDivider';
import { RichTextToolbar } from './RichTextToolbar';
import {
  BeforeAfterWidget,
  ComparisonTableWidget,
  LuckySpinWidget,
  ProgressBarWidget,
  ShopeeReviewsWidget,
  TabsWidget,
  TimelineWidget,
  VideoReelsWidget,
} from './ConversionBlocks';
import {
  GoogleMapWidget,
  MarqueeTickerWidget,
  OrderBumpWidget,
  PricingToggleWidget,
  ProductShowcaseWidget,
  QuizFunnelWidget,
  VnCheckoutWidget,
} from './Phase10Blocks';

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
          <div key={item.unit} className="rounded-lg bg-white/10 px-2 py-2.5 backdrop-blur-sm">
            <div className="text-2xl font-extrabold tabular-nums">{item.val}</div>
            <div className="mt-0.5 text-[11px] uppercase tracking-wider opacity-75">{item.unit}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AccordionWidget({
  items,
  css,
}: {
  items: Array<{ question: string; answer: string }>;
  css: React.CSSProperties;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <div style={css} className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={idx}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 hover:bg-slate-50"
            >
              <span>{item.question}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 px-5 py-3.5 text-sm leading-relaxed text-slate-600">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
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
  const [richFocused, setRichFocused] = useState(false);
  const css = stylePropertiesToCss(resolvedStyles);

  switch (node.type) {
    case 'section': {
      const Tag = node.props.tag === 'footer' ? 'footer' : 'section';
      const overlayColor = node.props.overlayColor as string | undefined;
      const overlayOpacity = Number(node.props.overlayOpacity ?? 0);
      return (
        <Tag
          id={node.props.anchorId || undefined}
          style={{ position: 'relative', overflow: 'hidden', ...css }}
        >
          {overlayColor && overlayOpacity > 0 && (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: overlayColor,
                opacity: overlayOpacity,
                pointerEvents: 'none',
                zIndex: 0,
              }}
            />
          )}
          <ShapeDivider config={node.props.topDivider} position="top" />
          <div style={{ position: 'relative', zIndex: 1, width: '100%', height: '100%', display: 'contents' }}>
            {childrenSlot}
          </div>
          <ShapeDivider config={node.props.bottomDivider} position="bottom" />
        </Tag>
      );
    }

    case 'container':
    case 'columns':
      return <div style={css}>{childrenSlot}</div>;

    case 'navbar': {
      const links: Array<{ label: string; href: string }> = Array.isArray(node.props.links)
        ? node.props.links
        : [];
      return (
        <header style={css}>
          <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-4">
            <span
              contentEditable={isEditor && !node.locked}
              suppressContentEditableWarning
              onBlur={(e) => {
                const next = e.currentTarget.textContent ?? '';
                if (next !== node.props.brand) onInlineTextChange?.('brand', next);
              }}
              className="text-lg font-extrabold tracking-tight outline-none"
            >
              {node.props.brand || 'Brand'}
            </span>
            <nav className="hidden items-center gap-6 text-sm font-medium opacity-85 md:flex">
              {links.map((l, idx) => (
                <a
                  key={idx}
                  href={isEditor ? undefined : l.href}
                  className="transition hover:opacity-100"
                >
                  {l.label}
                </a>
              ))}
            </nav>
            <a
              href={isEditor ? undefined : node.props.ctaHref || '#register'}
              style={{ backgroundColor: theme.primaryColor }}
              className="rounded-lg px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-90"
            >
              {node.props.ctaLabel || 'Bắt đầu'}
            </a>
          </div>
        </header>
      );
    }

    case 'heading': {
      const level = node.props.level || 'h2';
      const HeadingTag = (['h1', 'h2', 'h3', 'h4'].includes(level) ? level : 'h2') as
        | 'h1'
        | 'h2'
        | 'h3'
        | 'h4';
      const htmlContent = node.props.richHtml || node.props.text || 'Tiêu đề';
      return (
        <div className="relative w-full">
          {isEditor && richFocused && <RichTextToolbar />}
          <HeadingTag
            style={css}
            contentEditable={isEditor && !node.locked}
            suppressContentEditableWarning
            onFocus={() => setRichFocused(true)}
            onBlur={(e) => {
              setRichFocused(false);
              const nextHtml = e.currentTarget.innerHTML;
              const nextText = e.currentTarget.textContent ?? '';
              if (nextHtml !== (node.props.richHtml || node.props.text)) {
                onInlineTextChange?.('richHtml', nextHtml);
                onInlineTextChange?.('text', nextText);
              }
            }}
            className={isEditor ? 'outline-none' : undefined}
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        </div>
      );
    }

    case 'text': {
      const htmlContent = node.props.richHtml || node.props.text || 'Nội dung văn bản';
      return (
        <div className="relative w-full">
          {isEditor && richFocused && <RichTextToolbar />}
          <p
            style={css}
            contentEditable={isEditor && !node.locked}
            suppressContentEditableWarning
            onFocus={() => setRichFocused(true)}
            onBlur={(e) => {
              setRichFocused(false);
              const nextHtml = e.currentTarget.innerHTML;
              const nextText = e.currentTarget.textContent ?? '';
              if (nextHtml !== (node.props.richHtml || node.props.text)) {
                onInlineTextChange?.('richHtml', nextHtml);
                onInlineTextChange?.('text', nextText);
              }
            }}
            className={isEditor ? 'outline-none' : undefined}
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        </div>
      );
    }

    case 'badge': {
      const align = node.props.align || 'center';
      const justify = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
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
      const justify = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
      const btnStyle: React.CSSProperties = {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        textDecoration: 'none',
        cursor: 'pointer',
        transition: 'transform 0.15s ease, opacity 0.15s ease',
        ...css,
      };

      const actionType = node.props.actionType || 'link';
      const computedHref =
        actionType === 'phone'
          ? `tel:${String(node.props.href || '').replace(/\s+/g, '')}`
          : actionType === 'zalo'
          ? String(node.props.href || '').startsWith('http')
            ? node.props.href
            : `https://zalo.me/${String(node.props.href || '').replace(/\s+/g, '')}`
          : actionType === 'popup'
          ? '#popup'
          : node.props.href || '#';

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
              href={computedHref}
              target={node.props.openInNewTab || actionType === 'zalo' ? '_blank' : undefined}
              rel={node.props.openInNewTab || actionType === 'zalo' ? 'noreferrer' : undefined}
              onClick={(e) => {
                if (actionType === 'popup' && node.props.popupId) {
                  e.preventDefault();
                  window.dispatchEvent(
                    new CustomEvent('ls:open-popup', { detail: { popupId: node.props.popupId } })
                  );
                } else if (actionType === 'scroll' && node.props.href) {
                  const targetEl = document.querySelector(node.props.href);
                  if (targetEl) {
                    e.preventDefault();
                    targetEl.scrollIntoView({ behavior: 'smooth' });
                  }
                }
              }}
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

    case 'gallery': {
      const images: Array<{ src: string; caption?: string }> = Array.isArray(node.props.images)
        ? node.props.images
        : [];
      const cols = Number(node.props.columns || 3);
      return (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: resolvedStyles.gap || '16px',
            ...css,
          }}
        >
          {images.map((img, i) => (
            <figure
              key={i}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <img
                src={img.src}
                alt={img.caption || `Ảnh ${i + 1}`}
                className="h-52 w-full object-cover"
                loading="lazy"
              />
              {img.caption && (
                <figcaption className="px-3.5 py-2.5 text-xs font-medium text-slate-600">
                  {img.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      );
    }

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
              if (next !== node.props.title) onInlineTextChange?.('title', next);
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
              if (next !== node.props.description) onInlineTextChange?.('description', next);
            }}
            className="mt-2 text-sm leading-relaxed text-slate-600 outline-none"
          >
            {node.props.description || 'Mô tả ngắn gọn giá trị tính năng.'}
          </p>
        </div>
      );
    }

    case 'testimonial': {
      const rating = Math.min(5, Math.max(1, Number(node.props.rating || 5)));
      return (
        <div style={css} className="flex flex-col justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-0.5 text-amber-400">
              {Array.from({ length: rating }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400" />
              ))}
            </div>
            <p
              contentEditable={isEditor && !node.locked}
              suppressContentEditableWarning
              onBlur={(e) => {
                const next = e.currentTarget.textContent ?? '';
                if (next !== node.props.quote) onInlineTextChange?.('quote', next);
              }}
              className="text-sm leading-relaxed text-slate-700 outline-none"
            >
              “{node.props.quote || ''}”
            </p>
          </div>
          <div className="flex items-center gap-3 pt-2">
            {node.props.avatar && (
              <img
                src={node.props.avatar}
                alt={node.props.author || 'Author'}
                className="h-10 w-10 rounded-full object-cover"
              />
            )}
            <div>
              <div className="text-sm font-bold text-slate-900">{node.props.author || 'Khách hàng'}</div>
              <div className="text-xs text-slate-500">{node.props.role || ''}</div>
            </div>
          </div>
        </div>
      );
    }

    case 'stats': {
      const items: Array<{ value: string; label: string }> = Array.isArray(node.props.items)
        ? node.props.items
        : [];
      return (
        <div style={css}>
          <div className="grid grid-cols-2 gap-6 text-center md:grid-cols-4">
            {items.map((item, i) => (
              <div key={i}>
                <div
                  style={{ color: theme.primaryColor }}
                  className="text-3xl font-extrabold tracking-tight"
                >
                  {item.value}
                </div>
                <div className="mt-1 text-xs font-medium opacity-80">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'accordion': {
      const items: Array<{ question: string; answer: string }> = Array.isArray(node.props.items)
        ? node.props.items
        : [];
      return <AccordionWidget items={items} css={css} />;
    }

    case 'logo-cloud': {
      const logos: string[] = Array.isArray(node.props.logos) ? node.props.logos : [];
      return (
        <div style={css}>
          {node.props.title && (
            <div className="mb-4 text-[11px] font-bold uppercase tracking-widest opacity-70">
              {node.props.title}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {logos.map((logo, idx) => (
              <span
                key={idx}
                className="text-base font-black tracking-wider opacity-55 transition hover:opacity-90"
              >
                {logo}
              </span>
            ))}
          </div>
        </div>
      );
    }

    case 'sticker': {
      const variant = node.props.variant || 'starburst';
      const isPill = variant === 'pill';
      const isRibbon = variant === 'ribbon';
      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: css.width || (isPill || isRibbon ? 'auto' : '108px'),
            height: css.height || (isPill || isRibbon ? 'auto' : '108px'),
            padding: isPill ? '10px 22px' : isRibbon ? '8px 26px' : '12px',
            borderRadius: isRibbon ? '8px' : '9999px',
            textAlign: 'center',
            lineHeight: 1.1,
            border: variant === 'starburst' ? '3px dashed rgba(255,255,255,0.6)' : undefined,
            ...css,
          }}
        >
          <span
            contentEditable={isEditor && !node.locked}
            suppressContentEditableWarning
            onBlur={(e) => {
              const next = e.currentTarget.textContent ?? '';
              if (next !== node.props.text) onInlineTextChange?.('text', next);
            }}
            className="outline-none"
          >
            {node.props.text || 'GIẢM 50%'}
          </span>
          {node.props.subtext && (
            <span className="mt-0.5 text-[10px] font-bold tracking-wider uppercase opacity-90">
              {node.props.subtext}
            </span>
          )}
        </div>
      );
    }

    case 'shape': {
      const shape = node.props.shape || 'rounded';
      const radius =
        shape === 'circle'
          ? '9999px'
          : shape === 'pill'
          ? '9999px'
          : shape === 'blob'
          ? '42% 58% 70% 30% / 45% 45% 55% 55%'
          : css.borderRadius || '24px';
      return (
        <div
          style={{
            width: css.width || '100%',
            height: css.height || '100%',
            ...css,
            borderRadius: radius,
          }}
        />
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

    case 'before-after':
      return <BeforeAfterWidget node={node} css={css} />;

    case 'lucky-spin':
      return (
        <LuckySpinWidget
          node={node}
          css={css}
          theme={theme}
          isEditor={isEditor}
          onFormSubmit={onFormSubmit}
        />
      );

    case 'shopee-reviews':
      return <ShopeeReviewsWidget node={node} css={css} />;

    case 'video-reels':
      return <VideoReelsWidget node={node} css={css} />;

    case 'comparison-table':
      return <ComparisonTableWidget node={node} css={css} theme={theme} />;

    case 'timeline':
      return <TimelineWidget node={node} css={css} theme={theme} />;

    case 'progress-bar':
      return <ProgressBarWidget node={node} css={css} />;

    case 'tabs':
      return <TabsWidget node={node} css={css} theme={theme} />;

    case 'product-showcase':
      return (
        <ProductShowcaseWidget
          node={node}
          css={css}
          theme={theme}
          isEditor={isEditor}
          onFormSubmit={onFormSubmit}
        />
      );

    case 'pricing-toggle':
      return (
        <PricingToggleWidget
          node={node}
          css={css}
          theme={theme}
          isEditor={isEditor}
        />
      );

    case 'order-bump':
      return (
        <OrderBumpWidget
          node={node}
          css={css}
          theme={theme}
          isEditor={isEditor}
          onFormSubmit={onFormSubmit}
        />
      );

    case 'google-map':
      return (
        <GoogleMapWidget
          node={node}
          css={css}
          theme={theme}
          isEditor={isEditor}
        />
      );

    case 'marquee-ticker':
      return (
        <MarqueeTickerWidget
          node={node}
          css={css}
          theme={theme}
          isEditor={isEditor}
        />
      );

    case 'vn-checkout':
      return (
        <VnCheckoutWidget
          node={node}
          css={css}
          theme={theme}
          isEditor={isEditor}
          onFormSubmit={onFormSubmit}
        />
      );

    case 'quiz-funnel':
      return (
        <QuizFunnelWidget
          node={node}
          css={css}
          theme={theme}
          isEditor={isEditor}
          onFormSubmit={onFormSubmit}
        />
      );
  }
};
