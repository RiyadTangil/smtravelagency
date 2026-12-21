'use client';

import React from 'react';
import { useSite } from '@/context/SiteContext';
import { SectionHeading } from '@/components/ui';
import { toBanglaDigits } from '@/lib/format';

export function ServicesSection() {
  const { locale, siteContent } = useSite();
  const services = siteContent.services || [];
  if (!services.length) return null;

  return (
    <section id="services" className="mx-auto w-full max-w-site px-section-x py-section-y">
      <SectionHeading
        heading={locale === 'bn' ? 'আমাদের সেবা' : 'Our services'}
        sub={locale === 'bn' ? 'Our services' : null}
        className="mb-9"
      />
      <div className="grid-auto-fit-240 grid gap-4.5">
        {services.map((svc: any, idx: number) => {
          const numStr = String(idx + 1).padStart(2, '0');
          return (
            <div
              key={svc.key || svc.title || idx}
              data-reveal="true"
              className="flex flex-col gap-2 rounded-20 border border-hairline bg-white p-6.5 transition duration-250 ease-lift hover:-translate-y-1.5 hover:border-hairline-hover hover:shadow-card"
            >
              <span className="mb-1.5 flex size-10 items-center justify-center rounded-12 bg-linear-135/srgb from-blue to-blue-deep font-display text-14 font-bold text-white">
                {locale === 'bn' ? toBanglaDigits(numStr) : numStr}
              </span>
              <h3 className="text-22 font-semibold">{svc.title}</h3>
              {locale === 'bn' && svc.subtitle && (
                <p className="font-display text-16 font-semibold text-blue">{svc.subtitle}</p>
              )}
              <p className="mt-1 text-15 leading-1.65 text-muted">{svc.body || svc.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
