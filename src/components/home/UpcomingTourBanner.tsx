'use client';

import React from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { CountdownTimer, ProgressBar } from '@/components/ui';
import { formatBdt, formatDateRange, toBanglaDigits } from '@/lib/format';

export function UpcomingTourBanner() {
  const { locale, messages, siteContent } = useSite();
  const prefix = locale === 'en' ? '/en' : '';
  const fmt = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));

  const sections = messages.sections || {};
  const upcomingMsg = messages.upcomingBanner || {};
  const departuresMsg = messages.departures || {};

  const departures = siteContent.departures || [];
  const packages = siteContent.packages || [];
  const tourPages = siteContent.tourPages || [];

  const dep = departures[0];
  if (!dep) return null;

  const pkg = packages.find((p: any) => p.slug === dep.packageSlug) || packages[0];
  const tourPage = tourPages.find((t: any) => t.packageSlug === dep.packageSlug) || tourPages[0];
  const tourHref = tourPage
    ? `${prefix}/tours/${tourPage.slug}`
    : `${prefix}/packages/${dep.packageSlug}`;

  const cover = pkg?.images?.[0] || {
    url: 'https://api.bhabaghure.com.bd/storage/media/2026/09/65fe2899-b839-455c-b18f-ee7f2469db57-detail.webp',
  };

  const seatsTotal = dep.seatsTotal || 5;
  const seatsLeft = dep.seatsLeft ?? seatsTotal;
  const seatsBooked = Math.max(0, seatsTotal - seatsLeft);
  const startDate = dep.startDate || dep.departsOn || '2026-11-19';
  const endDate = dep.endDate || dep.returnsOn || '2026-11-25';

  return (
    <section
      id="upcoming-tours"
      className="mx-auto w-full max-w-site px-section-x pt-fluid-28-44"
      data-testid="upcoming-tours"
    >
      <div className="mb-4 flex flex-col gap-1">
        <span className="font-display text-label text-orange-deep uppercase">
          {sections.upcomingTours?.eyebrow ||
            (locale === 'bn' ? 'আপকামিং গ্রুপ ট্যুর' : 'Upcoming group tours')}
        </span>
        <h2 className="text-fluid-20-26 font-bold tracking-heading">
          {sections.upcomingTours?.heading ||
            (locale === 'bn' ? 'আমাদের গ্রুপে যুক্ত হোন' : 'Travel with our group')}
        </h2>
      </div>

      <Link
        href={tourHref}
        data-testid="upcoming-tour-banner"
        className="group relative isolate flex min-h-[36rem] items-end overflow-hidden rounded-22 bg-ink-deep text-white shadow-card transition hover:text-white hover:shadow-card-hover sm:min-h-[30rem] md:min-h-[27rem] md:items-center"
      >
        <img
          src={cover.url}
          srcSet={cover.srcSet}
          sizes="(min-width: 1280px) 1200px, 100vw"
          alt=""
          loading="lazy"
          className="absolute inset-0 -z-10 size-full object-cover transition duration-700 ease-lift group-hover:scale-103"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/55 to-black/5 md:bg-linear-to-r md:from-black/85 md:via-black/55 md:to-black/0"
        />

        <div className="flex w-full max-w-2xl flex-col gap-3.5 p-fluid-20-32">
          <span className="flex flex-wrap items-center gap-2">
            <span
              className="flex items-center gap-2 rounded-pill bg-white px-3.5 py-1.5 text-13 font-bold text-orange-deep motion-safe:animate-soft-pulse"
              data-testid="booking-open"
            >
              <span aria-hidden="true" className="size-2 rounded-full bg-orange" />
              {upcomingMsg.eyebrow || (locale === 'bn' ? 'বুকিং চলছে' : 'Booking open')}
            </span>
            {dep.guaranteed !== false && (
              <span className="rounded-pill bg-green/90 px-3 py-1.5 text-12 font-bold text-white">
                {departuresMsg.guaranteed ||
                  (locale === 'bn' ? 'নিশ্চিত যাত্রা' : 'Guaranteed departure')}
              </span>
            )}
          </span>

          <span className="font-display text-label text-orange-light uppercase">
            {dep.destinationLabel || pkg?.destinationLabel || 'Nepal'} ·{' '}
            {fmt(dep.durationDays || 7)} {locale === 'bn' ? 'দিন' : 'days'} /{' '}
            {fmt(dep.nights || 6)} {locale === 'bn' ? 'রাত' : 'nights'}
          </span>

          <span className="font-display text-fluid-30-42 leading-1.15 font-extrabold tracking-title text-balance">
            {dep.title}
          </span>

          <span className="text-16 font-semibold text-white/90">
            {formatDateRange(startDate, endDate, locale)}
          </span>

          <div className="flex flex-col gap-1.5">
            <span className="text-12 font-semibold text-white/75 uppercase">
              {locale === 'bn' ? 'যাত্রার বাকি' : 'Departs in'}
            </span>
            <CountdownTimer departsOn={startDate} locale={locale} tone="dark" />
          </div>

          <span className="flex flex-col gap-1.5" data-testid="seat-bar">
            <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-13 text-white/85">
              <span>
                {locale === 'bn'
                  ? `${fmt(seatsBooked)} / ${fmt(seatsTotal)} সিট বুক হয়েছে`
                  : `${seatsBooked} of ${seatsTotal} seats booked`}
              </span>
              <span className="font-semibold text-orange-light">
                {locale === 'bn' ? `${fmt(seatsLeft)} সিট খালি` : `${seatsLeft} seats left`}
              </span>
            </span>
            <ProgressBar value={seatsBooked} max={seatsTotal} tone="orange" darkTrack />
          </span>

          <span className="mt-1 flex flex-wrap items-center justify-between gap-3">
            <span className="font-display text-fluid-20-26 font-extrabold text-orange-light">
              {locale === 'bn'
                ? `জনপ্রতি শুরু ${formatBdt(dep.price, locale)}`
                : `from ${formatBdt(dep.price, locale)} per person`}
            </span>
            <span className="rounded-pill bg-orange-deep px-5 py-2.5 text-15 font-bold text-white transition group-hover:bg-orange">
              {upcomingMsg.cta ||
                (locale === 'bn' ? 'বিস্তারিত প্ল্যান দেখুন' : 'See the full plan')}{' '}
              →
            </span>
          </span>
        </div>
      </Link>
    </section>
  );
}
