'use client';

import React, { useMemo } from 'react';
import { useSite } from '@/context/SiteContext';
import { Button, SectionHeading } from '@/components/ui';
import { filterPackages, destinationKeyOf } from '@/lib/package-filter';
import { PackageCard } from './PackageCard';

export function PackageExplorer({ heading }: { heading?: React.ReactNode }) {
  const { locale, siteContent, messages, filters, setFilters, resetFilters } = useSite();
  const packages = siteContent.packages || [];
  const destinations = siteContent.destinations || [];
  const pMsg = messages.packages || {};

  const filtered = useMemo(() => filterPackages(packages, filters), [packages, filters]);

  const chipClass = (active: boolean) =>
    `cursor-pointer rounded-pill border-chip px-4 py-2 text-13 font-semibold transition-colors ${
      active
        ? 'border-blue bg-blue text-white'
        : 'border-input bg-white text-ink-deep hover:border-orange hover:text-orange'
    }`;

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-7 px-section-x py-section-y">
      <div className="flex flex-wrap items-end justify-between gap-5">
        {heading || (
          <SectionHeading
            heading={locale === 'bn' ? 'ট্যুর প্যাকেজ' : 'Tour packages'}
            sub={locale === 'bn' ? 'Tour packages · prices per person in BDT' : null}
          />
        )}
        <div role="group" aria-label="Filter by destination" className="flex flex-wrap gap-2">
          <button
            type="button"
            className={chipClass(filters.destination === 'all')}
            onClick={() => setFilters((f) => ({ ...f, destination: 'all' }))}
          >
            {pMsg.filterAll || 'All'}
          </button>
          {destinations.map((d: any) => {
            const key = destinationKeyOf(d);
            return (
              <button
                key={key}
                type="button"
                className={chipClass(filters.destination === key)}
                onClick={() => setFilters((f) => ({ ...f, destination: key }))}
              >
                {d.label || d.name}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-16 border border-dashed border-input bg-white p-12 text-center text-muted">
          <p>{pMsg.empty || 'No packages match this filter yet.'}</p>
          <Button variant="outlineBlue" size="sm" onClick={resetFilters} className="mt-3.5">
            {pMsg.reset || 'Show all packages'}
          </Button>
        </div>
      ) : (
        <div className="grid-auto-fill-320 grid gap-5.5" data-testid="packages-grid">
          {filtered.map((pkg: any) => (
            <PackageCard key={pkg.slug} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}
