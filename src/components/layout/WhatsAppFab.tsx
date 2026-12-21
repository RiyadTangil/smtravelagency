'use client';

import React, { useEffect, useState } from 'react';
import { useSite } from '@/context/SiteContext';

export function WhatsAppFab() {
  const { agency, messages } = useSite();
  const fMsg = messages.floating || {};
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 520);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const waHref = `https://wa.me/${agency.whatsappDigits}?text=${encodeURIComponent(
    fMsg.whatsappPrefill || `Hello ${agency.brandName}, I would like to plan a tour.`
  )}`;

  return (
    <div
      aria-label="Quick actions"
      className="fixed right-fluid-10-18 bottom-fluid-12-18 z-55 flex flex-col items-end gap-2.5 print:hidden"
    >
      <a
        href={waHref}
        target="_blank"
        rel="noreferrer"
        aria-label={fMsg.whatsappLabel || 'Chat on WhatsApp'}
        className="flex size-13 items-center justify-center rounded-full bg-linear-135/srgb from-whatsapp to-whatsapp-deep text-white shadow-whatsapp transition-transform hover:scale-105"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.5 14.2c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.7-3-1.3-5-4.4-5.1-4.6-.1-.2-1.2-1.6-1.2-3.1 0-1.5.8-2.2 1.1-2.5.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.5.8 1.9.8 2 .1.2.1.3 0 .5-.1.2-.2.3-.3.5-.2.2-.3.4-.5.5-.2.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.2.7-.1.3.1 1.8.8 2.1 1 .3.2.5.2.6.4.1.1.1.8-.1 1.4Z" />
        </svg>
      </a>
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={fMsg.backToTop || 'Back to top'}
          className="size-11 cursor-pointer rounded-full border-0 bg-blue-deep text-18 text-white shadow-float transition hover:bg-blue"
        >
          ↑
        </button>
      )}
    </div>
  );
}
