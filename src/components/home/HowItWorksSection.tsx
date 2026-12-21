'use client';

import React from 'react';
import { useSite } from '@/context/SiteContext';
import { SectionHeading } from '@/components/ui';
import { toBanglaDigits } from '@/lib/format';

export function HowItWorksSection() {
  const { locale, messages } = useSite();
  const howSteps = messages.how?.steps || [];
  const fmt = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));

  if (!howSteps.length) return null;

  return (
    <section id="how" className="border-y border-hairline-soft bg-paper-alt">
      <div className="mx-auto flex max-w-site flex-col gap-8 px-section-x py-section-y">
        <SectionHeading
          heading={locale === 'bn' ? 'বুকিং যেভাবে হয়' : 'How booking works'}
          sub={locale === 'bn' ? 'Four steps from inquiry to departure' : null}
        />
        <ol className="m-0 grid-auto-fit-220 grid list-none gap-4.5 p-0">
          {howSteps.map((step: any, idx: number) => (
            <li
              key={step.title || idx}
              data-reveal="true"
              className="flex flex-col gap-2.5 rounded-20 border border-hairline bg-white p-6"
            >
              <span className="font-display text-13 font-extrabold tracking-step text-orange">
                STEP {fmt(idx + 1)}
              </span>
              <span className="text-18 leading-1.3 font-semibold">{step.title}</span>
              <span className="text-14 leading-1.625 text-muted">{step.body}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
