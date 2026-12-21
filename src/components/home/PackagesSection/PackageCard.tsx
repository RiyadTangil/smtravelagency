'use client';

import React from 'react';
import { useSite } from '@/context/SiteContext';
import { Button } from '@/components/ui';
import { formatBdt, getPackageLabels, getPackageUnitPrice } from '@/lib/format';

export function PackageCard({ pkg }: { pkg: any }) {
  const { locale, messages, filters, openPackageModal, openBookingModal } = useSite();
  const pMsg = messages.packages || {};

  const cover = pkg.images?.[0];
  const labels = getPackageLabels(pkg, locale, messages);
  const unitPrice = getPackageUnitPrice(pkg, filters.pax, filters.hotelCategory);
  const regularPrice =
    pkg.regularPrice && pkg.regularPrice > unitPrice ? pkg.regularPrice : null;
  const caption = pkg.priceCaption || pMsg.perPerson || 'per person';

  return (
    <article
      data-testid="package-card"
      data-slug={pkg.slug}
      className="group flex flex-col overflow-hidden rounded-20 border border-hairline bg-white transition duration-280 ease-lift hover:-translate-y-1.5 hover:border-hairline-hover hover:shadow-card"
    >
      <button
        type="button"
        onClick={() => openPackageModal(pkg.slug)}
        className="relative block cursor-pointer border-0 bg-transparent p-0 text-left text-inherit"
      >
        <div className="relative h-card-photo w-full bg-image-placeholder">
          {cover?.url && (
            <img
              src={cover.url}
              srcSet={cover.srcSet}
              sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
              alt={cover.alt || pkg.title}
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          )}
          <span className="absolute top-3.5 left-3.5 rounded-pill bg-orange-deep px-2.75 py-1.25 font-display text-label text-white uppercase">
            {pkg.destinationLabel || pkg.destinationName}
          </span>
          <span className="absolute top-3.5 right-3.5 rounded-pill bg-white/94 px-2.75 py-1.25 font-display text-12 font-semibold tracking-chip text-ink shadow-hairline">
            {labels.duration}
          </span>
        </div>
        <div className="px-5.5 pt-5.5">
          <h3 className="font-display text-19 leading-1.25 font-semibold tracking-heading">
            {pkg.title}
          </h3>
          {pkg.summary && (
            <p className="mt-2 line-clamp-2 text-14 leading-1.62 text-muted">{pkg.summary}</p>
          )}
        </div>
      </button>

      <div className="flex flex-1 flex-col gap-3 px-5.5 pt-3 pb-6">
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-8 border border-hairline bg-white px-2.5 py-1 text-12 whitespace-nowrap text-ink-soft">
            {labels.air}
          </span>
          <span className="rounded-8 border border-hairline bg-white px-2.5 py-1 text-12 whitespace-nowrap text-ink-soft">
            {labels.groupSize}
          </span>
        </div>
        <p className="text-12 text-muted">
          {pMsg.departure || 'Departure'}:{' '}
          <strong className="font-semibold text-ink-deep">{labels.departure}</strong>
        </p>
        <button
          type="button"
          onClick={() => openPackageModal(pkg.slug)}
          className="cursor-pointer self-start border-0 bg-transparent p-0 font-display text-12 font-bold tracking-caps text-blue hover:text-orange"
        >
          {pMsg.viewDetails || 'View full details →'}
        </button>
        <div className="mt-auto flex items-end justify-between gap-2.5 border-t border-hairline pt-3.5">
          <div>
            <span className="block text-11 text-muted">{pMsg.from || 'From'}</span>
            {regularPrice && (
              <span className="block font-display text-12 text-muted line-through">
                {formatBdt(regularPrice, locale)}
              </span>
            )}
            <span className="font-display text-price text-orange-deep">
              {formatBdt(unitPrice, locale)}
            </span>
            <span className="mt-0.5 block text-11 text-muted">{caption}</span>
          </div>
          <Button
            variant="cta"
            size="md"
            onClick={() =>
              openBookingModal({
                slug: pkg.slug,
                packageSlug: pkg.slug,
                title: pkg.title,
                unitPrice,
                pax: filters.pax,
                hotelCategory: filters.hotelCategory,
                departureDate: filters.date || pkg.departures?.[0]?.departsOn,
              })
            }
          >
            {pMsg.book || 'Book now'}
          </Button>
        </div>
      </div>
    </article>
  );
}
