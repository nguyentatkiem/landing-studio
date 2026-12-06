import React, { useEffect, useRef, useState } from 'react';
import type { BlockAnimation } from '@landing-studio/core';

interface AnimationWrapperProps {
  animation?: BlockAnimation;
  enabled: boolean;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

function getHiddenTransform(entrance: BlockAnimation['entrance']): string {
  switch (entrance) {
    case 'fade-up':
      return 'translate3d(0, 28px, 0)';
    case 'fade-down':
      return 'translate3d(0, -28px, 0)';
    case 'fade-left':
      return 'translate3d(32px, 0, 0)';
    case 'fade-right':
      return 'translate3d(-32px, 0, 0)';
    case 'zoom-in':
      return 'scale(0.9)';
    case 'flip-up':
      return 'perspective(600px) rotateX(18deg) translate3d(0, 18px, 0)';
    default:
      return 'none';
  }
}

export const AnimationWrapper: React.FC<AnimationWrapperProps> = ({
  animation,
  enabled,
  children,
  className,
  style,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const hasEntrance = enabled && Boolean(animation?.entrance && animation.entrance !== 'none');
  const [visible, setVisible] = useState(!hasEntrance);

  useEffect(() => {
    if (!hasEntrance) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasEntrance, animation?.entrance]);

  const attentionClass =
    enabled && animation?.attention && animation.attention !== 'none'
      ? `ls-anim-${animation.attention}`
      : '';

  const duration = animation?.durationMs ?? 600;
  const delay = animation?.delayMs ?? 0;

  const animStyle: React.CSSProperties = hasEntrance
    ? {
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : getHiddenTransform(animation!.entrance),
        transition: `opacity ${duration}ms cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform ${duration}ms cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
        ...style,
      }
    : { ...style };

  return (
    <div ref={ref} style={animStyle} className={`${attentionClass} ${className || ''}`.trim()}>
      {children}
    </div>
  );
};
