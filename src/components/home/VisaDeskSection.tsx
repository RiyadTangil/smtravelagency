'use client';

import React from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { Button, SectionHeading } from '@/components/ui';
import { DownloadPdfButton } from '@/components/layout';
import { formatBdt } from '@/lib/format';

export function VisaDeskSection() {
  const { locale, siteContent, agency } = useSite();
  const visaCountries = siteContent.visaCountries || [];
  const prefix = locale === 'en' ? '/en' : '';

  if (agency.features.visas === false || !visaCountries.length) return null;

  return (
    <section id="visa" className="border-t border-hairline-soft bg-paper-soft">
      <div className="mx-auto flex max-w-site flex-col gap-7 px-section-x py-section-y">
        <SectionHeading
          heading={locale === 'bn' ? 'ভিসা সেবা' : 'Visa services'}
          sub={
            locale === 'bn'
              ? 'যে দেশগুলোর ভিসা আমরা করে দিই — কী কাগজপত্র লাগে, কত সময় লাগে আর খরচ কত।'
              : 'The countries we process visas for — what each needs, how long it takes and what it costs.'
          }
        />
        <div className="grid-auto-fit-260 grid gap-4" data-testid="visa-countries">
          {visaCountries.map((country: any) => {
            const firstSvc = country.services?.[0];
            const waText =
              locale === 'bn'
                ? `আসসালামু আলাইকুম, ${country.country}-এর ${firstSvc?.visaType || 'ভিসা'} সম্পর্কে জানতে চাই।`
                : `Hello, I would like to know about the ${firstSvc?.visaType || 'Visa'} for ${country.country}.`;

            return (
              <article
                key={country.code || country.key}
                data-reveal="true"
                className="flex flex-col gap-3.5 rounded-18 border border-hairline bg-white p-5 shadow-card"
              >
                <h3 className="flex items-center gap-2.5 text-19 font-semibold">
                  {country.code && country.code !== 'Schengen' && (
                    <span
                      aria-hidden="true"
                      className="inline-flex h-6 min-w-8 items-center justify-center rounded-6 border border-hairline bg-paper-alt px-1.5 font-display text-11 font-bold tracking-caps-print text-ink"
                    >
                      {country.code}
                    </span>
                  )}
                  {country.country}
                </h3>
                <ul className="m-0 flex list-none flex-col gap-3 p-0">
                  {(country.services || []).map((svc: any) => (
                    <li
                      key={svc.slug}
                      className="flex flex-col gap-1 border-t border-hairline-faint pt-3 first:border-t-0 first:pt-0"
                    >
                      <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        <span className="text-15 font-semibold">{svc.visaType}</span>
                        <span className="font-display text-15 font-bold text-orange-deep">
                          {formatBdt(svc.price, locale)}
                          <span className="ml-1 font-sans text-12 font-normal text-muted">
                            {locale === 'bn' ? 'জনপ্রতি' : 'per person'}
                          </span>
                        </span>
                      </span>
                      <span className="text-13 text-muted">
                        {locale === 'bn'
                          ? `প্রসেসিং: ${svc.processing || 'জানতে যোগাযোগ করুন'}`
                          : `Processing: ${svc.processing || 'ask us — we’ll tell you'}`}
                      </span>
                      <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <Link
                          href={`${prefix}/visa/${svc.slug}`}
                          className="text-13 font-semibold text-blue hover:text-orange"
                        >
                          {locale === 'bn' ? 'কী কী লাগবে ও বিস্তারিত →' : 'Requirements & details →'}
                        </Link>
                        <DownloadPdfButton
                          href={`/api/v1/portal/downloads/visas/${svc.slug}?locale=${locale}`}
                          label={locale === 'bn' ? 'PDF ডাউনলোড' : 'Download PDF'}
                        />
                      </span>
                    </li>
                  ))}
                </ul>
                <Button
                  variant="outlineWhatsapp"
                  size="sm"
                  external
                  href={`https://wa.me/${agency.whatsappDigits}?text=${encodeURIComponent(waText)}`}
                  className="mt-auto self-start"
                >
                  {locale === 'bn' ? 'এই ভিসা নিয়ে জানতে চাই' : 'Ask about this visa'}
                </Button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
