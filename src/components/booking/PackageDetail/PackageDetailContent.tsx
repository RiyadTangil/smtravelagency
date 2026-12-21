'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { Badge, Button, Modal } from '@/components/ui';
import { DownloadPdfButton } from '@/components/layout';
import { toBanglaDigits } from '@/lib/format';
import { PackagePricingGrid } from './PackagePricingGrid';

export function PackageDetailContent({
  pkg,
  isModal = false,
}: {
  pkg: any;
  isModal?: boolean;
}) {
  const { locale, messages, agency, openBookingModal, closePackageModal } = useSite();
  const dMsg = messages.detail || {};
  const pMsg = messages.packages || {};
  const dlMsg = messages.download || {};

  const [pax, setPax] = useState<number>(pkg.minPax || 2);
  const [hotelCat, setHotelCat] = useState<'3' | '4' | '5'>(
    (pkg.hotelCategories?.[0] as '3' | '4' | '5') || '3'
  );
  const [selectedDep, setSelectedDep] = useState<string>(
    pkg.departures?.[0]?.departsOn || pkg.departures?.[0]?.startDate || ''
  );
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  const images = pkg.images || [];
  const currentImg = images[activeImgIdx]?.url || agency.logoUrl;
  const fmt = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));
  const nights = pkg.nights ?? pkg.durationNights ?? 5;
  const days = pkg.durationDays ?? 6;
  const hasAir = pkg.includesAir !== undefined ? pkg.includesAir : pkg.includesAirfare;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="orangeTint" uppercase>{pkg.destinationLabel}</Badge>
          <Badge tone="neutral">{fmt(nights)}N/{fmt(days)}D</Badge>
          <Badge tone={hasAir ? 'green' : 'blue'}>
            {hasAir ? pMsg.airIncluded || '✈ Air ticket included' : pMsg.landOnly || 'Land package only'}
          </Badge>
          {pkg.code && <Badge tone="neutral">{pkg.code}</Badge>}
        </div>
        <h2 className="text-fluid-22-32 leading-1.2 font-bold text-ink">{pkg.title}</h2>
      </div>

      {images.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <div className="relative aspect-16/9 w-full overflow-hidden rounded-18 bg-image-placeholder">
            <img src={currentImg} alt={pkg.title} className="size-full object-cover" />
            {images.length > 1 && (
              <span className="absolute right-3 bottom-3 rounded-pill bg-black/55 px-3 py-1 text-12 font-semibold text-white">
                {fmt(activeImgIdx + 1)} / {fmt(images.length)}
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((im: any, idx: number) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImgIdx(idx)}
                  className={`relative h-15 w-22 shrink-0 cursor-pointer overflow-hidden rounded-10 border-2 ${
                    idx === activeImgIdx ? 'border-orange' : 'border-transparent opacity-65'
                  }`}
                >
                  <img src={im.url} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <PackagePricingGrid
        pkg={pkg}
        pax={pax}
        setPax={setPax}
        hotelCat={hotelCat}
        setHotelCat={setHotelCat}
        selectedDep={selectedDep}
        setSelectedDep={setSelectedDep}
      />

      {pkg.itinerary?.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className="text-19 font-bold text-ink">{dMsg.itinerary || 'Day-by-day itinerary'}</h3>
          <ol className="m-0 flex list-none flex-col gap-3 p-0">
            {pkg.itinerary.map((item: any) => (
              <li
                key={item.day}
                className="flex gap-3.5 rounded-16 border border-hairline bg-white p-4 shadow-card-soft"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-12 bg-blue font-display text-13 font-extrabold text-white">
                  {fmt(item.day)}
                </span>
                <div className="flex flex-col gap-1">
                  <strong className="text-15.5 font-bold text-ink">
                    {String(item.title || '').replace(/\\rightarrow/g, '→')}
                  </strong>
                  <p className="m-0 text-14 leading-1.65 whitespace-pre-line text-muted">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {pkg.includes?.length > 0 && (
          <div className="rounded-18 border border-green-panel-line bg-green-panel p-5">
            <h3 className="mb-2.5 text-16 font-bold text-green-deep">{dMsg.includes || 'What is included'}</h3>
            <ul className="m-0 flex list-none flex-col gap-2 p-0 text-14">
              {pkg.includes.map((inc: string, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-bold text-green">✓</span>
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {pkg.excludes?.length > 0 && (
          <div className="rounded-18 border border-orange-line bg-orange-panel p-5">
            <h3 className="mb-2.5 text-16 font-bold text-amber">{dMsg.excludes || 'Not included'}</h3>
            <ul className="m-0 flex list-none flex-col gap-2 p-0 text-14">
              {pkg.excludes.map((exc: string, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-bold text-amber">✕</span>
                  <span>{exc}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-16 border border-hairline bg-paper-soft p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="cta"
            size="md"
            onClick={() =>
              openBookingModal({
                packageSlug: pkg.slug,
                pax,
                hotelCategory: hotelCat,
                departureDate: selectedDep,
              })
            }
          >
            {pMsg.book || 'Book now'}
          </Button>
          <Button
            variant="outlineWhatsapp"
            size="md"
            external
            href={`https://wa.me/${agency.whatsappDigits}?text=${encodeURIComponent(
              `Hello, I would like more details about ${pkg.title}.`
            )}`}
          >
            {dMsg.askWhatsapp || 'Ask on WhatsApp'}
          </Button>
          <DownloadPdfButton
            href={`/api/v1/portal/downloads/packages/${pkg.slug}`}
            label={dlMsg.brochure || 'Download brochure (PDF)'}
            className="inline-flex items-center gap-1.5 rounded-pill border border-input bg-white px-4 py-2 text-13 font-semibold text-ink hover:border-orange hover:text-orange"
          />
        </div>
        {isModal && (
          <Link
            href={locale === 'en' ? `/en/packages/${pkg.slug}` : `/packages/${pkg.slug}`}
            onClick={closePackageModal}
            className="text-13.5 font-semibold text-blue hover:text-orange"
          >
            {pMsg.viewDetails || 'Open full page →'}
          </Link>
        )}
      </div>
    </div>
  );
}

export function PackageModalHost() {
  const { activePackageSlug, closePackageModal, siteContent } = useSite();
  const pkg = (siteContent.packages || []).find((p: any) => p.slug === activePackageSlug);

  return (
    <Modal open={!!activePackageSlug && !!pkg} onClose={closePackageModal} size="xl">
      {pkg && <PackageDetailContent pkg={pkg} isModal />}
    </Modal>
  );
}
