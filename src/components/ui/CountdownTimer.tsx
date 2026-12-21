'use client';

import React, { useEffect, useState } from 'react';
import { toBanglaDigits } from '@/lib/format';

export interface CountdownTimerProps {
  departsOn?: string;
  targetIso?: string;
  locale?: 'bn' | 'en';
  labels?: {
    days?: string;
    hours?: string;
    minutes?: string;
    timerLabel?: string;
  };
  tone?: 'dark' | 'light';
}

export function CountdownTimer({
  departsOn,
  targetIso,
  locale = 'en',
  labels,
  tone = 'dark',
}: CountdownTimerProps) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const iso = targetIso || (departsOn ? `${departsOn}T00:00:00+06:00` : '');
  const target = iso ? Date.parse(iso) : 0;
  const diff = now !== null && target ? Math.max(0, target - now) : 0;

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const fmt = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));

  const boxCls =
    tone === 'dark'
      ? 'bg-white/12 text-white ring-1 ring-white/20'
      : 'bg-white text-ink ring-1 ring-hairline';

  const items: [number, string][] = [
    [days, labels?.days || (locale === 'bn' ? 'দিন' : 'days')],
    [hours, labels?.hours || (locale === 'bn' ? 'ঘণ্টা' : 'hours')],
    [minutes, labels?.minutes || (locale === 'bn' ? 'মিনিট' : 'minutes')],
  ];

  return (
    <div
      role="timer"
      aria-label={labels?.timerLabel || 'Time left to departure'}
      className="flex flex-wrap gap-2.5"
      data-testid="tour-countdown"
    >
      {items.map(([val, label]) => (
        <span
          key={label}
          className={`flex min-w-18 flex-col items-center rounded-14 px-3 py-2.5 ${boxCls}`}
        >
          <span className="font-display text-30 leading-1 font-extrabold tabular-nums">
            {now === null ? '—' : fmt(val)}
          </span>
          <span className="mt-1 text-12 opacity-80">{label}</span>
        </span>
      ))}
    </div>
  );
}
