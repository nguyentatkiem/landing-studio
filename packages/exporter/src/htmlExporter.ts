import {
  resolveFreeformBox,
  resolvePageSettings,
  type BlockNode,
  type PageDocument,
  type ShapeDividerConfig,
  type StyleProperties,
} from '@landing-studio/core';

function renderShapeDividerHtml(cfg: ShapeDividerConfig | undefined, pos: 'top' | 'bottom'): string {
  if (!cfg || cfg.type === 'none') return '';
  const paths: Record<string, string> = {
    wave: 'M0,48 C240,120 480,0 720,48 C960,96 1200,12 1440,54 L1440,120 L0,120 Z',
    slant: 'M0,110 L1440,10 L1440,120 L0,120 Z',
    curve: 'M0,0 Q720,120 1440,0 L1440,120 L0,120 Z',
    triangle: 'M0,120 L720,12 L1440,120 Z',
  };
  const d = paths[cfg.type];
  if (!d) return '';
  const h = Math.max(20, Math.min(180, Number(cfg.height || 64)));
  const sx = cfg.flip ? -1 : 1;
  const sy = pos === 'top' ? -1 : 1;
  return `<div aria-hidden="true" style="position:absolute;left:0;right:0;${pos}:-1px;height:${h}px;pointer-events:none;z-index:2;line-height:0;overflow:hidden"><svg viewBox="0 0 1440 120" preserveAspectRatio="none" style="width:100%;height:100%;display:block;transform:scale(${sx},${sy})"><path d="${d}" fill="${escapeHtml(cfg.color || '#ffffff')}"/></svg></div>`;
}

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

  const isFreeformSection = node.type === 'section' && node.props.layoutMode === 'freeform';

  const childrenHtml = (node.children ?? [])
    .map((child, idx) => {
      const rendered = renderNodeHtml(child, doc, buckets);
      if (isFreeformSection) {
        const ffCls = `ls-ff-${child.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
        const dBox = resolveFreeformBox(child.freeform, 'desktop', idx);
        const mBox = resolveFreeformBox(child.freeform, 'mobile', idx);
        buckets.baseCss.push(
          `.${ffCls}{position:absolute;left:${dBox.x}px;top:${dBox.y}px;width:${dBox.w}px;height:${dBox.h}px;z-index:${dBox.zIndex ?? idx + 1}${dBox.rotate ? `;transform:rotate(${dBox.rotate}deg)` : ''}}`
        );
        buckets.mobileCss.push(
          `.${ffCls}{left:${mBox.x}px;top:${mBox.y}px;width:${mBox.w}px;height:${mBox.h}px;z-index:${mBox.zIndex ?? idx + 1}${mBox.rotate ? `;transform:rotate(${mBox.rotate}deg)` : ';transform:none'}}`
        );
        return `<div class="${ffCls}">${rendered}</div>`;
      }
      return rendered;
    })
    .join('\n');

  const animAttrs =
    node.animation?.entrance && node.animation.entrance !== 'none'
      ? ` data-ls-anim="${escapeHtml(node.animation.entrance)}" data-ls-dur="${node.animation.durationMs ?? 600}" data-ls-delay="${node.animation.delayMs ?? 0}"`
      : '';
  const attnCls =
    node.animation?.attention && node.animation.attention !== 'none'
      ? ` ls-anim-${escapeHtml(node.animation.attention)}`
      : '';

  switch (node.type) {
    case 'section': {
      const tag = node.props.tag === 'footer' ? 'footer' : 'section';
      const anchor = node.props.anchorId ? ` id="${escapeHtml(node.props.anchorId)}"` : '';
      const overlayHtml =
        node.props.overlayColor && Number(node.props.overlayOpacity ?? 0) > 0
          ? `<div aria-hidden="true" style="position:absolute;inset:0;background:${escapeHtml(node.props.overlayColor)};opacity:${Number(node.props.overlayOpacity)};pointer-events:none;z-index:0"></div>`
          : '';
      const topDiv = renderShapeDividerHtml(node.props.topDivider, 'top');
      const botDiv = renderShapeDividerHtml(node.props.bottomDivider, 'bottom');
      const inner = isFreeformSection
        ? `<div class="ls-ff-stage" style="position:relative;margin:0 auto;max-width:1180px;width:100%;min-height:${escapeHtml(node.styles.base.minHeight || '520px')};z-index:1">\n${childrenHtml}\n</div>`
        : childrenHtml;
      return `<${tag}${anchor} class="${cls}${attnCls}"${animAttrs} style="position:relative;overflow:hidden">\n${overlayHtml}${topDiv}\n${inner}\n${botDiv}\n</${tag}>`;
    }
    case 'container':
    case 'columns':
      return `<div class="${cls}${attnCls}"${animAttrs}>\n${childrenHtml}\n</div>`;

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
      const inner = node.props.richHtml || escapeHtml(node.props.text || '');
      return `<${level} class="${cls}${attnCls}"${animAttrs}>${inner}</${level}>`;
    }

    case 'text': {
      const inner = node.props.richHtml || escapeHtml(node.props.text || '');
      return `<p class="${cls}${attnCls}"${animAttrs}>${inner}</p>`;
    }

    case 'badge': {
      const align = node.props.align || 'center';
      const justify = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
      return `<div style="display:flex;justify-content:${justify};width:100%"><span class="${cls}" style="display:inline-flex;align-items:center">${escapeHtml(node.props.text || '')}</span></div>`;
    }

    case 'button': {
      const align = node.props.align || 'center';
      const justify = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
      const actionType = node.props.actionType || 'link';
      const href =
        actionType === 'phone'
          ? `tel:${String(node.props.href || '').replace(/\s+/g, '')}`
          : actionType === 'zalo'
          ? String(node.props.href || '').startsWith('http')
            ? node.props.href
            : `https://zalo.me/${String(node.props.href || '').replace(/\s+/g, '')}`
          : actionType === 'popup'
          ? '#popup'
          : node.props.href || '#';
      const popupAttr =
        actionType === 'popup' && node.props.popupId
          ? ` data-open-popup="${escapeHtml(node.props.popupId)}"`
          : '';
      const target = node.props.openInNewTab || actionType === 'zalo' ? ' target="_blank" rel="noreferrer"' : '';
      return `<div style="display:flex;justify-content:${justify};width:100%"><a href="${escapeHtml(href)}"${popupAttr}${target} class="${cls}${attnCls} ls-btn"${animAttrs}>${escapeHtml(node.props.label || 'Button')}</a></div>`;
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
  <h4 style="margin:0 0 8px;font-size:18px;font-weight:700;color:inherit">${escapeHtml(node.props.title || '')}</h4>
  <p style="margin:0;font-size:14px;line-height:1.6;color:inherit;opacity:.8">${escapeHtml(node.props.description || '')}</p>
</div>`;

    case 'testimonial': {
      const stars = '★'.repeat(Math.min(5, Math.max(1, Number(node.props.rating || 5))));
      return `<div class="${cls}">
  <div style="color:#f59e0b;font-size:16px;margin-bottom:10px">${stars}</div>
  <p style="margin:0 0 16px;font-size:14px;line-height:1.65;color:inherit;opacity:.88">“${escapeHtml(node.props.quote || '')}”</p>
  <div style="display:flex;align-items:center;gap:12px">
    ${node.props.avatar ? `<img src="${escapeHtml(node.props.avatar)}" alt="${escapeHtml(node.props.author || '')}" style="width:40px;height:40px;border-radius:9999px;object-fit:cover" />` : ''}
    <div>
      <div style="font-size:14px;font-weight:700;color:inherit">${escapeHtml(node.props.author || '')}</div>
      <div style="font-size:12px;color:inherit;opacity:.65">${escapeHtml(node.props.role || '')}</div>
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
      const titleText = node.props.title || node.props.heading;
      const spans = logos
        .map((l) => `<span style="font-size:16px;font-weight:900;letter-spacing:.08em;opacity:.65">${escapeHtml(l)}</span>`)
        .join('');
      return `<div class="${cls}">
  ${titleText ? `<div style="margin-bottom:16px;font-size:11px;font-weight:700;letter-spacing:.12em;opacity:.7">${escapeHtml(titleText)}</div>` : ''}
  <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:24px 40px">${spans}</div>
</div>`;
    }

    case 'sticker': {
      const variant = node.props.variant || 'starburst';
      const border = variant === 'starburst' ? 'border:3px dashed rgba(255,255,255,.6);' : '';
      return `<div class="${cls}${attnCls}"${animAttrs} style="display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;height:100%;text-align:center;line-height:1.1;${border}">
  <span>${escapeHtml(node.props.text || 'GIẢM 50%')}</span>
  ${node.props.subtext ? `<small style="font-size:10px;font-weight:700;margin-top:2px;opacity:.9">${escapeHtml(node.props.subtext)}</small>` : ''}
</div>`;
    }

    case 'shape': {
      const shape = node.props.shape || 'rounded';
      const radius = shape === 'circle' || shape === 'pill' ? '9999px' : shape === 'blob' ? '42% 58% 70% 30% / 45% 45% 55% 55%' : '24px';
      return `<div class="${cls}${attnCls}"${animAttrs} style="width:100%;height:100%;border-radius:${radius}"></div>`;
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

      return `<div class="${cls}${attnCls}"${animAttrs}>
  <h3 style="margin:0;font-size:20px;font-weight:700;color:#0f172a">${escapeHtml(node.props.title || '')}</h3>
  <p style="margin:6px 0 20px;font-size:14px;color:#64748b">${escapeHtml(node.props.subtitle || '')}</p>
  <form class="ls-lead-form" data-success="${escapeHtml(node.props.successMessage || 'Đăng ký thành công!')}">
    ${fieldsHtml}
    <button type="submit" class="ls-submit" style="background:${escapeHtml(doc.theme.primaryColor)}">${escapeHtml(node.props.submitText || 'Gửi ngay')}</button>
    <div class="ls-form-msg" style="display:none"></div>
  </form>
</div>`;
    }

    case 'before-after': {
      const pos = Number(node.props.initialPosition ?? 50);
      return `<div class="${cls} ls-ba-wrap" style="position:relative;overflow:hidden;user-select:none">
  <img src="${escapeHtml(node.props.afterImage || '')}" alt="After" style="width:100%;height:100%;object-fit:cover;display:block" />
  <div class="ls-ba-before" style="position:absolute;inset:0;clip-path:inset(0 ${100 - pos}% 0 0)"><img src="${escapeHtml(node.props.beforeImage || '')}" alt="Before" style="width:100%;height:100%;object-fit:cover;display:block" /></div>
  <span style="position:absolute;top:12px;left:12px;background:rgba(15,23,42,.75);color:#fff;padding:4px 12px;border-radius:9999px;font-size:11px;font-weight:800">${escapeHtml(node.props.beforeLabel || 'TRƯỚC')}</span>
  <span style="position:absolute;top:12px;right:12px;background:rgba(5,150,105,.9);color:#fff;padding:4px 12px;border-radius:9999px;font-size:11px;font-weight:800">${escapeHtml(node.props.afterLabel || 'SAU')}</span>
  <div class="ls-ba-line" style="position:absolute;top:0;bottom:0;left:${pos}%;width:2px;background:#fff;pointer-events:none"></div>
  <input type="range" min="5" max="95" value="${pos}" class="ls-ba-range" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;margin:0" />
</div>`;
    }

    case 'lucky-spin': {
      const prizes: Array<{ label: string; color: string }> = Array.isArray(node.props.prizes) ? node.props.prizes : [];
      const labels = prizes.map((p) => p.label);
      return `<div class="${cls} ls-spin-box" data-prizes="${escapeHtml(JSON.stringify(labels))}" style="text-align:center;color:#fff">
  <p style="margin:0 0 18px;font-size:14px;opacity:.85">${escapeHtml(node.props.subtitle || '')}</p>
  <button type="button" class="ls-spin-btn" style="background:#fbbf24;color:#0f172a;border:0;border-radius:9999px;padding:14px 32px;font-size:15px;font-weight:800;cursor:pointer">🎰 ${escapeHtml(node.props.buttonText || 'QUAY NGAY')}</button>
  <div class="ls-spin-result" style="display:none;margin-top:16px;padding:14px;border-radius:14px;background:#fff;color:#0f172a;font-weight:700"></div>
</div>`;
    }

    case 'shopee-reviews': {
      const revs: Array<{ author: string; rating: number; variant?: string; comment: string; date?: string }> =
        Array.isArray(node.props.reviews) ? node.props.reviews : [];
      const revHtml = revs
        .map(
          (r) => `<div style="padding:14px 0;border-top:1px solid #f1f5f9">
  <div style="display:flex;justify-content:space-between;font-size:13px"><strong>${escapeHtml(r.author)} <span style="color:#059669;font-size:11px">✓ Đã mua</span></strong><span style="color:#f59e0b">${'★'.repeat(r.rating || 5)}</span></div>
  <div style="font-size:11px;color:#94a3b8;margin-top:2px">${escapeHtml(r.date || '')} ${r.variant ? `• ${escapeHtml(r.variant)}` : ''}</div>
  <p style="margin:8px 0 0;font-size:14px;color:#334155;line-height:1.6">${escapeHtml(r.comment)}</p>
</div>`
        )
        .join('\n');
      return `<div class="${cls}">
  <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:14px;padding:16px;text-align:center;margin-bottom:12px">
    <div style="font-size:32px;font-weight:900;color:#e11d48">${Number(node.props.averageRating || 4.9).toFixed(1)} / 5 ★★★★★</div>
    <div style="font-size:12px;color:#64748b">(${Number(node.props.totalReviews || 2486).toLocaleString('vi-VN')} đánh giá xác thực)</div>
  </div>
  ${revHtml}
</div>`;
    }

    case 'video-reels': {
      const items: Array<{ title: string; author: string; views: string; poster: string }> =
        Array.isArray(node.props.items) ? node.props.items : [];
      const cards = items
        .map(
          (it) => `<div style="position:relative;aspect-ratio:9/16;border-radius:16px;overflow:hidden;background:#0f172a">
  <img src="${escapeHtml(it.poster)}" alt="${escapeHtml(it.title)}" style="width:100%;height:100%;object-fit:cover;display:block" loading="lazy" />
  <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(2,6,23,.9),transparent 55%)"></div>
  <div style="position:absolute;top:10px;left:10px;background:rgba(2,6,23,.7);color:#fff;padding:3px 10px;border-radius:9999px;font-size:11px;font-weight:700">▶ ${escapeHtml(it.views)}</div>
  <div style="position:absolute;left:12px;right:12px;bottom:12px;color:#fff"><div style="font-size:11px;color:#fcd34d;font-weight:700">${escapeHtml(it.author)}</div><div style="font-size:13px;font-weight:800">${escapeHtml(it.title)}</div></div>
</div>`
        )
        .join('\n');
      return `<div class="${cls} ls-gallery" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px">${cards}</div>`;
    }

    case 'comparison-table': {
      const rows: Array<{ feature: string; us: boolean; them: boolean }> = Array.isArray(node.props.rows)
        ? node.props.rows
        : [];
      const body = rows
        .map(
          (r) => `<tr style="border-top:1px solid #f1f5f9"><td style="padding:12px 16px;font-size:14px">${escapeHtml(r.feature)}</td><td style="padding:12px;text-align:center;font-weight:800;color:${r.us ? '#059669' : '#e11d48'}">${r.us ? '✓' : '✕'}</td><td style="padding:12px;text-align:center;font-weight:800;color:${r.them ? '#059669' : '#e11d48'}">${r.them ? '✓' : '✕'}</td></tr>`
        )
        .join('\n');
      return `<div class="${cls}" style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;text-align:left"><thead><tr style="background:#f8fafc"><th style="padding:14px 16px">Tiêu chí</th><th style="padding:14px;text-align:center;color:${escapeHtml(doc.theme.primaryColor)}">${escapeHtml(node.props.usTitle || 'Chúng tôi')}</th><th style="padding:14px;text-align:center;color:#64748b">${escapeHtml(node.props.themTitle || 'Thông thường')}</th></tr></thead><tbody>${body}</tbody></table></div>`;
    }

    case 'timeline': {
      const steps: Array<{ step: string; title: string; desc: string }> = Array.isArray(node.props.steps)
        ? node.props.steps
        : [];
      const rows = steps
        .map(
          (s, i) => `<div style="display:flex;gap:16px;padding:18px;border:1px solid #e2e8f0;border-radius:16px;background:#fff;margin-bottom:12px">
  <div style="width:42px;height:42px;border-radius:12px;background:${escapeHtml(doc.theme.primaryColor)};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;flex-shrink:0">${escapeHtml(s.step || `0${i + 1}`)}</div>
  <div><h4 style="margin:0;font-size:16px;font-weight:800;color:#0f172a">${escapeHtml(s.title)}</h4><p style="margin:6px 0 0;font-size:14px;color:#475569;line-height:1.6">${escapeHtml(s.desc)}</p></div>
</div>`
        )
        .join('\n');
      return `<div class="${cls}">${rows}</div>`;
    }

    case 'progress-bar': {
      const cur = Number(node.props.current || 43);
      const tot = Math.max(1, Number(node.props.total || 50));
      const pct = Math.min(100, Math.round((cur / tot) * 100));
      return `<div class="${cls}">
  <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:8px"><span>${escapeHtml(node.props.label || '')}</span><span style="color:#e11d48">${pct}%</span></div>
  <div style="height:12px;border-radius:9999px;background:#ffe4e6;overflow:hidden"><div style="width:${pct}%;height:100%;background:${escapeHtml(node.props.barColor || '#e11d48')}"></div></div>
</div>`;
    }

    case 'tabs': {
      const tabs: Array<{ label: string; title: string; content: string }> = Array.isArray(node.props.tabs)
        ? node.props.tabs
        : [];
      const btns = tabs
        .map(
          (t, i) => `<button type="button" class="ls-tab-btn${i === 0 ? ' active' : ''}" data-tab-idx="${i}" style="padding:8px 16px;border-radius:10px;border:0;font-size:13px;font-weight:700;cursor:pointer">${escapeHtml(t.label)}</button>`
        )
        .join('');
      const panes = tabs
        .map(
          (t, i) => `<div class="ls-tab-pane" data-tab-idx="${i}" style="${i === 0 ? '' : 'display:none;'}padding-top:16px"><h4 style="margin:0;font-size:18px;font-weight:800">${escapeHtml(t.title)}</h4><p style="margin:8px 0 0;font-size:14px;color:#475569;line-height:1.65">${escapeHtml(t.content)}</p></div>`
        )
        .join('');
      return `<div class="${cls} ls-tabs"><div style="display:flex;flex-wrap:wrap;gap:8px;border-bottom:1px solid #e2e8f0;padding-bottom:12px">${btns}</div>${panes}</div>`;
    }

    case 'product-showcase': {
      const imgs: string[] = Array.isArray(node.props.images) ? node.props.images : [];
      const vars: Array<{ name: string; price: number }> = Array.isArray(node.props.variants) ? node.props.variants : [];
      const first = vars[0] || { name: 'Tiêu chuẩn', price: 490000 };
      return `<div class="${cls}" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:24px;align-items:center">
  <img src="${escapeHtml(imgs[0] || '')}" alt="${escapeHtml(node.props.title || '')}" style="width:100%;height:340px;object-fit:cover;border-radius:16px" />
  <div style="text-align:left">
    <h3 style="margin:0;font-size:24px;font-weight:900">${escapeHtml(node.props.title || '')}</h3>
    <div style="margin:12px 0;font-size:28px;font-weight:900;color:${escapeHtml(doc.theme.primaryColor)}">${Number(first.price).toLocaleString('vi-VN')}đ</div>
    <p style="font-size:13px;color:#64748b">${vars.map((v) => escapeHtml(v.name)).join(' • ')}</p>
    <a href="#register" style="display:inline-block;margin-top:16px;padding:12px 24px;border-radius:12px;background:${escapeHtml(doc.theme.primaryColor)};color:#fff;font-weight:800;text-decoration:none">${escapeHtml(node.props.ctaText || 'Đặt mua ngay')}</a>
  </div>
</div>`;
    }

    case 'pricing-toggle': {
      const plans: Array<{ name: string; yearlyPrice: string; desc: string; features: string[]; cta: string; featured?: boolean }> =
        Array.isArray(node.props.plans) ? node.props.plans : [];
      const cards = plans
        .map(
          (p) => `<div style="border-radius:16px;padding:24px;border:1px solid ${p.featured ? escapeHtml(doc.theme.primaryColor) : '#e2e8f0'};background:${p.featured ? '#0f172a' : '#fff'};color:${p.featured ? '#fff' : '#0f172a'};text-align:left">
  <h4 style="margin:0;font-size:18px;font-weight:800">${escapeHtml(p.name)}</h4>
  <div style="margin:12px 0;font-size:28px;font-weight:900">${escapeHtml(p.yearlyPrice)}<small style="font-size:12px;opacity:.7">/tháng</small></div>
  <p style="font-size:13px;opacity:.8">${escapeHtml(p.desc)}</p>
  <ul style="padding-left:16px;font-size:13px;line-height:1.8">${p.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
</div>`
        )
        .join('');
      return `<div class="${cls}" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px">${cards}</div>`;
    }

    case 'order-bump': {
      const addons: Array<{ title: string; price: number }> = Array.isArray(node.props.addons) ? node.props.addons : [];
      return `<div class="${cls}" style="text-align:left">
  <h4 style="margin:0 0 12px;font-size:16px;font-weight:900">${escapeHtml(node.props.heading || '')}</h4>
  ${addons.map((a) => `<div style="padding:8px 0;border-bottom:1px dashed #fcd34d;font-size:13px;display:flex;justify-content:space-between"><span>✓ ${escapeHtml(a.title)}</span><strong>+${Number(a.price).toLocaleString('vi-VN')}đ</strong></div>`).join('')}
</div>`;
    }

    case 'google-map': {
      const embed = escapeHtml(node.props.embedUrl || '');
      return `<div class="${cls}" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;align-items:center">
  <div style="text-align:left">
    <h4 style="margin:0;font-size:20px;font-weight:900">${escapeHtml(node.props.title || '')}</h4>
    <p style="margin:8px 0;font-size:13px;color:#475569">📍 ${escapeHtml(node.props.address || '')}</p>
    <p style="margin:4px 0;font-size:13px;color:#475569">🕒 ${escapeHtml(node.props.hours || '')}</p>
    <p style="margin:4px 0;font-size:14px;font-weight:800">📞 ${escapeHtml(node.props.hotline || '')}</p>
  </div>
  <iframe src="${embed}" style="width:100%;height:260px;border:0;border-radius:14px" loading="lazy"></iframe>
</div>`;
    }

    case 'marquee-ticker': {
      const items: string[] = Array.isArray(node.props.items) ? node.props.items : [];
      return `<div class="${cls}" style="overflow:hidden;white-space:nowrap;padding:12px 16px;font-size:12px;font-weight:800;text-align:center">${items.map((x) => `<span style="margin:0 18px">${escapeHtml(x)}</span>`).join('')}</div>`;
    }

    case 'vn-checkout': {
      return `<div class="${cls}" style="text-align:left">
  <h3 style="margin:0;font-size:22px;font-weight:900;text-align:center">${escapeHtml(node.props.heading || 'Đặt Hàng Nhanh Toàn Quốc')}</h3>
  <p style="margin:6px 0 18px;font-size:13px;color:#64748b;text-align:center">${escapeHtml(node.props.subtitle || '')}</p>
  <form class="ls-lead-form" data-success="Đặt hàng thành công! Shop sẽ gọi xác nhận ngay.">
    <input name="fullName" required placeholder="Họ và tên *" class="ls-input" style="margin-bottom:10px" />
    <input name="phone" type="tel" required placeholder="Số điện thoại Việt Nam *" class="ls-input" style="margin-bottom:10px" />
    <input name="address" required placeholder="Địa chỉ nhận hàng (Số nhà, Phường/Xã, Quận/Huyện, Tỉnh/TP) *" class="ls-input" style="margin-bottom:14px" />
    <button type="submit" class="ls-submit" style="background:${escapeHtml(doc.theme.primaryColor)}">${escapeHtml(node.props.submitText || 'Hoàn tất đặt hàng ngay')}</button>
    <div class="ls-form-msg" style="display:none"></div>
  </form>
</div>`;
    }

    case 'quiz-funnel': {
      return `<div class="${cls}" style="text-align:left">
  <h3 style="margin:0 0 14px;font-size:22px;font-weight:900;text-align:center">${escapeHtml(node.props.heading || 'Khảo sát nhanh')}</h3>
  <form class="ls-lead-form" data-success="${escapeHtml(node.props.successMessage || 'Cảm ơn bạn đã hoàn thành khảo sát!')}">
    <input name="fullName" required placeholder="Họ và tên *" class="ls-input" style="margin-bottom:10px" />
    <input name="phone" type="tel" required placeholder="Số điện thoại Zalo *" class="ls-input" style="margin-bottom:14px" />
    <button type="submit" class="ls-submit" style="background:${escapeHtml(doc.theme.primaryColor)}">${escapeHtml(node.props.submitText || 'Nhận kết quả ngay')}</button>
    <div class="ls-form-msg" style="display:none"></div>
  </form>
</div>`;
    }

    case 'booking-calendar': {
      const slots: string[] = Array.isArray(node.props.timeSlots) ? node.props.timeSlots : ['09:00', '14:00', '17:00'];
      const slotOpts = slots.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');
      return `<div class="${cls}" style="text-align:left">
  <h3 style="margin:0 0 8px;font-size:22px;font-weight:900;text-align:center">${escapeHtml(node.props.heading || 'Đặt lịch hẹn trực tuyến')}</h3>
  <p style="margin:0 0 16px;font-size:13px;opacity:.75;text-align:center">${escapeHtml(node.props.subtitle || '')}</p>
  <form class="ls-lead-form" data-success="${escapeHtml(node.props.successMessage || 'Đặt lịch hẹn thành công!')}">
    <input name="bookingDate" type="date" required class="ls-input" style="margin-bottom:10px" />
    <select name="bookingTime" class="ls-input" style="margin-bottom:10px">${slotOpts}</select>
    <input name="fullName" required placeholder="Họ và tên *" class="ls-input" style="margin-bottom:10px" />
    <input name="phone" type="tel" required placeholder="Số điện thoại / Zalo *" class="ls-input" style="margin-bottom:14px" />
    <button type="submit" class="ls-submit" style="background:${escapeHtml(doc.theme.primaryColor)}">${escapeHtml(node.props.submitText || 'Xác nhận đặt lịch hẹn')}</button>
    <div class="ls-form-msg" style="display:none"></div>
  </form>
</div>`;
    }
  }
}

function buildTrackingHeadSnippets(doc: PageDocument): string {
  const { tracking } = resolvePageSettings(doc);
  const parts: string[] = [];

  if (doc.meta.canonicalUrl) {
    parts.push(`<link rel="canonical" href="${escapeHtml(doc.meta.canonicalUrl)}" />`);
  }
  if (doc.meta.noIndex) {
    parts.push(`<meta name="robots" content="noindex, nofollow" />`);
  }
  if (doc.meta.schemaType && doc.meta.schemaType !== 'none') {
    const schema = {
      '@context': 'https://schema.org',
      '@type': doc.meta.schemaType,
      name: doc.meta.title || doc.name,
      description: doc.meta.description || '',
      ...(doc.meta.ogImage ? { image: doc.meta.ogImage } : {}),
    };
    parts.push(`<script type="application/ld+json">${JSON.stringify(schema)}</script>`);
  }
  if (tracking.gtmId?.trim()) {
    const id = escapeHtml(tracking.gtmId.trim());
    parts.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');</script>`
    );
  }
  if (tracking.ga4Id?.trim()) {
    const id = escapeHtml(tracking.ga4Id.trim());
    parts.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');</script>`
    );
  }
  if (tracking.metaPixelId?.trim()) {
    const id = escapeHtml(tracking.metaPixelId.trim());
    parts.push(
      `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${id}');fbq('track','PageView');</script>`
    );
  }
  if (tracking.tiktokPixelId?.trim()) {
    const id = escapeHtml(tracking.tiktokPixelId.trim());
    parts.push(
      `<script>!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=['page','track','identify','instances','debug','on','off','once','ready','alias','group','enableCookie'];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var i='https://analytics.tiktok.com/i18n/pixel/events.js';var n=d.createElement('script');n.type='text/javascript';n.async=!0;n.src=i+'?sdkid='+e+'&lib='+t;var a=d.getElementsByTagName('script')[0];a.parentNode.insertBefore(n,a)};ttq.load('${id}');ttq.page();}(window,document,'ttq');</script>`
    );
  }
  if (tracking.headScript?.trim()) {
    parts.push(tracking.headScript.trim());
  }
  return parts.join('\n  ');
}

function buildWidgetsHtml(doc: PageDocument): { html: string; js: string } {
  const { widgets } = resolvePageSettings(doc);
  const htmlParts: string[] = [];
  const jsParts: string[] = [];

  if (widgets.stickyBar.enabled) {
    const sb = widgets.stickyBar;
    const pos = sb.position === 'bottom' ? 'bottom:0' : 'top:0';
    htmlParts.push(`<div id="ls-sticky-bar" style="position:fixed;${pos};left:0;right:0;z-index:999;background:${escapeHtml(sb.backgroundColor)};color:${escapeHtml(sb.textColor)};padding:10px 36px;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;font-size:13px;font-weight:600;box-shadow:0 4px 14px rgba(0,0,0,.15)">
  <span>${escapeHtml(sb.text)}</span>
  ${sb.buttonLabel ? `<a href="${escapeHtml(sb.buttonHref || '#register')}" style="background:#fff;color:#0f172a;padding:5px 14px;border-radius:9999px;font-size:12px;font-weight:700;text-decoration:none">${escapeHtml(sb.buttonLabel)}</a>` : ''}
  <button type="button" onclick="document.getElementById('ls-sticky-bar').remove()" style="position:absolute;right:12px;background:none;border:0;color:inherit;font-size:16px;cursor:pointer">✕</button>
</div>`);
  }

  if (widgets.floatingCta.enabled) {
    const fc = widgets.floatingCta;
    const side = fc.position === 'left' ? 'left:16px' : 'right:16px';
    const btns: string[] = [];
    if (fc.phone) {
      btns.push(`<a href="tel:${escapeHtml(fc.phone.replace(/\s+/g, ''))}" title="Gọi ngay" style="width:48px;height:48px;border-radius:9999px;background:#10b981;color:#fff;display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:20px;box-shadow:0 8px 20px rgba(16,185,129,.4)">📞</a>`);
    }
    if (fc.zalo) {
      const zHref = fc.zalo.startsWith('http') ? fc.zalo : `https://zalo.me/${fc.zalo.replace(/\s+/g, '')}`;
      btns.push(`<a href="${escapeHtml(zHref)}" target="_blank" rel="noreferrer" title="Chat Zalo" style="width:48px;height:48px;border-radius:9999px;background:#2563eb;color:#fff;display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:12px;font-weight:900;box-shadow:0 8px 20px rgba(37,99,235,.4)">Zalo</a>`);
    }
    if (fc.messenger) {
      btns.push(`<a href="${escapeHtml(fc.messenger)}" target="_blank" rel="noreferrer" title="Messenger" style="width:48px;height:48px;border-radius:9999px;background:linear-gradient(45deg,#2563eb,#d946ef);color:#fff;display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:20px;box-shadow:0 8px 20px rgba(217,70,239,.35)">💬</a>`);
    }
    if (btns.length > 0) {
      htmlParts.push(`<div style="position:fixed;bottom:24px;${side};z-index:998;display:flex;flex-direction:column;gap:10px">${btns.join('')}</div>`);
    }
  }

  if (widgets.popup.enabled) {
    const p = widgets.popup;
    htmlParts.push(`<div id="ls-popup" style="display:none;position:fixed;inset:0;z-index:1000;background:rgba(15,23,42,.72);align-items:center;justify-content:center;padding:16px">
  <div style="position:relative;max-width:440px;width:100%;background:#fff;border-radius:22px;overflow:hidden;text-align:center;box-shadow:0 24px 48px rgba(0,0,0,.3)">
    <button type="button" onclick="document.getElementById('ls-popup').style.display='none'" style="position:absolute;top:12px;right:12px;width:32px;height:32px;border-radius:9999px;border:0;background:rgba(15,23,42,.65);color:#fff;cursor:pointer">✕</button>
    ${p.imageUrl ? `<img src="${escapeHtml(p.imageUrl)}" alt="" style="width:100%;height:175px;object-fit:cover;display:block" />` : ''}
    <div style="padding:24px">
      ${p.badgeText ? `<span style="display:inline-block;padding:4px 12px;border-radius:9999px;background:${escapeHtml(doc.theme.primaryColor)}18;color:${escapeHtml(doc.theme.primaryColor)};font-size:12px;font-weight:700">${escapeHtml(p.badgeText)}</span>` : ''}
      <h3 style="margin:12px 0 8px;font-size:22px;font-weight:800;color:#0f172a">${escapeHtml(p.title)}</h3>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#475569">${escapeHtml(p.description)}</p>
      <a href="${escapeHtml(p.ctaHref || '#register')}" onclick="document.getElementById('ls-popup').style.display='none'" style="display:block;padding:12px 20px;border-radius:12px;background:${escapeHtml(doc.theme.primaryColor)};color:#fff;font-size:14px;font-weight:700;text-decoration:none">${escapeHtml(p.ctaLabel || 'Nhận ưu đãi')}</a>
    </div>
  </div>
</div>`);

    jsParts.push(`(function(){
  var shown=false, el=document.getElementById('ls-popup'); if(!el) return;
  function show(){ if(shown) return; shown=true; el.style.display='flex'; }
  var trigger=${JSON.stringify(p.trigger)};
  if(trigger==='delay'){ setTimeout(show, ${Math.max(1, Number(p.delaySeconds || 6)) * 1000}); }
  else if(trigger==='exit'){ document.addEventListener('mouseleave', function(e){ if(e.clientY<=12) show(); }); }
  else if(trigger==='scroll'){ window.addEventListener('scroll', function(){ var h=document.documentElement.scrollHeight-window.innerHeight; if(h>0 && window.scrollY/h>=0.45) show(); }, {passive:true}); }
})();`);
  }

  if (widgets.socialProof.enabled && widgets.socialProof.items?.length > 0) {
    const sp = widgets.socialProof;
    const side = widgets.floatingCta.position === 'left' ? 'right:16px' : 'left:16px';
    htmlParts.push(`<div id="ls-social-proof" style="display:none;position:fixed;bottom:20px;${side};z-index:997;max-width:300px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:12px 16px;box-shadow:0 12px 30px rgba(15,23,42,.15);font-size:12px">
  <div id="ls-sp-name" style="font-weight:700;color:#0f172a"></div>
  <div id="ls-sp-action" style="color:#475569;margin-top:2px"></div>
  <div id="ls-sp-time" style="color:#10b981;font-size:11px;margin-top:2px"></div>
</div>`);
    jsParts.push(`(function(){
  var items=${JSON.stringify(sp.items)}, idx=0, box=document.getElementById('ls-social-proof');
  if(!box || !items.length) return;
  function render(){
    var it=items[idx % items.length]; idx++;
    document.getElementById('ls-sp-name').textContent=it.name+' ('+it.location+')';
    document.getElementById('ls-sp-action').textContent=it.action;
    document.getElementById('ls-sp-time').textContent=it.timeAgo;
    box.style.display='block';
  }
  setTimeout(function(){ render(); setInterval(render, ${Math.max(4, Number(sp.intervalSeconds || 8)) * 1000}); }, 2500);
})();`);
  }

  return { html: htmlParts.join('\n'), js: jsParts.join('\n') };
}

export function exportPageToHtml(doc: PageDocument): string {
  const buckets: CompileBuckets = { baseCss: [], tabletCss: [], mobileCss: [] };
  const bodyHtml = doc.root.map((node) => renderNodeHtml(node, doc, buckets)).join('\n');
  const fontQuery = encodeURIComponent(doc.theme.fontFamily || 'Be Vietnam Pro').replace(/%20/g, '+');
  const headExtras = buildTrackingHeadSnippets(doc);
  const widgets = buildWidgetsHtml(doc);
  const { tracking } = resolvePageSettings(doc);

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(doc.meta.title || doc.name)}</title>
  <meta name="description" content="${escapeHtml(doc.meta.description || '')}" />
  <meta property="og:title" content="${escapeHtml(doc.meta.title || doc.name)}" />
  <meta property="og:description" content="${escapeHtml(doc.meta.description || '')}" />
  ${doc.meta.ogImage ? `<meta property="og:image" content="${escapeHtml(doc.meta.ogImage)}" />` : ''}
  ${headExtras}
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
    @keyframes lsPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}
    @keyframes lsBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
    @keyframes lsShake{0%,80%,100%{transform:translateX(0)}84%{transform:translateX(-4px)}88%{transform:translateX(4px)}92%{transform:translateX(-3px)}96%{transform:translateX(3px)}}
    .ls-anim-pulse{animation:lsPulse 2s ease-in-out infinite}
    .ls-anim-bounce{animation:lsBounce 1.8s ease-in-out infinite}
    .ls-anim-shake{animation:lsShake 3.2s ease-in-out infinite}
    .ls-anim-shine{position:relative;overflow:hidden}
    .ls-anim-shine::after{content:'';position:absolute;top:0;left:-80%;width:55%;height:100%;background:linear-gradient(120deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-20deg);animation:lsShine 3s ease-in-out infinite}
    @keyframes lsShine{0%,60%{left:-80%}100%{left:140%}}
    [data-ls-anim]{opacity:0;transition:opacity .6s cubic-bezier(.22,1,.36,1),transform .6s cubic-bezier(.22,1,.36,1)}
    [data-ls-anim="fade-up"]{transform:translateY(28px)}
    [data-ls-anim="fade-down"]{transform:translateY(-28px)}
    [data-ls-anim="fade-left"]{transform:translateX(32px)}
    [data-ls-anim="fade-right"]{transform:translateX(-32px)}
    [data-ls-anim="zoom-in"]{transform:scale(.9)}
    [data-ls-anim="flip-up"]{transform:perspective(600px) rotateX(18deg) translateY(18px)}
    [data-ls-anim].ls-in{opacity:1;transform:none}
    ${buckets.baseCss.join('\n    ')}
    @media (max-width: 1024px) {
      ${buckets.tabletCss.join('\n      ')}
    }
    @media (max-width: 640px) {
      .ls-nav-links{display:none}
      .ls-stats-grid{grid-template-columns:repeat(2,1fr)}
      .ls-gallery{grid-template-columns:1fr!important}
      .ls-ff-stage{max-width:390px!important}
      ${buckets.mobileCss.join('\n      ')}
    }
  </style>
</head>
<body>
${bodyHtml}
${widgets.html}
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
      if(typeof window.fbq==='function') window.fbq('track','Lead');
      if(typeof window.gtag==='function') window.gtag('event','generate_lead');
      if(window.ttq && typeof window.ttq.track==='function') window.ttq.track('SubmitForm');
      form.reset();
    });
  });
  ${widgets.js}
  document.querySelectorAll('.ls-ba-wrap').forEach(function(w){
    var range=w.querySelector('.ls-ba-range'), before=w.querySelector('.ls-ba-before'), line=w.querySelector('.ls-ba-line');
    if(!range) return;
    range.addEventListener('input', function(){ var v=range.value; before.style.clipPath='inset(0 '+(100-v)+'% 0 0)'; line.style.left=v+'%'; });
  });
  document.querySelectorAll('.ls-tabs').forEach(function(box){
    var btns=box.querySelectorAll('.ls-tab-btn'), panes=box.querySelectorAll('.ls-tab-pane');
    btns.forEach(function(btn){
      btn.addEventListener('click', function(){
        var idx=btn.getAttribute('data-tab-idx');
        btns.forEach(function(b){ b.classList.toggle('active', b===btn); });
        panes.forEach(function(p){ p.style.display = p.getAttribute('data-tab-idx')===idx ? 'block' : 'none'; });
      });
    });
  });
  document.querySelectorAll('.ls-spin-box').forEach(function(box){
    var btn=box.querySelector('.ls-spin-btn'), res=box.querySelector('.ls-spin-result');
    var prizes=[]; try{ prizes=JSON.parse(box.getAttribute('data-prizes')||'[]'); }catch(e){}
    if(!btn || !prizes.length) return;
    btn.addEventListener('click', function(){
      btn.disabled=true; btn.textContent='Đang quay...';
      setTimeout(function(){
        var win=prizes[Math.floor(Math.random()*prizes.length)];
        res.textContent='🎉 Chúc mừng bạn trúng thưởng: '+win+'!';
        res.style.display='block'; btn.textContent='Đã quay';
      }, 1400);
    });
  });
  (function(){
    var nodes=document.querySelectorAll('[data-ls-anim]');
    if(!nodes.length) return;
    if(!('IntersectionObserver' in window)){ nodes.forEach(function(n){n.classList.add('ls-in');}); return; }
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          var el=e.target;
          el.style.transitionDuration=(el.getAttribute('data-ls-dur')||'600')+'ms';
          el.style.transitionDelay=(el.getAttribute('data-ls-delay')||'0')+'ms';
          el.classList.add('ls-in');
          io.unobserve(el);
        }
      });
    },{threshold:0.12});
    nodes.forEach(function(n){io.observe(n);});
  })();
</script>
${tracking.bodyScript?.trim() || ''}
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
