'use client';

import React from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { PublicPageShell } from '@/components/layout/PublicPageShell';
import { ContactSection } from '@/components/home';
import { toBanglaDigits } from '@/lib/format';

export function OurTeamPageView() {
  const { locale, messages, siteContent, agency } = useSite();
  const team = siteContent.team || [];
  const teamMsg = messages.teamPage || {};
  const prefix = locale === 'en' ? '/en' : '';
  const fmt = (n: number | string) => (locale === 'bn' ? toBanglaDigits(n) : String(n));
  const close12 = agency.closesHour > 12 ? agency.closesHour - 12 : agency.closesHour;

  const facts = [
    { label: teamMsg.count || 'People on the team', value: fmt(team.length) },
    { label: 'Tour packages', value: fmt(siteContent.stats?.packages || 17) },
    { label: 'Destination countries', value: fmt(siteContent.stats?.destinations || 10) },
    { label: 'Civil Aviation no.', value: fmt(agency.civilAviationNo) },
    { label: 'Open every day', value: `${fmt(agency.opensHour)}–${fmt(close12)}` },
  ];

  return (
    <PublicPageShell pathname="/ourteam">
      <section className="bg-ink-deep text-white">
        <div className="mx-auto flex max-w-site flex-col gap-6 px-section-x py-section-y">
          <Link href={prefix || '/'} className="self-start text-14 font-semibold text-on-navy-soft hover:text-orange-light">
            {messages.common?.backToHome || '← Back to the home page'}
          </Link>
          <div className="flex max-w-narrow flex-col gap-1.5">
            <span aria-hidden="true" className="mb-4 h-0.5 w-7 bg-orange-deep" />
            <h1 className="text-fluid-30-42 leading-1.18 font-bold tracking-display">
              {teamMsg.heading || 'Our team'}
            </h1>
            <p className="mt-3 text-16 leading-1.75 text-white/85">
              {teamMsg.intro ||
                'The people who plan your trip, book your tickets and travel with your group — from the first call to the day you are home.'}
            </p>
          </div>
          <dl className="grid-auto-fit-half-150 grid gap-3.5">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse gap-0.5 rounded-14 border border-white/12 bg-white/5 px-4 py-3.5">
                <dt className="text-12.5 text-on-navy-soft">{f.label}</dt>
                <dd className="m-0 font-display text-20 font-extrabold text-orange-light">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-site px-section-x py-section-y">
          <ul className="m-0 grid-auto-fit-half-260 grid list-none gap-3.5 p-0 md:gap-5">
            {team.map((m: any) => (
              <li
                key={m.id || m.code || m.name}
                className="group relative overflow-hidden rounded-20 border border-hairline bg-image-placeholder shadow-card-soft transition duration-280 ease-lift hover:-translate-y-1 hover:shadow-raised"
              >
                <div className="relative flex aspect-4/5 w-full items-center justify-center">
                  <img
                    src={m.image?.url || m.photoUrl}
                    alt={m.name}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink-deep/92 via-ink-deep/60 to-transparent px-3 pt-10 pb-3">
                    <strong className="block text-15 font-semibold text-white">{m.name}</strong>
                    <span className="mt-0.5 line-clamp-2 block text-12 text-white/80">{m.role}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ContactSection />
    </PublicPageShell>
  );
}
