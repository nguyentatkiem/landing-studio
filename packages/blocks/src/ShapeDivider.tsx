import React from 'react';
import type { ShapeDividerConfig, ShapeDividerType } from '@landing-studio/core';

export function getShapeDividerPath(type: ShapeDividerType): string {
  switch (type) {
    case 'wave':
      return 'M0,48 C240,120 480,0 720,48 C960,96 1200,12 1440,54 L1440,120 L0,120 Z';
    case 'slant':
      return 'M0,110 L1440,10 L1440,120 L0,120 Z';
    case 'curve':
      return 'M0,0 Q720,120 1440,0 L1440,120 L0,120 Z';
    case 'triangle':
      return 'M0,120 L720,12 L1440,120 Z';
    default:
      return '';
  }
}

export const ShapeDivider: React.FC<{
  config?: ShapeDividerConfig;
  position: 'top' | 'bottom';
}> = ({ config, position }) => {
  if (!config || config.type === 'none') return null;
  const path = getShapeDividerPath(config.type);
  if (!path) return null;

  const isTop = position === 'top';
  const height = Math.max(20, Math.min(180, Number(config.height || 64)));
  const scaleX = config.flip ? -1 : 1;
  const scaleY = isTop ? -1 : 1;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        [isTop ? 'top' : 'bottom']: -1,
        height: `${height}px`,
        pointerEvents: 'none',
        zIndex: 2,
        lineHeight: 0,
        overflow: 'hidden',
      }}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          transform: `scale(${scaleX}, ${scaleY})`,
        }}
      >
        <path d={path} fill={config.color || '#ffffff'} />
      </svg>
    </div>
  );
};
