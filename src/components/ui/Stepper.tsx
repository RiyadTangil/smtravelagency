'use client';

import React from 'react';

export interface NumberStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (val: number) => void;
  formatValue?: (val: number) => string;
  decreaseLabel?: string;
  increaseLabel?: string;
}

export function NumberStepper({
  value,
  min = 1,
  max = 30,
  onChange,
  formatValue,
  decreaseLabel = 'Decrease',
  increaseLabel = 'Increase',
}: NumberStepperProps) {
  return (
    <div className="flex h-10.5 items-center justify-between rounded-10 border border-input bg-white px-2">
      <button
        type="button"
        aria-label={decreaseLabel}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="flex size-7 cursor-pointer items-center justify-center rounded-8 border-0 bg-paper-alt font-display text-16 font-bold text-ink transition hover:bg-orange-tint hover:text-orange-deep disabled:cursor-not-allowed disabled:opacity-40"
      >
        −
      </button>
      <span className="px-2 font-display text-15 font-bold text-ink tabular-nums">
        {formatValue ? formatValue(value) : value}
      </span>
      <button
        type="button"
        aria-label={increaseLabel}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="flex size-7 cursor-pointer items-center justify-center rounded-8 border-0 bg-paper-alt font-display text-16 font-bold text-ink transition hover:bg-orange-tint hover:text-orange-deep disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}
