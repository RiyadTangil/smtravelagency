import React from 'react';

export interface ProgressBarProps {
  value: number;
  max: number;
  tone?: 'orange' | 'blueOrange' | 'green';
  darkTrack?: boolean;
  ariaLabel?: string;
}

export function ProgressBar({
  value,
  max,
  tone = 'orange',
  darkTrack = false,
  ariaLabel,
}: ProgressBarProps) {
  const safeMax = Math.max(1, max);
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  const fillCls =
    tone === 'blueOrange'
      ? 'bg-linear-to-r/srgb from-blue to-orange-bright'
      : tone === 'green'
      ? 'bg-green'
      : 'bg-linear-to-r from-orange to-orange-deep';

  return (
    <span
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={value}
      aria-label={ariaLabel}
      className={`block h-2 overflow-hidden rounded-pill ${
        darkTrack ? 'bg-white/20' : 'bg-hairline'
      }`}
    >
      <span
        className={`block h-full rounded-pill transition-all duration-300 ${fillCls}`}
        style={{ width: `${pct}%` }}
      />
    </span>
  );
}
