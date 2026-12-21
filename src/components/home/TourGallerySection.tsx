'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { SectionHeading, SlideArrow } from '@/components/ui';
import { formatMonth } from '@/lib/format';

export function TourPhotoSlideshow({
  photos: customPhotos,
  linkToTour = true,
}: {
  photos?: any[];
  linkToTour?: boolean;
}) {
  const { siteContent, messages, locale, openPackageModal } = useSite();
  const photos = customPhotos || siteContent.tourPhotos || [];
  const tMsg = messages.tourPhotos || {};
  const prefix = locale === 'en' ? '/en' : '';

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (photos.length <= 1 || paused) return;
    const id = window.setInterval(() => {
      setIndex((curr) => (curr + 1) % photos.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [photos.length, paused]);

  if (!photos.length) return null;

  const safeIdx = index % photos.length;
  const current = photos[safeIdx];
  const imgUrl = current.image?.url || current.imageUrl || current.url || '';
  const blurUrl = current.blurUrl || imgUrl;
  const monthText = formatMonth(current.month, locale);

  return (
    <div
      className="relative mx-auto max-w-4xl overflow-hidden rounded-22 border border-hairline bg-ink-deep text-white shadow-card"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      data-testid="tour-photo-slideshow"
    >
      <div className="relative aspect-4/3 w-full overflow-hidden sm:aspect-16/9">
        {blurUrl && (
          <img
            src={blurUrl}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full scale-110 object-cover opacity-60 blur-2xl"
          />
        )}
        <img
          key={current.id || safeIdx}
          src={imgUrl}
          srcSet={current.srcSet}
          sizes="(min-width: 1024px) 896px, 100vw"
          alt={current.caption || current.alt || ''}
          loading={safeIdx === 0 ? 'eager' : 'lazy'}
          className="relative size-full object-contain transition-opacity duration-500"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/35 to-transparent p-fluid-16-24">
          <div className="pointer-events-auto flex flex-wrap items-end justify-between gap-3">
            <div>
              {current.caption && (
                <p className="font-display text-17 leading-1.3 font-semibold text-white">
                  {current.caption}
                </p>
              )}
              {monthText && <p className="mt-0.5 text-13 text-white/80">{monthText}</p>}
            </div>
            {linkToTour && current.packageSlug && (
              <Link
                href={`${prefix}/packages/${current.packageSlug}`}
                onClick={(e) => {
                  e.preventDefault();
                  openPackageModal(current.packageSlug);
                }}
                className="rounded-pill bg-white/95 px-3.5 py-1.5 font-display text-12 font-bold text-ink-deep transition hover:bg-orange-deep hover:text-white"
              >
                {tMsg.viewPackage || 'See this tour →'}
              </Link>
            )}
          </div>
        </div>
        {photos.length > 1 && (
          <>
            <SlideArrow
              direction="left"
              onClick={() => setIndex((c) => (c - 1 + photos.length) % photos.length)}
            />
            <SlideArrow
              direction="right"
              onClick={() => setIndex((c) => (c + 1) % photos.length)}
            />
            <div className="absolute top-3.5 right-3.5 rounded-pill bg-black/55 px-3 py-1 font-display text-12 font-semibold text-white backdrop-blur-xs">
              {safeIdx + 1} / {photos.length}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function TourGallerySection() {
  const { locale, agency } = useSite();
  if (agency.features.tourPhotos === false) return null;

  return (
    <section id="tour-photos" className="mx-auto w-full max-w-site px-section-x py-section-y">
      <SectionHeading
        heading={locale === 'bn' ? 'গ্রুপ ট্যুর গ্যালারি' : 'Group tour gallery'}
        sub={locale === 'bn' ? 'Group tour gallery' : null}
        className="mb-9"
      />
      <TourPhotoSlideshow />
    </section>
  );
}
