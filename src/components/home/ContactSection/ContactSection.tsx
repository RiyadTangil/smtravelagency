'use client';

import React from 'react';
import { useSite } from '@/context/SiteContext';
import { SectionHeading } from '@/components/ui';
import { toBanglaDigits } from '@/lib/format';
import { InquiryForm } from './InquiryForm';

export function ContactSection() {
  const { locale, agency } = useSite();
  const close12 = agency.closesHour > 12 ? agency.closesHour - 12 : agency.closesHour;
  const hoursText =
    locale === 'bn'
      ? `সকাল ${toBanglaDigits(agency.opensHour)}টা – সন্ধ্যা ${toBanglaDigits(close12)}টা, প্রতিদিন`
      : `${agency.opensHour}:00 AM – ${close12}:00 PM daily`;

  return (
    <section
      id="contact"
      className="bg-linear-135/srgb from-blue-deep via-blue-ink via-60% to-rust text-white"
    >
      <div className="mx-auto grid-auto-fit-300 grid max-w-site items-start gap-fluid-28-40 px-section-x py-section-y">
        <div className="flex flex-col gap-4.5">
          <SectionHeading
            light
            heading={
              locale === 'bn'
                ? 'আপনার পরবর্তী ট্রিপ প্ল্যান করি?'
                : 'Let us plan your next trip'
            }
          />
          {locale === 'bn' && (
            <p className="font-display text-18 opacity-90">
              Let&apos;s plan your next trip. Call, message, or send an inquiry.
            </p>
          )}
          <div className="flex flex-col gap-3 text-16">
            <div>
              <span className="block text-13 opacity-70">
                {locale === 'bn' ? 'ফোন · Phone' : 'Phone'}
              </span>
              <a
                href={`tel:${agency.phoneClean}`}
                className="font-display text-fluid-19-22 font-semibold text-orange-light hover:text-white"
              >
                {locale === 'bn' ? toBanglaDigits(agency.phone) : agency.phone}
              </a>
            </div>
            <div>
              <span className="block text-13 opacity-70">
                {locale === 'bn' ? 'ইমেইল · Email' : 'Email'}
              </span>
              <a href={`mailto:${agency.email}`} className="text-white hover:text-orange-light">
                {agency.email}
              </a>
            </div>
            <div>
              <span className="block text-13 opacity-70">
                {locale === 'bn' ? 'অফিস · Office' : 'Office'}
              </span>
              <span>{agency.address}</span>
            </div>
            <div>
              <span className="block text-13 opacity-70">
                {locale === 'bn' ? 'সময় · Hours' : 'Hours'}
              </span>
              {hoursText}
            </div>
            <div>
              <span className="block text-13 opacity-70">
                {locale === 'bn' ? 'ফেসবুক · Facebook' : 'Facebook'}
              </span>
              <a
                href={agency.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-orange-light"
              >
                {agency.facebook.replace(/^https?:\/\/(www\.)?/, '')}
              </a>
            </div>
          </div>
        </div>
        <InquiryForm />
      </div>
    </section>
  );
}
