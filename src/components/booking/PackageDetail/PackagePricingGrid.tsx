'use client';

import React, { useMemo } from 'react';
import { useSite } from '@/context/SiteContext';
import { Button } from '@/components/ui';
import {
  formatBdt,
  formatDateRange,
  getPackageUnitPrice,
  getRoomUnitPrice,
  toBanglaDigits,
} from '@/lib/format';

export function PackagePricingGrid({
  pkg,
  pax,
  setPax,
  hotelCat,
  setHotelCat,
  selectedDep,
  setSelectedDep,
}: {
  pkg: any;
  pax: number;
  setPax: React.Dispatch<React.SetStateAction<number>>;
  hotelCat: '3' | '4' | '5';
  setHotelCat: (c: '3' | '4' | '5') => void;
  selectedDep: string;
  setSelectedDep: (d: string) => void;
}) {
  const { locale, messages, openBookingModal } = useSite();
  const dMsg = messages.detail || {};
  const pMsg = messages.packages || {};
  const fmt = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));

  const baseUnitPrice = getPackageUnitPrice(pkg, pax, hotelCat, selectedDep);
  const triplePrice = getRoomUnitPrice(baseUnitPrice, 'triple', pkg.roomRates);
  const twinPrice = getRoomUnitPrice(baseUnitPrice, 'twin', pkg.roomRates);
  const singlePrice = getRoomUnitPrice(baseUnitPrice, 'single', pkg.roomRates);

  const slabs = useMemo(() => {
    const grid = pkg.priceGrid?.[hotelCat];
    if (!grid) return [];
    return Object.entries(grid)
      .map(([k, v]) => ({ pax: Number(k), price: Number(v) }))
      .sort((a, b) => a.pax - b.pax);
  }, [pkg.priceGrid, hotelCat]);

  const cats: string[] = pkg.hotelCategories?.length ? pkg.hotelCategories : [];

  return (
    <div className="grid grid-cols-1 gap-4 rounded-18 border border-hairline bg-paper-soft p-5 md:grid-cols-2">
      <div className="flex flex-col gap-3">
        {cats.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setHotelCat(c as '3' | '4' | '5')}
                className={`cursor-pointer rounded-pill border px-3 py-1 text-12 font-bold ${
                  hotelCat === c
                    ? 'border-blue bg-blue text-white'
                    : 'border-hairline bg-white text-ink'
                }`}
              >
                {c} ★ Hotel
              </button>
            ))}
          </div>
        )}

        {pkg.departures?.length > 0 ? (
          <>
            <h3 className="text-15 font-bold text-ink">{dMsg.departuresHeading || 'Fixed departures'}</h3>
            <div className="flex flex-col gap-2">
              {pkg.departures.map((dep: any) => {
                const start = dep.departsOn || dep.startDate;
                return (
                  <button
                    key={start}
                    type="button"
                    onClick={() => setSelectedDep(start)}
                    className={`flex cursor-pointer items-center justify-between rounded-12 border px-3.5 py-2.5 text-left ${
                      selectedDep === start
                        ? 'border-orange bg-orange-tint/60'
                        : 'border-hairline bg-white hover:border-orange'
                    }`}
                  >
                    <div>
                      <strong className="block text-14 font-bold text-ink">
                        {formatDateRange(start, dep.returnsOn || dep.endDate, locale)}
                      </strong>
                      <span className="text-12 text-muted">
                        {fmt(dep.seatsLeft ?? 10)} seats left
                      </span>
                    </div>
                    <span className="font-display text-16 font-extrabold text-orange-deep">
                      {formatBdt(dep.price, locale)}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-15 font-bold text-ink">{dMsg.pricing || 'Price by group size'}</h3>
              <div className="flex items-center gap-2">
                <span className="text-12.5 text-muted">{dMsg.travellers || 'Travellers'}:</span>
                <button
                  type="button"
                  onClick={() => setPax((p) => Math.max(1, p - 1))}
                  className="flex size-7 cursor-pointer items-center justify-center rounded-8 border border-hairline bg-white font-bold"
                >
                  −
                </button>
                <span className="font-display text-15 font-bold">{fmt(pax)}</span>
                <button
                  type="button"
                  onClick={() => setPax((p) => Math.min(30, p + 1))}
                  className="flex size-7 cursor-pointer items-center justify-center rounded-8 border border-hairline bg-white font-bold"
                >
                  +
                </button>
              </div>
            </div>
            {slabs.length > 0 && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {slabs.map((s) => (
                  <button
                    key={s.pax}
                    type="button"
                    onClick={() => setPax(s.pax)}
                    className={`flex cursor-pointer flex-col rounded-10 border p-2.5 text-left ${
                      pax === s.pax
                        ? 'border-orange bg-orange-tint/60'
                        : 'border-hairline bg-white hover:border-orange'
                    }`}
                  >
                    <span className="text-12 font-semibold text-muted">
                      {fmt(s.pax)} {locale === 'bn' ? 'জন' : s.pax === 1 ? 'person' : 'people'}
                    </span>
                    <strong className="font-display text-15 font-extrabold text-orange-deep">
                      {formatBdt(s.price, locale)}
                    </strong>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-14 border border-hairline bg-white p-4">
        <div>
          <h3 className="text-15 font-bold text-ink">{dMsg.roomsHeading || 'Price per person by room'}</h3>
          <ul className="mt-2 flex list-none flex-col divide-y divide-hairline-faint p-0 text-14">
            <li className="flex items-center justify-between py-2">
              <span>{messages.booking?.roomTriple || 'Triple sharing'}</span>
              <strong className="font-display text-15 font-extrabold">{formatBdt(triplePrice, locale)}</strong>
            </li>
            <li className="flex items-center justify-between py-2">
              <span>{messages.booking?.roomTwin || 'Twin sharing'}</span>
              <strong className="font-display text-15 font-extrabold">{formatBdt(twinPrice, locale)}</strong>
            </li>
            <li className="flex items-center justify-between py-2">
              <span>Single (+{fmt(pkg.roomRates?.singleSupplementPercent ?? 15)}%)</span>
              <strong className="font-display text-15 font-extrabold">{formatBdt(singlePrice, locale)}</strong>
            </li>
          </ul>
        </div>
        <div className="flex items-center justify-between border-t border-hairline pt-3">
          <div>
            <span className="block text-11.5 text-muted">
              {dMsg.groupTotal || 'Group total'} ({fmt(pax)})
            </span>
            <strong className="font-display text-20 font-extrabold text-orange-deep">
              {formatBdt(triplePrice * pax, locale)}
            </strong>
          </div>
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
        </div>
      </div>
    </div>
  );
}
