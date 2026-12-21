'use client';

import React from 'react';
import { useSite } from '@/context/SiteContext';
import { Button, ProgressBar, SectionHeading } from '@/components/ui';
import { formatBdt, formatDate, toBanglaDigits } from '@/lib/format';

export function DeparturesSection() {
  const { locale, messages, siteContent, filters, openBookingModal } = useSite();
  const departures = siteContent.departures || [];
  const packages = siteContent.packages || [];
  const pMsg = messages.packages || {};
  const fmt = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));

  if (!departures.length) return null;

  return (
    <section id="departures" className="bg-ink-deep text-white">
      <div className="mx-auto flex max-w-site flex-col gap-7 px-section-x py-section-y">
        <SectionHeading
          light
          heading={locale === 'bn' ? 'আসন্ন গ্রুপ ডিপার্চার' : 'Upcoming group departures'}
        />
        <div className="grid-auto-fit-260 grid gap-4">
          {departures.map((dep: any) => {
            const pkg = packages.find((p: any) => p.slug === dep.packageSlug);
            const total = dep.seatsTotal || 20;
            const left = dep.seatsLeft ?? total;
            const booked = Math.max(0, total - left);
            const start = dep.startDate || dep.departsOn;

            return (
              <div
                key={dep.id || `${dep.packageSlug}-${start}`}
                data-reveal="true"
                className="flex flex-col gap-3 rounded-18 border border-white/12 bg-white/5 p-5 transition duration-250 ease-lift hover:-translate-y-1 hover:bg-white/9"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <span className="font-display text-13 font-bold tracking-caps-print text-orange-soft uppercase">
                    {formatDate(start, locale)}
                  </span>
                  {dep.guaranteed !== false && (
                    <span className="rounded-pill bg-green/20 px-2.25 py-0.75 text-11 font-bold whitespace-nowrap text-green-soft">
                      {locale === 'bn' ? 'নিশ্চিত যাত্রা' : 'Guaranteed departure'}
                    </span>
                  )}
                </div>
                <div className="text-17 leading-1.3 font-semibold">{dep.title}</div>
                <div className="text-13 text-on-navy">
                  {fmt(dep.nights || 6)}
                  {pMsg.nightsShort || 'N'}/{fmt(dep.durationDays || 7)}
                  {pMsg.daysShort || 'D'} ·{' '}
                  {pkg?.includesAir !== false
                    ? pMsg.airIncluded || '✈ Air ticket included'
                    : pMsg.landPackage || 'Land package'}
                </div>
                <div className="mt-auto flex flex-col gap-1.5">
                  <ProgressBar value={booked} max={total} tone="blueOrange" darkTrack />
                  <div className="flex justify-between gap-2 text-12 text-on-navy">
                    <span>
                      {locale === 'bn'
                        ? `${fmt(left)} / ${fmt(total)} সিট খালি`
                        : `${left} of ${total} seats left`}
                    </span>
                    <span className="font-display text-15 font-bold text-white">
                      {formatBdt(dep.price, locale)}
                    </span>
                  </div>
                </div>
                <Button
                  variant="cta"
                  size="sm"
                  fullWidth
                  onClick={() =>
                    openBookingModal({
                      slug: dep.packageSlug,
                      packageSlug: dep.packageSlug,
                      title: dep.title,
                      unitPrice: dep.price,
                      departureDate: start,
                      pax: filters.pax,
                    })
                  }
                >
                  {locale === 'bn' ? 'সিট বুক করুন' : 'Book a seat'}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
