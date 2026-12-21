'use client';

import React from 'react';
import { useSite } from '@/context/SiteContext';

export function PartnersSection() {
  const { locale, siteContent, agency } = useSite();
  const partners = siteContent.partners || [];
  if (agency.features.partners === false || !partners.length) return null;

  return (
    <section id="partners" className="border-t border-hairline-soft bg-paper-soft">
      <div className="mx-auto flex max-w-site flex-col items-center gap-5 px-section-x py-10">
        <h2
          data-reveal="true"
          className="font-display text-13 font-bold tracking-eyebrow text-muted-label uppercase"
        >
          {locale === 'bn' ? 'আমাদের এয়ারলাইন পার্টনার' : 'Our airline partners'}
        </h2>
        <ul
          className="m-0 flex list-none flex-wrap items-center justify-center gap-3 p-0"
          data-testid="airline-partners"
        >
          {partners.map((partner: any) => (
            <li key={partner.key || partner.name} data-reveal="true">
              <a
                href={partner.url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-16 w-36 items-center justify-center rounded-14 border border-hairline bg-white px-3 transition duration-300 ease-lift hover:-translate-y-1 hover:border-hairline-hover hover:shadow-card-soft"
              >
                <img
                  src={partner.logo?.url || partner.logoUrl}
                  alt={partner.name}
                  width={220}
                  height={80}
                  sizes="150px"
                  className="h-9 w-auto max-w-32 object-contain opacity-85 transition duration-300 ease-lift group-hover:opacity-100"
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
