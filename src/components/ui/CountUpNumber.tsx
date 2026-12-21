'use client';

import React from 'react';
import { formatAudience, toBanglaDigits } from '@/lib/format';

export interface CountUpNumberProps {
  to: number;
  suffix?: string;
  format?: 'number' | 'audience';
  locale?: 'bn' | 'en';
  className?: string;
}

export function CountUpNumber({
  to,
  suffix = '',
  format = 'number',
  locale = 'en',
  className = '',
}: CountUpNumberProps) {
  const display =
    format === 'audience'
      ? formatAudience(to, locale)
      : (locale === 'bn' ? toBanglaDigits(to) : String(to)) + suffix;

  return <span className={className}>{display}</span>;
}
