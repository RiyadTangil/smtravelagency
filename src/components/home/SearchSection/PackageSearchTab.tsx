'use client';

import React, { useMemo } from 'react';
import { useSite } from '@/context/SiteContext';
import { NumberStepper, Button } from '@/components/ui';
import { filterPackages, destinationKeyOf } from '@/lib/package-filter';
import { toBanglaDigits } from '@/lib/format';

export function PackageSearchTab() {
  const { locale, messages, siteContent, filters, setFilters, resetFilters } = useSite();
  const s = messages.search || {};
  const destinations = siteContent.destinations || [];
  const packages = siteContent.packages || [];
  const maxTravellers = siteContent.pricing?.maxTravellers || 20;

  const matchingCount = useMemo(
    () => filterPackages(packages, filters).length,
    [packages, filters]
  );

  const fmt = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));
  const selectCls =
    'h-10.5 w-full rounded-10 border border-input bg-white px-3 text-14 text-ink focus:border-blue focus:outline-none';

  const scrollToPackages = () => {
    document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col gap-3.5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="flex flex-col gap-1 text-12 font-semibold text-muted">
          <span>{s.destination || 'Destination'}</span>
          <select
            value={filters.destination}
            onChange={(e) => setFilters((f) => ({ ...f, destination: e.target.value }))}
            className={selectCls}
          >
            <option value="all">{s.allDestinations || 'All destinations'}</option>
            {destinations.map((d: any) => {
              const key = destinationKeyOf(d);
              return (
                <option key={key} value={key}>
                  {d.name || d.label}
                </option>
              );
            })}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-12 font-semibold text-muted">
          <span>{s.date || 'Travel date'}</span>
          <input
            type="date"
            value={filters.date}
            onChange={(e) => setFilters((f) => ({ ...f, date: e.target.value }))}
            className={selectCls}
          />
        </label>

        <div className="flex flex-col gap-1 text-12 font-semibold text-muted">
          <span>{s.travellers || 'Travellers'}</span>
          <NumberStepper
            value={filters.pax}
            min={1}
            max={maxTravellers}
            formatValue={fmt}
            onChange={(pax) => setFilters((f) => ({ ...f, pax }))}
          />
        </div>

        <label className="flex flex-col gap-1 text-12 font-semibold text-muted">
          <span>{s.budget || 'Budget / person'}</span>
          <select
            value={filters.budget}
            onChange={(e) => setFilters((f) => ({ ...f, budget: e.target.value as any }))}
            className={selectCls}
          >
            <option value="any">{s.budgetAny || 'Any budget'}</option>
            <option value="low">{s.budgetLow || 'Up to ৳ 15,000'}</option>
            <option value="mid">{s.budgetMid || '৳ 15,000 – ৳ 30,000'}</option>
            <option value="high">{s.budgetHigh || 'Above ৳ 30,000'}</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-12 font-semibold text-muted">
          <span>{s.hotelCategory || 'Hotel category'}</span>
          <select
            value={filters.hotelCategory}
            onChange={(e) =>
              setFilters((f) => ({ ...f, hotelCategory: e.target.value as '3' | '4' | '5' }))
            }
            className={selectCls}
          >
            <option value="3">3 ★ Standard</option>
            <option value="4">4 ★ Superior</option>
            <option value="5">5 ★ Luxury</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-13 text-muted">
          <strong className="font-display text-ink">{fmt(matchingCount)}</strong>{' '}
          {locale === 'bn' ? 'টি প্যাকেজ পাওয়া গেছে' : 'matching packages'}
          {(filters.destination !== 'all' || filters.budget !== 'any' || filters.date) && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-3 cursor-pointer border-0 bg-transparent p-0 text-12.5 font-semibold text-blue hover:text-orange"
            >
              {s.reset || 'Reset filters'}
            </button>
          )}
        </span>
        <Button variant="cta" size="md" onClick={scrollToPackages}>
          {s.cta || (locale === 'bn' ? 'প্যাকেজ দেখুন' : 'Show packages')} →
        </Button>
      </div>
    </div>
  );
}
