'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';

export function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-70 h-0.75 origin-left bg-linear-90/srgb from-orange-bright via-orange to-blue"
      style={{ transform: `scaleX(${progress / 100})` }}
    />
  );
}

export function RevealObserver() {
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]');
    els.forEach((el) => el.setAttribute('data-revealed', 'true'));
  });
  return null;
}

export function DownloadPdfButton({
  href,
  label,
  requireAuth = true,
  className = '',
}: {
  href: string;
  label: string;
  requireAuth?: boolean;
  className?: string;
}) {
  const { customer, openAuthModal } = useSite();

  const handleClick = (e: React.MouseEvent) => {
    if (requireAuth && !customer) {
      e.preventDefault();
      openAuthModal();
    }
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      className={
        className ||
        'inline-flex cursor-pointer items-center gap-1 text-13 font-semibold text-blue hover:text-orange'
      }
      data-testid="pdf-download-button"
    >
      <span aria-hidden="true">⬇</span>
      <span>{label}</span>
    </a>
  );
}

export function CookieConsentBanner() {
  const { locale, messages } = useSite();
  const cMsg = messages.cookies || {};
  const [choice, setChoice] = useState<string | null>('accepted');
  const [open, setOpen] = useState(false);
  const prefix = locale === 'en' ? '/en' : '';

  useEffect(() => {
    try {
      setChoice(localStorage.getItem('bh-analytics-consent'));
    } catch {
      setChoice(null);
    }
  }, []);

  const decide = (val: 'accepted' | 'declined') => {
    try {
      localStorage.setItem('bh-analytics-consent', val);
    } catch {}
    setChoice(val);
    setOpen(false);
    fetch('/api/v1/public/analytics/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'cookie_consent', choice: val }),
    }).catch(() => {});
  };

  if (choice !== null && !open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-2 left-1/2 z-30 -translate-x-1/2 cursor-pointer rounded-pill border-0 bg-navy-abyss/80 px-3 py-1 text-11 text-white/75 backdrop-blur-xs hover:text-white print:hidden"
        data-testid="cookie-settings"
      >
        {cMsg.settings || 'Cookie settings'}
      </button>
    );
  }

  return (
    <aside
      aria-label={cMsg.title || 'Cookies for Google Analytics'}
      data-testid="cookie-banner"
      className="fixed inset-x-3 bottom-3 z-60 mx-auto flex max-w-xl flex-col gap-3 rounded-18 border border-hairline bg-white p-4 text-13.5 text-ink shadow-modal sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 print:hidden"
    >
      <div className="min-w-0">
        <strong className="block text-14 font-bold">{cMsg.title || 'Cookies for Google Analytics'}</strong>
        <p className="mt-0.5 text-12.5 leading-1.5 text-muted">
          {cMsg.text || 'With your permission we use Google Analytics to see which pages people find useful.'}{' '}
          <Link href={`${prefix}/privacy`} className="font-semibold text-blue hover:underline">
            {cMsg.privacy || 'Privacy policy'}
          </Link>
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => decide('declined')}
          className="cursor-pointer rounded-pill border border-input bg-white px-3.5 py-1.75 text-12.5 font-semibold text-ink hover:border-orange"
        >
          {cMsg.decline || 'Decline'}
        </button>
        <button
          type="button"
          onClick={() => decide('accepted')}
          className="cursor-pointer rounded-pill border-0 bg-blue px-4 py-1.75 text-12.5 font-semibold text-white hover:bg-blue-deep"
        >
          {cMsg.accept || 'Accept'}
        </button>
      </div>
    </aside>
  );
}
