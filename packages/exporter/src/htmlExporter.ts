import type { BlockNode, PageDocument, StyleProperties } from '@landing-studio/core';

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function styleMapToCssRules(styles: Partial<StyleProperties>): string {
  const rules: string[] = [];
  const push = (prop: string, val?: string) => {
    if (val !== undefined && val !== '') rules.push(`${prop}:${val}`);
  };

  push('display', styles.display);
  push('flex-direction', styles.flexDirection);
  push('justify-content', styles.justifyContent);
  push('align-items', styles.alignItems);
  push('gap', styles.gap);
  push('grid-template-columns', styles.gridTemplateColumns);

  push('width', styles.width);
  push('max-width', styles.maxWidth);
  push('min-height', styles.minHeight);
  push('height', styles.height);

  push('padding-top', styles.paddingTop);
  push('padding-right', styles.paddingRight);
  push('padding-bottom', styles.paddingBottom);
  push('padding-left', styles.paddingLeft);

  push('margin-top', styles.marginTop);
  push('margin-right', styles.marginRight);
  push('margin-bottom', styles.marginBottom);
  push('margin-left', styles.marginLeft);

  push('font-size', styles.fontSize);
  push('font-weight', styles.fontWeight);
  push('line-height', styles.lineHeight);
  push('letter-spacing', styles.letterSpacing);
  push('text-align', styles.textAlign);
  push('color', styles.color);

  push('background-color', styles.backgroundColor);
  if (styles.backgroundGradient) {
    push('background-image', styles.backgroundGradient);
  } else if (styles.backgroundImage) {
    const bgUrl = styles.backgroundImage.startsWith('url(')
      ? styles.backgroundImage
      : `url(${styles.backgroundImage})`;
    push('background-image', bgUrl);
    push('background-size', 'cover');
    push('background-position', 'center');
  }

  push('border-radius', styles.borderRadius);
  push('border-width', styles.borderWidth);
  push('border-color', styles.borderColor);
  push('border-style', styles.borderStyle);
  push('box-shadow', styles.boxShadow);
  push('opacity', styles.opacity);
  push('object-fit', styles.objectFit);

  return rules.join(';');
}

interface CompileBuckets {
  baseCss: string[];
  tabletCss: string[];
  mobileCss: string[];
}

function renderNodeHtml(node: BlockNode, doc: PageDocument, buckets: CompileBuckets): string {
  const cls = `ls-${node.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const baseRule = styleMapToCssRules(node.styles.base);
  if (baseRule) buckets.baseCss.push(`.${cls}{${baseRule}}`);

  if (node.styles.tablet && Object.keys(node.styles.tablet).length > 0) {
    const tabRule = styleMapToCssRules(node.styles.tablet);
    if (tabRule) buckets.tabletCss.push(`.${cls}{${tabRule}}`);
  }

  if (node.styles.mobile && Object.keys(node.styles.mobile).length > 0) {
    const mobRule = styleMapToCssRules(node.styles.mobile);
    if (mobRule) buckets.mobileCss.push(`.${cls}{${mobRule}}`);
  }

  if (node.hidden?.desktop) buckets.baseCss.push(`.${cls}{display:none!important}`);
  if (node.hidden?.tablet) buckets.tabletCss.push(`.${cls}{display:none!important}`);
  if (node.hidden?.mobile) buckets.mobileCss.push(`.${cls}{display:none!important}`);

  const childrenHtml = (node.children ?? [])
    .map((child) => renderNodeHtml(child, doc, buckets))
    .join('\n');

  switch (node.type) {
    case 'section': {
      const tag = node.props.tag === 'footer' ? 'footer' : 'section';
      const anchor = node.props.anchorId ? ` id="${escapeHtml(node.props.anchorId)}"` : '';
      return `<${tag}${anchor} class="${cls}">\n${childrenHtml}\n</${tag}>`;
    }
    case 'container':
    case 'columns':
      return `<div class="${cls}">\n${childrenHtml}\n</div>`;

    case 'navbar': {
      const links: Array<{ label: string; href: string }> = Array.isArray(node.props.links)
        ? node.props.links
        : [];
      const linksHtml = links
        .map(
          (l) =>
            `<a href="${escapeHtml(l.href || '#')}" style="color:inherit;text-decoration:none;opacity:.85;font-size:14px;font-weight:500">${escapeHtml(l.label)}</a>`
        )
        .join('');
      return `<header class="${cls}"><div class="ls-nav-inner"><strong style="font-size:18px;font-weight:800">${escapeHtml(node.props.brand || 'Brand')}</strong><nav class="ls-nav-links">${linksHtml}</nav><a href="${escapeHtml(node.props.ctaHref || '#register')}" class="ls-btn" style="background:${escapeHtml(doc.theme.primaryColor)};color:#fff;padding:9px 18px;border-radius:8px;font-size:13px;font-weight:700">${escapeHtml(node.props.ctaLabel || 'Bắt đầu')}</a></div></header>`;
    }

    case 'heading': {
      const level = ['h1', 'h2', 'h3', 'h4'].includes(node.props.level) ? node.props.level : 'h2';
      return `<${level} class="${cls}">${escapeHtml(node.props.text || '')}</${level}>`;
    }

    case 'text':
      return `<p class="${cls}">${escapeHtml(node.props.text || '')}</p>`;

    case 'badge': {
      const align = node.props.align || 'center';
      const justify = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
      return `<div style="display:flex;justify-content:${justify};width:100%"><span class="${cls}" style="display:inline-flex;align-items:center">${escapeHtml(node.props.text || '')}</span></div>`;
    }

    case 'button': {
      const align = node.props.align || 'center';
      const justify = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
      const target = node.props.openInNewTab ? ' target="_blank" rel="noreferrer"' : '';
      return `<div style="display:flex;justify-content:${justify};width:100%"><a href="${escapeHtml(node.props.href || '#')}"${target} class="${cls} ls-btn">${escapeHtml(node.props.label || 'Button')}</a></div>`;
    }

    case 'image':
      return `<img src="${escapeHtml(node.props.src || '')}" alt="${escapeHtml(node.props.alt || '')}" class="${cls}" loading="lazy" style="display:block" />`;

    case 'gallery': {
      const images: Array<{ src: string; caption?: string }> = Array.isArray(node.props.images)
        ? node.props.images
        : [];
      const cols = Number(node.props.columns || 3);
      const cards = images
        .map(
          (img) => `<figure style="margin:0;overflow:hidden;border-radius:16px;border:1px solid #e2e8f0;background:#fff">
  <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.caption || '')}" style="width:100%;height:210px;object-fit:cover;display:block" loading="lazy" />
  ${img.caption ? `<figcaption style="padding:10px 14px;font-size:13px;color:#475569">${escapeHtml(img.caption)}</figcaption>` : ''}
</figure>`
        )
        .join('\n');
      return `<div class="${cls} ls-gallery" style="display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:16px">${cards}</div>`;
    }

    case 'video': {
      const url = String(node.props.url || '');
      if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
        return `<video src="${escapeHtml(url)}" controls class="${cls}" style="display:block"></video>`;
      }
      return `<div class="${cls}" style="overflow:hidden"><iframe src="${escapeHtml(url)}" title="${escapeHtml(node.props.title || 'Video')}" style="width:100%;height:100%;border:0" allowfullscreen></iframe></div>`;
    }

    case 'icon-box':
      return `<div class="${cls}">
  <div class="ls-icon-pill" style="background:${escapeHtml(doc.theme.primaryColor)}1a;color:${escapeHtml(doc.theme.primaryColor)}">✦</div>
  <h4 style="margin:0 0 8px;font-size:18px;font-weight:700;color:#0f172a">${escapeHtml(node.props.title || '')}</h4>
  <p style="margin:0;font-size:14px;line-height:1.6;color:#475569">${escapeHtml(node.props.description || '')}</p>
</div>`;

    case 'testimonial': {
      const stars = '★'.repeat(Math.min(5, Math.max(1, Number(node.props.rating || 5))));
      return `<div class="${cls}">
  <div style="color:#f59e0b;font-size:16px;margin-bottom:10px">${stars}</div>
  <p style="margin:0 0 16px;font-size:14px;line-height:1.65;color:#334155">“${escapeHtml(node.props.quote || '')}”</p>
  <div style="display:flex;align-items:center;gap:12px">
    ${node.props.avatar ? `<img src="${escapeHtml(node.props.avatar)}" alt="${escapeHtml(node.props.author || '')}" style="width:40px;height:40px;border-radius:9999px;object-fit:cover" />` : ''}
    <div>
      <div style="font-size:14px;font-weight:700;color:#0f172a">${escapeHtml(node.props.author || '')}</div>
      <div style="font-size:12px;color:#64748b">${escapeHtml(node.props.role || '')}</div>
    </div>
  </div>
</div>`;
    }

    case 'stats': {
      const items: Array<{ value: string; label: string }> = Array.isArray(node.props.items)
        ? node.props.items
        : [];
      const colsHtml = items
        .map(
          (i) =>
            `<div><div style="font-size:30px;font-weight:800;color:${escapeHtml(doc.theme.primaryColor)}">${escapeHtml(i.value)}</div><div style="margin-top:4px;font-size:13px;opacity:.8">${escapeHtml(i.label)}</div></div>`
        )
        .join('');
      return `<div class="${cls}"><div class="ls-stats-grid">${colsHtml}</div></div>`;
    }

    case 'accordion': {
      const items: Array<{ question: string; answer: string }> = Array.isArray(node.props.items)
        ? node.props.items
        : [];
      const rows = items
        .map(
          (item, i) => `<div class="ls-acc-item${i === 0 ? ' open' : ''}">
  <button type="button" class="ls-acc-btn">${escapeHtml(item.question)}<span>▾</span></button>
  <div class="ls-acc-body">${escapeHtml(item.answer)}</div>
</div>`
        )
        .join('\n');
      return `<div class="${cls} ls-accordion">${rows}</div>`;
    }

    case 'logo-cloud': {
      const logos: string[] = Array.isArray(node.props.logos) ? node.props.logos : [];
      const spans = logos
        .map((l) => `<span style="font-size:16px;font-weight:900;letter-spacing:.08em;opacity:.55">${escapeHtml(l)}</span>`)
        .join('');
      return `<div class="${cls}">
  ${node.props.title ? `<div style="margin-bottom:16px;font-size:11px;font-weight:700;letter-spacing:.12em;opacity:.7">${escapeHtml(node.props.title)}</div>` : ''}
  <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:24px 40px">${spans}</div>
</div>`;
    }

    case 'divider':
      return `<hr class="${cls}" style="border:0" />`;

    case 'spacer':
      return `<div class="${cls}" aria-hidden="true"></div>`;

    case 'countdown': {
      const hours = Number(node.props.hoursFromNow || 24);
      return `<div class="${cls} ls-countdown" data-hours="${hours}">
  <div style="margin-bottom:12px;font-size:14px;font-weight:500;opacity:0.85;text-align:center">${escapeHtml(node.props.label || '')}</div>
  <div class="ls-cd-grid">
    <div class="ls-cd-box"><span data-unit="d">00</span><small>Ngày</small></div>
    <div class="ls-cd-box"><span data-unit="h">00</span><small>Giờ</small></div>
    <div class="ls-cd-box"><span data-unit="m">00</span><small>Phút</small></div>
    <div class="ls-cd-box"><span data-unit="s">00</span><small>Giây</small></div>
  </div>
</div>`;
    }

    case 'form': {
      const fields: Array<{ name: string; label: string; type: string; placeholder?: string; required?: boolean }> =
        Array.isArray(node.props.fields) ? node.props.fields : [];
      const fieldsHtml = fields
        .map(
          (f) => `<div style="margin-bottom:14px;text-align:left">
    <label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px">${escapeHtml(f.label)}${f.required ? ' *' : ''}</label>
    <input name="${escapeHtml(f.name)}" type="${escapeHtml(f.type || 'text')}" placeholder="${escapeHtml(f.placeholder || '')}" ${f.required ? 'required' : ''} class="ls-input" />
  </div>`
        )
        .join('\n');

      return `<div class="${cls}">
  <h3 style="margin:0;font-size:20px;font-weight:700;color:#0f172a">${escapeHtml(node.props.title || '')}</h3>
  <p style="margin:6px 0 20px;font-size:14px;color:#64748b">${escapeHtml(node.props.subtitle || '')}</p>
  <form class="ls-lead-form" data-success="${escapeHtml(node.props.successMessage || 'Đăng ký thành công!')}">
    ${fieldsHtml}
    <button type="submit" class="ls-submit" style="background:${escapeHtml(doc.theme.primaryColor)}">${escapeHtml(node.props.submitText || 'Gửi ngay')}</button>
    <div class="ls-form-msg" style="display:none"></div>
  </form>
</div>`;
    }
  }
}

export function exportPageToHtml(doc: PageDocument): string {
  const buckets: CompileBuckets = { baseCss: [], tabletCss: [], mobileCss: [] };
  const bodyHtml = doc.root.map((node) => renderNodeHtml(node, doc, buckets)).join('\n');
  const fontQuery = encodeURIComponent(doc.theme.fontFamily || 'Be Vietnam Pro').replace(/%20/g, '+');

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(doc.meta.title || doc.name)}</title>
  <meta name="description" content="${escapeHtml(doc.meta.description || '')}" />
  ${doc.meta.ogImage ? `<meta property="og:image" content="${escapeHtml(doc.meta.ogImage)}" />` : ''}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=${fontQuery}:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    *,*::before,*::after{box-sizing:border-box}
    body{margin:0;font-family:'${escapeHtml(doc.theme.fontFamily || 'Be Vietnam Pro')}',system-ui,sans-serif;background:${escapeHtml(doc.theme.backgroundColor)};color:${escapeHtml(doc.theme.textColor)};-webkit-font-smoothing:antialiased}
    img{max-width:100%}
    h1,h2,h3,h4,p{margin:0}
    .ls-nav-inner{max-width:1120px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
    .ls-nav-links{display:flex;gap:24px}
    .ls-btn{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer;transition:opacity .15s,transform .15s}
    .ls-btn:hover{opacity:.92;transform:translateY(-1px)}
    .ls-icon-pill{width:44px;height:44px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-size:18px;font-weight:700;margin-bottom:14px}
    .ls-stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;text-align:center}
    .ls-acc-item{background:#fff;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:10px;overflow:hidden}
    .ls-acc-btn{width:100%;display:flex;justify-content:space-between;align-items:center;padding:16px 20px;background:#fff;border:0;font-size:14px;font-weight:700;color:#0f172a;cursor:pointer;text-align:left}
    .ls-acc-body{display:none;padding:0 20px 16px;font-size:14px;line-height:1.65;color:#475569}
    .ls-acc-item.open .ls-acc-body{display:block}
    .ls-cd-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;text-align:center}
    .ls-cd-box{background:rgba(255,255,255,.12);border-radius:10px;padding:10px 6px}
    .ls-cd-box span{display:block;font-size:24px;font-weight:800;font-variant-numeric:tabular-nums}
    .ls-cd-box small{font-size:11px;text-transform:uppercase;opacity:.75}
    .ls-input{width:100%;padding:10px 14px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;font-size:14px;color:#0f172a;outline:none}
    .ls-input:focus{border-color:${escapeHtml(doc.theme.primaryColor)};background:#fff}
    .ls-submit{width:100%;padding:12px 16px;border:0;border-radius:8px;color:#fff;font-size:14px;font-weight:700;cursor:pointer}
    .ls-form-msg{margin-top:14px;padding:12px;border-radius:8px;background:#ecfdf5;color:#065f46;font-size:14px;font-weight:600;text-align:center}
    ${buckets.baseCss.join('\n    ')}
    @media (max-width: 1024px) {
      ${buckets.tabletCss.join('\n      ')}
    }
    @media (max-width: 640px) {
      .ls-nav-links{display:none}
      .ls-stats-grid{grid-template-columns:repeat(2,1fr)}
      .ls-gallery{grid-template-columns:1fr!important}
      ${buckets.mobileCss.join('\n      ')}
    }
  </style>
</head>
<body>
${bodyHtml}
<script>
  document.querySelectorAll('.ls-acc-btn').forEach(function(btn){
    btn.addEventListener('click', function(){ btn.parentElement.classList.toggle('open'); });
  });
  document.querySelectorAll('.ls-countdown').forEach(function(el){
    var left = Math.max(60, Math.round((Number(el.getAttribute('data-hours')) || 24) * 3600));
    function tick(){
      var d = Math.floor(left / 86400), h = Math.floor((left % 86400) / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
      var pad = function(n){ return String(n).padStart(2,'0'); };
      el.querySelector('[data-unit="d"]').textContent = pad(d);
      el.querySelector('[data-unit="h"]').textContent = pad(h);
      el.querySelector('[data-unit="m"]').textContent = pad(m);
      el.querySelector('[data-unit="s"]').textContent = pad(s);
      if(left > 0) left--;
    }
    tick(); setInterval(tick, 1000);
  });
  document.querySelectorAll('.ls-lead-form').forEach(function(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var msg = form.querySelector('.ls-form-msg');
      msg.textContent = form.getAttribute('data-success') || 'Đăng ký thành công!';
      msg.style.display = 'block';
      form.reset();
    });
  });
</script>
</body>
</html>`;
}

export function exportPageToJson(doc: PageDocument): string {
  return JSON.stringify(doc, null, 2);
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
