'use client';

import React from 'react';

export interface SlideArrowProps {
  direction: 'left' | 'right';
  label?: string;
  onClick: () => void;
  size?: 'sm' | 'md';
}

export function SlideArrow({
  direction,
  label,
  onClick,
  size = 'md',
}: SlideArrowProps) {
  const isLeft = direction === 'left';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label || (isLeft ? 'Previous' : 'Next')}
      className={`absolute top-1/2 z-10 flex ${
        size === 'sm' ? 'size-9 text-18' : 'size-10 text-22'
      } -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-scrim/60 leading-none text-white backdrop-blur-xs transition hover:bg-orange-deep ${
        isLeft ? 'left-3' : 'right-3'
      }`}
    >
      <span aria-hidden="true">{isLeft ? '‹' : '›'}</span>
    </button>
  );
}
