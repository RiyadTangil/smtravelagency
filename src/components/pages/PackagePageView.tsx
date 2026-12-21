'use client';

import React from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { PublicPageShell } from '@/components/layout/PublicPageShell';
import { PackageDetailContent } from '@/components/booking/PackageDetail/PackageDetailContent';
import { ReviewCards, ReviewForm, TourPhotoSlideshow } from '@/components/home';

export function PackagePageView({ slug }: { slug: string }) {
  const { locale, messages, siteContent } = useSite();
  const packages = siteContent.packages || [];
  const tourPhotos = siteContent.tourPhotos || [];
  const tourPages = siteContent.tourPages || [];
  const pkg = packages.find((p: any) => p.slug === slug) || packages[0];
  const matchingTourPage = tourPages.find((tp: any) => tp.packageSlug === pkg?.slug);
  const pkgPhotos = tourPhotos.filter((p: any) => p.packageSlug === pkg?.slug);
  const prefix = locale === 'en' ? '/en' : '';

  if (!pkg) return null;

  return (
    <PublicPageShell pathname={`/packages/${slug}`}>
      <article className="mx-auto flex max-w-modal-md flex-col gap-6 px-section-x py-section-y">
        <Link href={`${prefix}/#packages`} className="text-14 font-semibold text-blue hover:text-orange">
          {messages.common?.backToHome || '← Back to packages'}
        </Link>

        {matchingTourPage && (
          <Link
            href={`${prefix}/tours/${matchingTourPage.slug}`}
            className="self-start rounded-pill bg-orange-tint px-4 py-2 text-14 font-semibold text-orange-deep hover:bg-orange hover:text-white"
          >
            {messages.tourPage?.storyLink || "See this tour's full story page"} →
          </Link>
        )}

        <PackageDetailContent pkg={pkg} isModal={false} />

        {pkgPhotos.length > 0 && (
          <section className="flex flex-col gap-3.5">
            <h2 className="text-fluid-20-26 font-bold tracking-heading">
              {messages.tourPhotos?.thisTour || 'Photos from this tour'}
            </h2>
            <TourPhotoSlideshow photos={pkgPhotos} linkToTour={false} />
          </section>
        )}

        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-fluid-20-26 font-bold tracking-heading">
              {messages.reviews?.packageHeading || 'Travellers’ reviews'}
            </h2>
            <ReviewForm packageSlug={pkg.slug} variant="outlineBlue" />
          </div>
          <ReviewCards packageSlug={pkg.slug} />
        </section>
      </article>
    </PublicPageShell>
  );
}
