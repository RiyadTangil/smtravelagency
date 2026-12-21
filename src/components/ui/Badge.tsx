import React from 'react';

export type BadgeTone =
  | 'orange'
  | 'orangeTint'
  | 'blue'
  | 'blueTint'
  | 'green'
  | 'greenTint'
  | 'redTint'
  | 'amberTint'
  | 'neutral'
  | 'darkGlass';

const TONE_CLASSES: Record<BadgeTone, string> = {
  orange: 'bg-orange-deep text-white',
  orangeTint: 'bg-orange-tint text-orange-deep',
  blue: 'bg-blue text-white',
  blueTint: 'bg-blue-tint text-blue',
  green: 'bg-green text-white',
  greenTint: 'bg-green-tint text-green-deep',
  redTint: 'bg-red-tint text-red',
  amberTint: 'bg-orange-panel border border-orange-line text-amber',
  neutral: 'bg-paper-alt text-ink border border-hairline',
  darkGlass: 'bg-black/55 text-white backdrop-blur-xs',
};

export interface BadgeProps {
  tone?: BadgeTone;
  uppercase?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Badge({
  tone = 'neutral',
  uppercase = false,
  className = '',
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill px-2.75 py-1 font-display text-12 font-bold ${
        uppercase ? 'tracking-caps uppercase' : ''
      } ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
