'use client';

import React from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { PublicPageShell } from '@/components/layout/PublicPageShell';
import { DownloadPdfButton } from '@/components/layout';
import { Button } from '@/components/ui';
import { formatBdt } from '@/lib/format';

export function VisaPageView({ slug }: { slug: string }) {
  const { locale, messages, siteContent, agency } = useSite();
  const visas = siteContent.visas || [];
  const visaMsg = messages.visa || {};
  const visa = visas.find((v: any) => v.slug === slug) || visas[0];
  const prefix = locale === 'en' ? '/en' : '';

  if (!visa) return null;
  const countryName = visa.country || visa.countryName;

  return (
    <PublicPageShell pathname={`/visa/${slug}`}>
      <article className="mx-auto flex max-w-modal-md flex-col gap-6 px-section-x py-section-y">
        <Link href={`${prefix}/#visa`} className="text-14 font-semibold text-blue hover:text-orange">
          {visaMsg.backToVisas || '← All visa services'}
        </Link>

        <header className="flex flex-col gap-2">
          <span className="flex items-center gap-2.5 font-display text-13 font-bold tracking-caps-print text-orange-deep uppercase">
            {(visa.countryCode || visa.flag) && (
              <span className="inline-flex h-6 min-w-8 items-center justify-center rounded-6 border border-hairline bg-paper-alt px-1.5 font-display text-11 font-bold text-ink">
                {visa.countryCode || visa.flag}
              </span>
            )}
            {countryName}
          </span>
          <h1 className="text-fluid-30-42 leading-1.18 font-bold tracking-display">
            {countryName} — {visa.visaType}
          </h1>
        </header>

        <dl className="m-0 grid-auto-fit-200 grid gap-3 rounded-16 border border-hairline bg-paper-soft p-4">
          <div>
            <dt className="text-12 font-semibold text-muted">{visaMsg.price || 'Price'}</dt>
            <dd className="m-0 text-16 font-semibold">
              {visa.price
                ? `${formatBdt(visa.price, locale)} ${visaMsg.perPerson || 'per person'}`
                : 'Price on request'}
            </dd>
          </div>
          <div>
            <dt className="text-12 font-semibold text-muted">{visaMsg.processing || 'Processing time'}</dt>
            <dd className="m-0 text-16 font-semibold">
              {visa.processing || visa.processingTime || 'ask us — we’ll tell you'}
            </dd>
          </div>
        </dl>

        <section className="flex flex-col gap-3">
          <h2 className="text-19 font-semibold">{visaMsg.requirements || 'Requirements'}</h2>
          <div className="flex flex-col gap-4" data-testid="visa-requirements">
            {visa.requirements?.length > 0 ? (
              <ol className="m-0 flex list-decimal flex-col gap-2 pl-5 text-15 leading-1.6">
                {visa.requirements.map((item: string, i: number) => (
                  <li key={i}>{item}</li>
                ))}
              </ol>
            ) : (
              (visa.requirementGroups || []).map((grp: any, idx: number) => (
                <div key={idx} className="flex flex-col gap-2">
                  {grp.heading && <h3 className="text-16 font-semibold">{grp.heading}</h3>}
                  <ol className="m-0 flex list-decimal flex-col gap-2 pl-5 text-15 leading-1.6">
                    {(grp.items || []).map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ol>
                </div>
              ))
            )}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-16 border border-hairline bg-paper-soft px-fluid-18-28 py-4">
          <span className="text-14 text-muted">
            {visaMsg.askNote || 'Send us your questions or documents on WhatsApp.'}
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <DownloadPdfButton
              href={`/api/v1/portal/downloads/visas/${visa.slug}`}
              label={messages.download?.requirements || 'Download requirements (PDF)'}
              className="inline-flex items-center gap-1.5 rounded-pill border border-input bg-white px-4.5 py-2.25 text-13.5 font-semibold text-ink hover:border-orange hover:text-orange"
            />
            <Button
              variant="success"
              size="md"
              external
              href={`https://wa.me/${agency.whatsappDigits}?text=${encodeURIComponent(
                `Hello, I would like to know about the ${visa.visaType} for ${countryName}.`
              )}`}
            >
              {visaMsg.ask || 'Ask about this visa'}
            </Button>
          </div>
        </div>
      </article>
    </PublicPageShell>
  );
}
