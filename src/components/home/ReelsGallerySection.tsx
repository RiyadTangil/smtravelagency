'use client';

import React from 'react';
import { useSite } from '@/context/SiteContext';
import { SectionHeading } from '@/components/ui';
import { toBanglaDigits } from '@/lib/format';

export function ReelsGallerySection() {
  const { locale, siteContent, agency } = useSite();
  const gallery = siteContent.gallery || [];

  if (agency.features.gallery === false || !gallery.length) return null;

  return (
    <section id="gallery" className="mx-auto w-full max-w-site px-section-x py-section-y">
      <SectionHeading
        heading={locale === 'bn' ? 'ভ্রমণের গল্প' : 'Stories from the road'}
        sub={
          locale === 'bn'
            ? 'Stories from the road · most-watched reels and photos from our Facebook page'
            : null
        }
        className="mb-9"
      />
      <ul
        className="-mx-section-x flex snap-x scroll-px-section-x gap-3.5 overflow-x-auto px-section-x pb-2"
        data-testid="gallery-reels"
      >
        {gallery.map((reel: any, idx: number) => (
          <li
            key={reel.url || reel.id || idx}
            data-reveal="true"
            className="flex w-65 shrink-0 snap-start flex-col gap-2"
          >
            <iframe
              src={reel.embedUrl || reel.url}
              width={260}
              height={462}
              loading="lazy"
              title={
                locale === 'bn'
                  ? `ফেসবুক রিল ${toBanglaDigits(idx + 1)}`
                  : `Facebook reel ${idx + 1}`
              }
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
              className="h-115.5 w-65 overflow-hidden rounded-18 border-0 bg-image-placeholder"
            />
            <span className="flex flex-wrap items-center justify-between gap-2 px-1 text-12.5">
              <span className="rounded-pill bg-linear-135/srgb from-orange-bright to-orange-deep px-2.5 py-1 font-display text-12 font-semibold text-white">
                ▶ {reel.views} {locale === 'bn' ? 'ভিউ' : 'views'}
              </span>
              <a
                href={reel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue hover:underline"
              >
                {locale === 'bn' ? 'ফেসবুকে দেখুন' : 'Open on Facebook'} ↗
              </a>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center text-14">
        <a
          href={agency.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-blue hover:underline"
        >
          {locale === 'bn'
            ? 'আমাদের ফেসবুক পেজে আরও রিল ও ছবি দেখুন'
            : 'More reels and photos on our Facebook page'}{' '}
          ↗
        </a>
      </p>
    </section>
  );
}
