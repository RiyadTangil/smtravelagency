'use client';

import React from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { SectionHeading } from '@/components/ui';
import { toBanglaDigits } from '@/lib/format';

export function AboutTeamSection() {
  const { locale, messages, siteContent, agency } = useSite();
  const aboutMsg = messages.about || {};
  const team = siteContent.team || [];
  const prefix = locale === 'en' ? '/en' : '';
  const fmt = (n: number | string) => (locale === 'bn' ? toBanglaDigits(n) : String(n));

  const paragraphs = [
    aboutMsg.paragraph1 ||
      (locale === 'bn'
        ? `${agency.companyName} ঢাকার আগারগাঁও থেকে পরিচালিত একটি ট্রাভেল এজেন্সি ও ট্যুর অপারেটর।`
        : `${agency.companyName} is a travel agency and tour operator working out of Agargaon, Dhaka. Group tours, domestic packages, air tickets, hotel bookings and visa support — all in one place.`),
    aboutMsg.paragraph2 ||
      (locale === 'bn'
        ? 'আমাদের প্রতিটি গ্রুপে বাংলাভাষী নিজস্ব অপারেটর থাকে, যিনি যাত্রার শুরু থেকে শেষ পর্যন্ত সঙ্গে থাকেন।'
        : 'Every group travels with our own Bangla-speaking operator, present from departure to return. What is and is not included is written down before you pay — there are no hidden charges.'),
    aboutMsg.paragraph3 ||
      (locale === 'bn'
        ? `সিভিল এভিয়েশন নিবন্ধন নম্বর ${fmt(agency.civilAviationNo)}। আমরা ব্যাংক ট্রান্সফার, কার্ড, মোবাইল ব্যাংকিং ও বিকাশে পেমেন্ট নিই।`
        : `Civil Aviation registration no. ${agency.civilAviationNo}. We accept bank transfer, card, mobile banking and bKash, and email an invoice for every booking.`),
  ];

  const close12 = agency.closesHour > 12 ? agency.closesHour - 12 : agency.closesHour;
  const facts = [
    { label: locale === 'bn' ? 'ট্যুর প্যাকেজ' : 'Tour packages', value: fmt(siteContent.stats?.packages || 17) },
    { label: locale === 'bn' ? 'গন্তব্য দেশ' : 'Destination countries', value: fmt(siteContent.stats?.destinations || 10) },
    { label: locale === 'bn' ? 'সিভিল এভিয়েশন নম্বর' : 'Civil Aviation no.', value: fmt(agency.civilAviationNo) },
    { label: locale === 'bn' ? 'প্রতিদিন খোলা' : 'Open every day', value: `${fmt(agency.opensHour)}–${fmt(close12)}` },
  ];

  return (
    <section id="about" className="border-t border-hairline-soft bg-white">
      <div className="mx-auto flex max-w-site flex-col gap-8 px-section-x py-section-y">
        <SectionHeading
          heading={locale === 'bn' ? 'আমাদের সম্পর্কে' : 'About us'}
          sub={locale === 'bn' ? `About ${agency.companyName}` : null}
        />
        <div className="grid items-start gap-fluid-20-32 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-5">
            <div data-reveal="true" className="flex flex-col gap-3.5">
              {paragraphs.map((p, i) => (
                <p key={i} className="text-15 leading-1.75 text-muted text-pretty">
                  {p}
                </p>
              ))}
            </div>
            <dl data-reveal="true" className="grid min-w-0 grid-cols-2 gap-3.5 md:grid-cols-4">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex flex-col-reverse gap-0.5 rounded-14 border border-hairline bg-paper-alt px-4 py-3.5"
                >
                  <dt className="text-12.5 leading-1.4 text-muted">{fact.label}</dt>
                  <dd className="m-0 font-display text-20 font-extrabold tracking-heading text-blue">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {agency.features.team !== false && team.length > 0 && (
            <div className="flex min-w-0 flex-col gap-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-19 font-bold tracking-heading">
                  {locale === 'bn' ? 'আমাদের টিম' : 'Our team'}
                </h3>
                <Link
                  href={`${prefix}/ourteam`}
                  className="text-14 font-semibold whitespace-nowrap text-blue hover:text-orange"
                >
                  {locale === 'bn' ? 'পুরো টিমকে দেখুন →' : 'See the whole team →'}
                </Link>
              </div>
              <ul className="m-0 grid list-none grid-cols-2 gap-3.5 p-0 md:gap-5">
                {team.slice(0, 2).map((m: any) => {
                  const photoUrl = m.image?.url || m.photoUrl;
                  return (
                    <li
                      key={m.id || m.code || m.name}
                      data-reveal="true"
                      className="group relative overflow-hidden rounded-20 border border-hairline bg-image-placeholder shadow-card-soft transition duration-280 ease-lift hover:-translate-y-1 hover:shadow-raised"
                    >
                      <div className="relative flex aspect-4/5 w-full items-center justify-center">
                        {photoUrl && (
                          <img
                            src={photoUrl}
                            srcSet={m.image?.srcSet}
                            sizes="(min-width: 1200px) 270px, 48vw"
                            alt={m.name}
                            loading="lazy"
                            className="size-full object-cover transition-transform duration-500 ease-lift group-hover:scale-105"
                          />
                        )}
                        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink-deep/92 via-ink-deep/60 to-transparent px-3 pt-10 pb-3">
                          <strong className="block text-15 leading-1.3 font-semibold text-white">
                            {m.name}
                          </strong>
                          <span className="mt-0.5 line-clamp-2 block text-12 leading-1.4 text-white/80">
                            {m.role}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
