'use client';

import React, { useEffect, useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { SlideArrow } from '@/components/ui';

export function OffersSlideshow() {
  const { siteContent, messages, agency } = useSite();
  const offers = siteContent.offers || [];
  const oMsg = messages.offers || {};

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    if (offers.length <= 1 || paused) return;
    const id = window.setInterval(() => {
      setIndex((curr) => (curr + 1) % offers.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, [offers.length, paused]);

  if (agency.features.offers === false || !offers.length) return null;

  const safeIdx = index % offers.length;
  const current = offers[safeIdx];
  const imgUrl = current.image?.url || current.imageUrl || '';
  const prev = () => setIndex((curr) => (curr - 1 + offers.length) % offers.length);
  const next = () => setIndex((curr) => (curr + 1) % offers.length);

  const imgEl = (
    <img
      key={current.id || safeIdx}
      src={imgUrl}
      srcSet={current.srcSet}
      sizes="(min-width: 1200px) 1200px, 100vw"
      alt={current.title || current.alt || ''}
      loading={safeIdx === 0 ? 'eager' : 'lazy'}
      decoding="async"
      className="block aspect-3/1 w-full object-cover"
    />
  );

  return (
    <section
      aria-label={oMsg.label || 'Special offers'}
      className="mx-auto w-full max-w-site px-section-x pt-fluid-20-32 pb-2"
      data-testid="offers-slideshow"
    >
      <div
        className="relative overflow-hidden rounded-22 border border-hairline bg-paper-alt shadow-card"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          if (touchStartX === null) return;
          const diff = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
          setTouchStartX(null);
          if (Math.abs(diff) >= 40) (diff < 0 ? next : prev)();
        }}
      >
        <div className="relative w-full">
          {current.linkUrl ? (
            <a
              href={current.linkUrl}
              target={current.linkUrl.startsWith('http') ? '_blank' : undefined}
              rel={current.linkUrl.startsWith('http') ? 'noreferrer' : undefined}
              className="block"
            >
              {imgEl}
            </a>
          ) : (
            imgEl
          )}
          {offers.length > 1 && (
            <>
              <SlideArrow direction="left" label={oMsg.previous} onClick={prev} />
              <SlideArrow direction="right" label={oMsg.next} onClick={next} />
            </>
          )}
        </div>
        {offers.length > 1 && (
          <div className="flex items-center justify-center gap-2 py-2.5">
            {offers.map((item: any, idx: number) => (
              <button
                key={item.id || idx}
                type="button"
                aria-label={`${oMsg.goTo || 'Offer'} ${idx + 1}`}
                aria-current={idx === safeIdx}
                onClick={() => setIndex(idx)}
                className={`h-2 cursor-pointer rounded-pill border-0 transition-all ${
                  idx === safeIdx ? 'w-6 bg-orange-deep' : 'w-2 bg-hairline-hover'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
