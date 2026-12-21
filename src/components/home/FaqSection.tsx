'use client';

import React, { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { SectionHeading } from '@/components/ui';

export function FaqList({ items }: { items?: { q: string; a: string }[] }) {
  const { siteContent } = useSite();
  const list = items || siteContent.faqs || [];
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="flex flex-col gap-3">
      {list.map((item: any, idx: number) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q || idx}
            className="rounded-16 border border-hairline bg-white px-5.5 py-4.5"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent p-0 text-left font-display text-16.5 font-semibold text-ink-deep"
            >
              <span>{item.q}</span>
              <span
                aria-hidden="true"
                className={`flex size-7 shrink-0 items-center justify-center rounded-full font-display text-18 leading-none transition-transform duration-200 ${
                  isOpen ? 'rotate-45 bg-blue text-white' : 'bg-paper-alt text-ink-deep'
                }`}
              >
                +
              </span>
            </button>
            {isOpen && (
              <p className="mt-3 border-t border-hairline-faint pt-3 text-14.5 leading-1.65 text-ink-body">
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function FaqSection() {
  const { locale, siteContent } = useSite();
  const faqs = siteContent.faqs || [];
  if (!faqs.length) return null;

  return (
    <section id="faq" className="border-t border-hairline bg-orange-wash">
      <div className="mx-auto flex max-w-narrow flex-col gap-7 px-section-x py-section-y">
        <SectionHeading
          heading={locale === 'bn' ? 'সাধারণ জিজ্ঞাসা' : 'Frequently asked questions'}
          sub={locale === 'bn' ? 'Frequently asked questions' : null}
        />
        <FaqList items={faqs} />
      </div>
    </section>
  );
}
