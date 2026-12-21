'use client';

import React from 'react';
import { useSite } from '@/context/SiteContext';
import { SectionHeading } from '@/components/ui';
import { ReviewCards } from './ReviewCards';
import { ReviewForm } from './ReviewFormModal';

export function ReviewsSection() {
  const { locale, agency } = useSite();
  if (agency.features.reviews === false) return null;

  return (
    <section
      id="reviews"
      className="mx-auto flex w-full max-w-site flex-col gap-8 px-section-x py-section-y"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          heading={locale === 'bn' ? 'ভ্রমণকারীদের কথা' : 'What travellers say'}
        />
        <ReviewForm />
      </div>
      <ReviewCards />
    </section>
  );
}
