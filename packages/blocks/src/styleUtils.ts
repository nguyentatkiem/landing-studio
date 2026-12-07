import type React from 'react';
import type { StyleProperties } from '@landing-studio/core';

export function isDarkColor(color?: string): boolean {
  if (!color || typeof color !== 'string') return false;
  const trimmed = color.trim().toLowerCase();
  const hexMatch = trimmed.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (!hexMatch) return false;
  let hex = hexMatch[1];
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  // Relative perceived luminance (0..255)
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance < 115;
}

export function stylePropertiesToCss(styles: StyleProperties): React.CSSProperties {
  const css: React.CSSProperties = {};

  if (styles.display) css.display = styles.display as React.CSSProperties['display'];
  if (styles.flexDirection) css.flexDirection = styles.flexDirection;
  if (styles.justifyContent) css.justifyContent = styles.justifyContent;
  if (styles.alignItems) css.alignItems = styles.alignItems;
  if (styles.gap) css.gap = styles.gap;
  if (styles.gridTemplateColumns) css.gridTemplateColumns = styles.gridTemplateColumns;

  if (styles.width) css.width = styles.width;
  if (styles.maxWidth) css.maxWidth = styles.maxWidth;
  if (styles.minHeight) css.minHeight = styles.minHeight;
  if (styles.height) css.height = styles.height;

  if (styles.paddingTop) css.paddingTop = styles.paddingTop;
  if (styles.paddingRight) css.paddingRight = styles.paddingRight;
  if (styles.paddingBottom) css.paddingBottom = styles.paddingBottom;
  if (styles.paddingLeft) css.paddingLeft = styles.paddingLeft;

  if (styles.marginTop) css.marginTop = styles.marginTop;
  if (styles.marginRight) css.marginRight = styles.marginRight;
  if (styles.marginBottom) css.marginBottom = styles.marginBottom;
  if (styles.marginLeft) css.marginLeft = styles.marginLeft;

  if (styles.fontSize) css.fontSize = styles.fontSize;
  if (styles.fontWeight) css.fontWeight = styles.fontWeight as React.CSSProperties['fontWeight'];
  if (styles.lineHeight) css.lineHeight = styles.lineHeight;
  if (styles.letterSpacing) css.letterSpacing = styles.letterSpacing;
  if (styles.textAlign) css.textAlign = styles.textAlign;
  if (styles.color) css.color = styles.color;

  if (styles.backgroundColor) css.backgroundColor = styles.backgroundColor;
  if (styles.backgroundGradient) {
    css.backgroundImage = styles.backgroundGradient;
  } else if (styles.backgroundImage) {
    css.backgroundImage = styles.backgroundImage.startsWith('url(')
      ? styles.backgroundImage
      : `url(${styles.backgroundImage})`;
    css.backgroundSize = 'cover';
    css.backgroundPosition = 'center';
  }

  if (styles.borderRadius) css.borderRadius = styles.borderRadius;
  if (styles.borderWidth) css.borderWidth = styles.borderWidth;
  if (styles.borderColor) css.borderColor = styles.borderColor;
  if (styles.borderStyle) css.borderStyle = styles.borderStyle as React.CSSProperties['borderStyle'];
  if (styles.boxShadow) css.boxShadow = styles.boxShadow;
  if (styles.opacity) css.opacity = Number(styles.opacity);
  if (styles.objectFit) css.objectFit = styles.objectFit;

  return css;
}
