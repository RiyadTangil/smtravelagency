'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { formatBdt } from '@/lib/format';
import { SelectField, Button } from '@/components/ui';
import { DownloadPdfButton } from '@/components/layout';

export function VisaSearchTab() {
  const { locale, messages, siteContent, agency } = useSite();
  const visaCountries = siteContent.visaCountries || [];
  const visaMsg = messages.visa || {};
  const prefix = locale === 'en' ? '/en' : '';

  const [selectedKey, setSelectedKey] = useState<string>(
    visaCountries[0]?.key || visaCountries[0]?.code || ''
  );

  const selectedCountry =
    visaCountries.find((c: any) => (c.key || c.code) === selectedKey) || visaCountries[0];

  if (!selectedCountry) return null;

  return (
    <div className="flex flex-col gap-3.5">
      <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[260px_1fr]">
        <SelectField
          label={visaMsg.selectCountry || 'Country'}
          value={selectedKey}
          onChange={(e) => setSelectedKey(e.target.value)}
        >
          {visaCountries.map((c: any) => (
            <option key={c.key || c.code} value={c.key || c.code}>
              {c.country} ({c.code})
            </option>
          ))}
        </SelectField>

        <div className="flex flex-wrap gap-2.5">
          {(selectedCountry.services || []).map((svc: any) => (
            <div
              key={svc.slug}
              className="flex flex-1 min-w-55 flex-col gap-1.5 rounded-14 border border-hairline bg-white p-3.5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <strong className="text-14.5 font-bold text-ink">{svc.visaType}</strong>
                <span className="font-display text-15 font-extrabold text-orange-deep">
                  {formatBdt(svc.price, locale)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-12.5">
                <Link
                  href={`${prefix}/visa/${svc.slug}`}
                  className="font-semibold text-blue hover:text-orange"
                >
                  {locale === 'bn' ? 'প্রয়োজনীয় কাগজপত্র →' : 'Requirements & details →'}
                </Link>
                <DownloadPdfButton
                  href={`/api/v1/portal/downloads/visas/${svc.slug}?locale=${locale}`}
                  label={locale === 'bn' ? 'PDF ডাউনলোড' : 'Download PDF'}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-end">
        <Button
          variant="outlineWhatsapp"
          size="sm"
          external
          href={`https://wa.me/${agency.whatsappDigits}?text=${encodeURIComponent(
            `Hello, I need visa support for ${selectedCountry.country}.`
          )}`}
        >
          {locale === 'bn' ? 'হোয়াটসঅ্যাপে ভিসা ডেস্ক' : 'Ask Visa Desk on WhatsApp'}
        </Button>
      </div>
    </div>
  );
}
