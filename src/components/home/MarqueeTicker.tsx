'use client';

import React from 'react';
import { useSite } from '@/context/SiteContext';

export function MarqueeTicker() {
  const { siteContent } = useSite();
  const items: string[] = siteContent.marquee || [];
  if (!items.length) return null;

  const doubled = [...items, ...items];

  return (
    <div className="overflow-hidden border-b border-white/8 bg-ink-deep py-3.5 text-white">
      <p className="sr-only">{items.join(', ')}</p>
      <div aria-hidden="true" className="flex w-max animate-marquee">
        {doubled.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className={`flex items-center gap-3.5 px-5.5 font-display text-fluid-13-15 font-semibold tracking-menu whitespace-nowrap ${
              idx % 3 === 1 ? 'text-orange-soft' : 'text-white'
            }`}
          >
            {item}
            <span className="size-1.25 shrink-0 rounded-full bg-orange" />
          </span>
        ))}
      </div>
    </div>
  );
}
