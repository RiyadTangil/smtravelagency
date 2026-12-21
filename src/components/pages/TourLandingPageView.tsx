'use client';

import React from 'react';
import { useSite } from '@/context/SiteContext';
import { PublicPageShell } from '@/components/layout/PublicPageShell';
import { Button, CountdownTimer } from '@/components/ui';
import { ReviewCards, TourPhotoSlideshow } from '@/components/home';
import { formatBdt, formatDateRange, getRoomUnitPrice, toBanglaDigits } from '@/lib/format';

export function TourLandingPageView({ slug }: { slug: string }) {
  const { locale, messages, siteContent, openBookingModal } = useSite();
  const tourPages = siteContent.tourPages || [];
  const packages = siteContent.packages || [];
  const tpMsg = messages.tourPage || {};

  const tourPage = tourPages.find((t: any) => t.slug === slug) || tourPages[0];
  const pkg = packages.find((p: any) => p.slug === (tourPage?.packageSlug || slug)) || packages[0];
  if (!pkg) return null;

  const nextDep = pkg.departures?.[0];
  const fmt = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));
  const basePrice = nextDep?.price || pkg.listPrice || 75000;
  const triplePrice = getRoomUnitPrice(basePrice, 'triple', pkg.roomRates);
  const twinPrice = getRoomUnitPrice(basePrice, 'twin', pkg.roomRates);
  const singlePrice = getRoomUnitPrice(basePrice, 'single', pkg.roomRates);
  const nights = pkg.nights ?? pkg.durationNights ?? 6;
  const days = pkg.durationDays ?? 7;

  return (
    <PublicPageShell pathname={`/tours/${slug}`}>
      <article className="flex flex-col" data-testid="tour-landing-page">
        <header className="relative isolate flex min-h-[68svh] items-end overflow-hidden bg-ink-deep">
          <img
            src={tourPage?.heroImage?.url || pkg.images?.[0]?.url}
            alt={pkg.title}
            className="absolute inset-0 -z-10 size-full object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/35 to-black/10" />
          <div className="mx-auto flex w-full max-w-site flex-col gap-4 px-section-x pt-28 pb-12 text-white">
            <span className="font-display text-label text-orange-light uppercase">
              {pkg.destinationLabel} · {fmt(days)} days / {fmt(nights)} nights
            </span>
            <h1 className="max-w-4xl font-display text-fluid-30-42 leading-1.15 font-extrabold text-white">
              {pkg.title}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <Button
                variant="cta"
                size="lg"
                onClick={() => openBookingModal({ packageSlug: pkg.slug, departureDate: nextDep?.departsOn })}
              >
                {tpMsg.bookNow || 'Book Now'}
              </Button>
              {nextDep && (
                <span className="text-15 text-white/90">
                  {formatDateRange(nextDep.departsOn, nextDep.returnsOn, locale)}
                </span>
              )}
            </div>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-site flex-col gap-fluid-28-44 px-section-x py-section-y">
          {tourPage?.intro && (
            <section className="max-w-3xl">
              <h2 className="text-fluid-20-26 font-bold">{tpMsg.introHeading || 'Overview'}</h2>
              <p className="mt-2 text-16 leading-1.75 whitespace-pre-line text-ink-body">{tourPage.intro}</p>
            </section>
          )}

          {nextDep && (
            <section className="flex flex-wrap items-center justify-between gap-6 rounded-22 bg-ink-deep p-fluid-20-32 text-white">
              <div className="flex flex-col gap-2.5">
                <span className="font-display text-label text-orange-light uppercase">Upcoming departure</span>
                <h2 className="text-fluid-20-26 font-bold">{formatDateRange(nextDep.departsOn, nextDep.returnsOn, locale)}</h2>
                <CountdownTimer departsOn={nextDep.departsOn} locale={locale} tone="dark" />
              </div>
              <Button
                variant="cta"
                size="lg"
                onClick={() => openBookingModal({ packageSlug: pkg.slug, departureDate: nextDep.departsOn })}
              >
                {tpMsg.bookThisDate || 'Book this date'} · {formatBdt(nextDep.price, locale)}
              </Button>
            </section>
          )}

          <ol className="m-0 flex list-none flex-col gap-fluid-28-44 p-0">
            {(pkg.itinerary || []).map((dayItem: any, idx: number) => {
              const dp = (tourPage?.dayPhotos || []).find((d: any) => d.day === dayItem.day);
              const photoUrl = dp?.photos?.[0]?.image?.url || dp?.photos?.[0]?.url || pkg.images?.[idx % Math.max(1, (pkg.images || []).length)]?.url;
              return (
                <li key={dayItem.day} className="grid items-center gap-6 md:grid-cols-2">
                  <div className={`flex flex-col gap-2 ${idx % 2 === 1 ? 'md:order-2' : ''}`}>
                    <span className="font-display text-fluid-30-42 font-extrabold text-blue">Day {fmt(dayItem.day)}</span>
                    <h3 className="text-fluid-19-24 font-bold">{String(dayItem.title || '').replace(/\\rightarrow/g, '→')}</h3>
                    <p className="text-15 leading-1.75 whitespace-pre-line text-muted">{dayItem.body}</p>
                  </div>
                  {photoUrl && <img src={photoUrl} alt={dayItem.title} loading="lazy" className="w-full rounded-18 shadow-card" />}
                </li>
              );
            })}
          </ol>

          {tourPage?.memories?.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-fluid-20-26 font-bold">{tpMsg.memoriesHeading || 'From earlier group tours'}</h2>
              <TourPhotoSlideshow photos={tourPage.memories} linkToTour={false} />
            </section>
          )}

          <section className="grid gap-4 md:grid-cols-3">
            <div className="rounded-18 border border-hairline bg-white p-5 text-14">
              <h3 className="mb-2 text-17 font-bold">Room pricing</h3>
              <div className="flex justify-between py-1.5"><span>Triple</span><strong>{formatBdt(triplePrice, locale)}</strong></div>
              <div className="flex justify-between py-1.5"><span>Twin</span><strong>{formatBdt(twinPrice, locale)}</strong></div>
              <div className="flex justify-between py-1.5"><span>Single</span><strong>{formatBdt(singlePrice, locale)}</strong></div>
            </div>
            <div className="rounded-18 border border-green-panel-line bg-green-panel p-5 text-14">
              <h3 className="mb-2 text-16 font-bold text-green-deep">Included</h3>
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                {(pkg.includes || []).map((inc: string, i: number) => <li key={i}>✓ {inc}</li>)}
              </ul>
            </div>
            <div className="rounded-18 border border-orange-line bg-orange-panel p-5 text-14">
              <h3 className="mb-2 text-16 font-bold text-amber">Not included</h3>
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                {(pkg.excludes || []).map((exc: string, i: number) => <li key={i}>✕ {exc}</li>)}
              </ul>
            </div>
          </section>

          <ReviewCards items={tourPage?.reviews} />
        </div>
      </article>
    </PublicPageShell>
  );
}
