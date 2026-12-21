'use client';

import React from 'react';

export interface TabOption<T extends string = string> {
  key: T;
  label: string;
  badge?: number | string;
  icon?: React.ReactNode;
}

export interface TabsProps<T extends string> {
  items: ReadonlyArray<TabOption<string>>;
  activeKey: T;
  onChange: (key: NoInfer<T>) => void;
  ariaLabel?: string;
  variant?: 'pills' | 'underline';
  className?: string;
}

export function Tabs<T extends string>({
  items,
  activeKey,
  onChange,
  ariaLabel,
  variant = 'pills',
  className = '',
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`flex flex-wrap gap-2 ${
        variant === 'underline' ? 'border-b border-hairline pb-0' : ''
      } ${className}`}
    >
      {items.map((item) => {
        const active = item.key === activeKey;
        const cls =
          variant === 'underline'
            ? `cursor-pointer border-b-2 px-3.5 py-2.5 text-14 font-semibold transition ${
                active
                  ? 'border-orange-deep text-orange-deep'
                  : 'border-transparent text-muted hover:text-ink'
              }`
            : `inline-flex cursor-pointer items-center gap-1.5 rounded-pill border-chip px-4 py-2 text-13.5 font-semibold transition-colors ${
                active
                  ? 'border-blue bg-blue text-white'
                  : 'border-input bg-white text-ink-deep hover:border-orange hover:text-orange'
              }`;

        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.key as T)}
            className={cls}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={`rounded-pill px-1.75 py-0.25 text-11 font-bold ${
                  active ? 'bg-white/20 text-white' : 'bg-paper-alt text-muted'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
