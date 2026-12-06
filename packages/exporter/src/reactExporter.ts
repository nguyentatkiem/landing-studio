import type { BlockNode, PageDocument, StyleProperties } from '@landing-studio/core';

function jsxText(str: unknown): string {
  return JSON.stringify(String(str ?? ''));
}

function toInlineStyleObj(styles: StyleProperties): string {
  const obj: Record<string, string | number> = {};
  const set = (k: string, v?: string) => {
    if (v !== undefined && v !== '') obj[k] = v;
  };
  set('display', styles.display);
  set('flexDirection', styles.flexDirection);
  set('justifyContent', styles.justifyContent);
  set('alignItems', styles.alignItems);
  set('gap', styles.gap);
  set('gridTemplateColumns', styles.gridTemplateColumns);
  set('width', styles.width);
  set('maxWidth', styles.maxWidth);
  set('minHeight', styles.minHeight);
  set('height', styles.height);
  set('paddingTop', styles.paddingTop);
  set('paddingRight', styles.paddingRight);
  set('paddingBottom', styles.paddingBottom);
  set('paddingLeft', styles.paddingLeft);
  set('marginTop', styles.marginTop);
  set('marginRight', styles.marginRight);
  set('marginBottom', styles.marginBottom);
  set('marginLeft', styles.marginLeft);
  set('fontSize', styles.fontSize);
  set('fontWeight', styles.fontWeight);
  set('lineHeight', styles.lineHeight);
  set('textAlign', styles.textAlign);
  set('color', styles.color);
  set('backgroundColor', styles.backgroundColor);
  if (styles.backgroundGradient) {
    obj.backgroundImage = styles.backgroundGradient;
  } else if (styles.backgroundImage) {
    obj.backgroundImage = styles.backgroundImage.startsWith('url(')
      ? styles.backgroundImage
      : `url(${styles.backgroundImage})`;
    obj.backgroundSize = 'cover';
    obj.backgroundPosition = 'center';
  }
  set('borderRadius', styles.borderRadius);
  set('borderWidth', styles.borderWidth);
  set('borderColor', styles.borderColor);
  set('borderStyle', styles.borderStyle);
  set('boxShadow', styles.boxShadow);
  set('objectFit', styles.objectFit);
  return JSON.stringify(obj);
}

function renderNodeJsx(node: BlockNode, doc: PageDocument, indent = 6): string {
  const pad = ' '.repeat(indent);
  const styleExpr = toInlineStyleObj(node.styles.base);
  const children = (node.children ?? [])
    .map((c) => renderNodeJsx(c, doc, indent + 2))
    .join('\n');

  switch (node.type) {
    case 'section': {
      const tag = node.props.tag === 'footer' ? 'footer' : 'section';
      const idAttr = node.props.anchorId ? ` id=${jsxText(node.props.anchorId)}` : '';
      return `${pad}<${tag}${idAttr} style={${styleExpr}}>\n${children}\n${pad}</${tag}>`;
    }
    case 'container':
    case 'columns':
      return `${pad}<div style={${styleExpr}} className=${
        node.type === 'columns' ? '"max-md:!grid-cols-1"' : '""'
      }>\n${children}\n${pad}</div>`;

    case 'navbar': {
      const links: Array<{ label: string; href: string }> = Array.isArray(node.props.links)
        ? node.props.links
        : [];
      const linkTags = links
        .map((l) => `<a href=${jsxText(l.href)} className="hover:opacity-100">${l.label}</a>`)
        .join(' ');
      return `${pad}<header style={${styleExpr}}>
${pad}  <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
${pad}    <span className="text-lg font-extrabold">{${jsxText(node.props.brand || 'Brand')}}</span>
${pad}    <nav className="hidden gap-6 text-sm font-medium opacity-85 md:flex">${linkTags}</nav>
${pad}    <a href=${jsxText(node.props.ctaHref || '#register')} style={{ backgroundColor: ${jsxText(doc.theme.primaryColor)} }} className="rounded-lg px-4 py-2 text-xs font-bold text-white">{${jsxText(node.props.ctaLabel || 'Bắt đầu')}}</a>
${pad}  </div>
${pad}</header>`;
    }

    case 'heading': {
      const lvl = ['h1', 'h2', 'h3', 'h4'].includes(node.props.level) ? node.props.level : 'h2';
      return `${pad}<${lvl} style={${styleExpr}}>{${jsxText(node.props.text || '')}}</${lvl}>`;
    }

    case 'text':
      return `${pad}<p style={${styleExpr}}>{${jsxText(node.props.text || '')}}</p>`;

    case 'badge': {
      const align = node.props.align || 'center';
      const justify = align === 'left' ? 'justify-start' : align === 'right' ? 'justify-end' : 'justify-center';
      return `${pad}<div className="flex w-full ${justify}"><span style={${styleExpr}} className="inline-flex items-center">{${jsxText(node.props.text || '')}}</span></div>`;
    }

    case 'button': {
      const align = node.props.align || 'center';
      const justify = align === 'left' ? 'justify-start' : align === 'right' ? 'justify-end' : 'justify-center';
      return `${pad}<div className="flex w-full ${justify}"><a href=${jsxText(node.props.href || '#')} style={${styleExpr}} className="inline-flex items-center justify-center transition hover:opacity-90">{${jsxText(node.props.label || 'Button')}}</a></div>`;
    }

    case 'image':
      return `${pad}<img src=${jsxText(node.props.src || '')} alt=${jsxText(node.props.alt || '')} style={${styleExpr}} loading="lazy" />`;

    case 'video':
      return `${pad}<div style={${styleExpr}} className="overflow-hidden"><iframe src=${jsxText(node.props.url || '')} title=${jsxText(node.props.title || 'Video')} className="h-full w-full border-0" allowFullScreen /></div>`;

    case 'icon-box':
      return `${pad}<div style={${styleExpr}}>
${pad}  <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl font-bold" style={{ backgroundColor: ${jsxText(`${doc.theme.primaryColor}1a`)}, color: ${jsxText(doc.theme.primaryColor)} }}>✦</div>
${pad}  <h4 className="text-lg font-bold text-slate-900">{${jsxText(node.props.title || '')}}</h4>
${pad}  <p className="mt-2 text-sm leading-relaxed text-slate-600">{${jsxText(node.props.description || '')}}</p>
${pad}</div>`;

    case 'testimonial':
      return `${pad}<div style={${styleExpr}}>
${pad}  <div className="mb-2 text-amber-400">★★★★★</div>
${pad}  <p className="text-sm leading-relaxed text-slate-700">“{${jsxText(node.props.quote || '')}}”</p>
${pad}  <div className="mt-4 flex items-center gap-3">
${pad}    <img src=${jsxText(node.props.avatar || '')} alt=${jsxText(node.props.author || '')} className="h-10 w-10 rounded-full object-cover" />
${pad}    <div><div className="text-sm font-bold text-slate-900">{${jsxText(node.props.author || '')}}</div><div className="text-xs text-slate-500">{${jsxText(node.props.role || '')}}</div></div>
${pad}  </div>
${pad}</div>`;

    case 'stats': {
      const items = JSON.stringify(node.props.items || []);
      return `${pad}<div style={${styleExpr}}>
${pad}  <div className="grid grid-cols-2 gap-6 text-center md:grid-cols-4">
${pad}    {${items}.map((it, idx) => (
${pad}      <div key={idx}><div className="text-3xl font-extrabold" style={{ color: ${jsxText(doc.theme.primaryColor)} }}>{it.value}</div><div className="mt-1 text-xs opacity-80">{it.label}</div></div>
${pad}    ))}
${pad}  </div>
${pad}</div>`;
    }

    case 'accordion': {
      const items = JSON.stringify(node.props.items || []);
      return `${pad}<FaqAccordion items={${items}} />`;
    }

    case 'gallery': {
      const images = JSON.stringify(node.props.images || []);
      return `${pad}<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
${pad}  {${images}.map((img, i) => (
${pad}    <figure key={i} className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><img src={img.src} alt={img.caption || ''} className="h-52 w-full object-cover" />{img.caption && <figcaption className="p-3 text-xs text-slate-600">{img.caption}</figcaption>}</figure>
${pad}  ))}
${pad}</div>`;
    }

    case 'logo-cloud': {
      const logos = JSON.stringify(node.props.logos || []);
      return `${pad}<div style={${styleExpr}}>
${pad}  <div className="mb-4 text-xs font-bold tracking-widest opacity-70">{${jsxText(node.props.title || '')}}</div>
${pad}  <div className="flex flex-wrap justify-center gap-8">{${logos}.map((l, i) => <span key={i} className="text-base font-black tracking-wider opacity-55">{l}</span>)}</div>
${pad}</div>`;
    }

    case 'sticker':
      return `${pad}<div style={${styleExpr}} className="inline-flex flex-col items-center justify-center rounded-full px-5 py-3 text-center font-extrabold">{${jsxText(node.props.text || 'GIẢM 50%')}}{${node.props.subtext ? `<span className="text-[10px] opacity-90">{${jsxText(node.props.subtext)}}</span>` : 'null'}}</div>`;

    case 'shape':
      return `${pad}<div style={${styleExpr}} aria-hidden="true" />`;

    case 'divider':
      return `${pad}<hr style={${styleExpr}} className="border-0" />`;

    case 'spacer':
      return `${pad}<div style={${styleExpr}} aria-hidden="true" />`;

    case 'countdown':
      return `${pad}<CountdownTimer label=${jsxText(node.props.label || '')} hours={${Number(node.props.hoursFromNow || 24)}} style={${styleExpr}} />`;

    case 'form':
      return `${pad}<LeadForm title=${jsxText(node.props.title || '')} subtitle=${jsxText(node.props.subtitle || '')} submitText=${jsxText(node.props.submitText || 'Gửi ngay')} successMessage=${jsxText(node.props.successMessage || 'Đăng ký thành công!')} primaryColor=${jsxText(doc.theme.primaryColor)} fields={${JSON.stringify(node.props.fields || [])}} style={${styleExpr}} />`;
  }
}

export function exportPageToReactTsx(doc: PageDocument, isNextClient = false): string {
  const bodyJsx = doc.root.map((node) => renderNodeJsx(node, doc, 6)).join('\n');
  const directive = isNextClient ? "'use client';\n\n" : '';

  return `${directive}import React, { useEffect, useState } from 'react';

function CountdownTimer({ label, hours, style }: { label: string; hours: number; style: React.CSSProperties }) {
  const [left, setLeft] = useState(Math.max(60, Math.round(hours * 3600)));
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, []);
  const pad = (n: number) => String(n).padStart(2, '0');
  const d = Math.floor(left / 86400), h = Math.floor((left % 86400) / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
  return (
    <div style={style} className="w-full text-center">
      {label && <div className="mb-3 text-sm font-medium opacity-85">{label}</div>}
      <div className="grid grid-cols-4 gap-2.5">
        {[['Ngày', d], ['Giờ', h], ['Phút', m], ['Giây', s]].map(([u, v]) => (
          <div key={String(u)} className="rounded-lg bg-white/10 p-2.5">
            <div className="text-2xl font-extrabold tabular-nums">{pad(Number(v))}</div>
            <div className="text-[11px] uppercase opacity-75">{u}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FaqAccordion({ items }: { items: Array<{ question: string; answer: string }> }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mx-auto w-full max-w-3xl space-y-3">
      {items.map((item, idx) => (
        <div key={idx} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <button type="button" onClick={() => setOpen(open === idx ? null : idx)} className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-bold text-slate-900">
            <span>{item.question}</span>
            <span>{open === idx ? '▴' : '▾'}</span>
          </button>
          {open === idx && <div className="border-t border-slate-100 px-5 py-3.5 text-sm text-slate-600">{item.answer}</div>}
        </div>
      ))}
    </div>
  );
}

function LeadForm({ title, subtitle, submitText, successMessage, primaryColor, fields, style }: {
  title: string; subtitle: string; submitText: string; successMessage: string; primaryColor: string;
  fields: Array<{ name: string; label: string; type: string; placeholder?: string; required?: boolean }>;
  style: React.CSSProperties;
}) {
  const [sent, setSent] = useState(false);
  return (
    <div style={style}>
      <h3 className="text-xl font-bold text-slate-900">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
      {sent ? (
        <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-center text-sm font-semibold text-emerald-700">{successMessage}</div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="mt-5 space-y-3.5">
          {fields.map((f) => (
            <div key={f.name} className="text-left">
              <label className="mb-1 block text-xs font-semibold text-slate-700">{f.label}{f.required ? ' *' : ''}</label>
              <input name={f.name} type={f.type || 'text'} required={f.required} placeholder={f.placeholder} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500" />
            </div>
          ))}
          <button type="submit" style={{ backgroundColor: primaryColor }} className="w-full rounded-lg py-3 text-sm font-bold text-white shadow-md hover:opacity-95">{submitText}</button>
        </form>
      )}
    </div>
  );
}

export default function LandingPage() {
  return (
    <main style={{ fontFamily: ${jsxText(doc.theme.fontFamily)}, backgroundColor: ${jsxText(doc.theme.backgroundColor)}, color: ${jsxText(doc.theme.textColor)} }} className="min-h-screen">
${bodyJsx}
    </main>
  );
}
`;
}

export function exportPageToNextJsAppRouter(doc: PageDocument): string {
  const clientComponent = exportPageToReactTsx(doc, true);
  return `// =========================================================================
// 1) app/page.tsx (Next.js App Router — Server Component with SEO Metadata)
// =========================================================================
import type { Metadata } from 'next';
import LandingPageClient from './LandingPageClient';

export const metadata: Metadata = {
  title: ${jsxText(doc.meta.title || doc.name)},
  description: ${jsxText(doc.meta.description || '')},
  ${doc.meta.ogImage ? `openGraph: { images: [${jsxText(doc.meta.ogImage)}] },` : ''}
};

export default function Page() {
  return <LandingPageClient />;
}

// =========================================================================
// 2) app/LandingPageClient.tsx (Client Component — Tailwind CSS)
// =========================================================================
${clientComponent}`;
}
