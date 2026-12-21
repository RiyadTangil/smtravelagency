'use client';

import React, { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { Button } from '@/components/ui';

export function NewsletterBar() {
  const { locale, messages, agency } = useSite();
  const nMsg = messages.newsletter || {};
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  if (agency.features.newsletter === false) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    setStatus('sending');
    try {
      const res = await fetch('/api/v1/public/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale }),
      });
      setStatus(res.ok ? 'sent' : 'error');
      if (res.ok) setEmail('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="border-t border-white/10 bg-ink-deep px-section-x py-6 text-white">
      <div className="mx-auto flex max-w-site flex-col items-center justify-between gap-4 md:flex-row">
        <div className="text-center md:text-left">
          <strong className="block font-display text-16 font-bold">
            {nMsg.title || 'Get new packages and offers first'}
          </strong>
          <span className="text-12.5 text-on-navy">
            {nMsg.note || 'Once a month — new departures, early-bird discounts and travel news.'}
          </span>
        </div>
        {status === 'sent' ? (
          <span className="rounded-pill bg-green/20 px-4 py-2 text-13 font-semibold text-green-soft">
            ✓ {nMsg.sent || 'Thank you — you are on the list.'}
          </span>
        ) : (
          <form onSubmit={handleSubmit} className="flex w-full max-w-md gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={nMsg.placeholder || 'Your email'}
              className="min-w-0 flex-1 rounded-pill border border-white/20 bg-white/10 px-4 py-2 text-13.5 text-white placeholder:text-white/55 focus:border-orange focus:outline-none"
            />
            <Button type="submit" variant="cta" size="sm" disabled={status === 'sending'}>
              {nMsg.cta || 'Subscribe'}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
