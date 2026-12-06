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
    .ls-btn{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer;transition:opacity .15s,transform .15s}
    .ls-btn:hover{opacity:.92;transform:translateY(-1px)}
    .ls-icon-pill{width:44px;height:44px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-size:18px;font-weight:700;margin-bottom:14px}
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
      ${buckets.mobileCss.join('\n      ')}
    }
  </style>
</head>
<body>
${bodyHtml}
<script>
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
