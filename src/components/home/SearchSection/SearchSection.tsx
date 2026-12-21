'use client';

import React, { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { Tabs } from '@/components/ui';
import { PackageSearchTab } from './PackageSearchTab';
import { AirQuoteTab } from './AirQuoteTab';
import { HotelQuoteTab } from './HotelQuoteTab';
import { VisaSearchTab } from './VisaSearchTab';

export function SearchSection() {
  const { locale, messages, agency } = useSite();
  const s = messages.search || {};
  const [tab, setTab] = useState<'trip' | 'air' | 'hotel' | 'visa'>('trip');

  const tabItems = [
    { key: 'trip' as const, label: s.tabs?.trip || (locale === 'bn' ? 'ট্যুর প্যাকেজ' : 'Tour packages') },
    { key: 'air' as const, label: s.tabs?.air || (locale === 'bn' ? 'এয়ার টিকেট' : 'Air tickets') },
    { key: 'hotel' as const, label: s.tabs?.hotel || (locale === 'bn' ? 'হোটেল' : 'Hotels') },
    ...(agency.features.visas !== false
      ? [{ key: 'visa' as const, label: s.tabs?.visa || (locale === 'bn' ? 'ভিসা' : 'Visa') }]
      : []),
  ];

  return (
    <section id="search" className="border-b border-hairline-soft bg-white">
      <div className="mx-auto flex w-full max-w-site flex-col gap-3.5 px-section-x py-5">
        <Tabs items={tabItems} activeKey={tab} onChange={setTab} ariaLabel="Travel search modes" />
        <div className="rounded-18 border border-hairline bg-paper-alt p-4 sm:p-5">
          {tab === 'trip' && <PackageSearchTab />}
          {tab === 'air' && <AirQuoteTab />}
          {tab === 'hotel' && <HotelQuoteTab />}
          {tab === 'visa' && <VisaSearchTab />}
        </div>
      </div>
    </section>
  );
}
