'use client';

import React from 'react';
import { useSite } from '@/context/SiteContext';
import { CountUpNumber, SectionHeading } from '@/components/ui';

export function WhyUsSection() {
  const { locale, messages, siteContent } = useSite();
  const whyMsg = messages.why || messages.whyUs || {};
  const statsCfg = siteContent.stats || {};

  const stats = [
    {
      key: 'packages',
      to: statsCfg.packages || 17,
      suffix: '',
      label: whyMsg.stats?.[0]?.label || (locale === 'bn' ? 'ট্যুর প্যাকেজ' : 'Tour packages'),
    },
    {
      key: 'destinations',
      to: statsCfg.destinations || 10,
      suffix: '',
      label: whyMsg.stats?.[1]?.label || (locale === 'bn' ? 'গন্তব্য দেশ' : 'Destination countries'),
    },
    {
      key: 'reelViews',
      to: siteContent.settings?.stats?.topReelViewsThousands || 104,
      suffix: 'K',
      label: whyMsg.stats?.[2]?.label || (locale === 'bn' ? 'সর্বোচ্চ রিল ভিউ' : 'Top reel views'),
    },
    {
      key: 'bangla',
      to: siteContent.settings?.stats?.banglaSupportPercent || 100,
      suffix: '%',
      label: whyMsg.stats?.[3]?.label || (locale === 'bn' ? 'বাংলা সাপোর্ট' : 'Bangla support'),
    },
  ];

  const trust = whyMsg.trust || [
    {
      title: locale === 'bn' ? 'স্বচ্ছ মূল্য' : 'Transparent pricing',
      body:
        locale === 'bn'
          ? 'প্যাকেজে কী আছে আর কী নেই — পেমেন্টের আগেই পরিষ্কার লেখা থাকে।'
          : 'Exactly what is and is not included, written down before you pay. No hidden charges.',
    },
    {
      title: locale === 'bn' ? 'নিজস্ব গ্রুপ লিডার' : 'Your own group leader',
      body:
        locale === 'bn'
          ? 'প্রতিটি গ্রুপে আমাদের বাংলাভাষী অপারেটর সাথে থাকেন, ২৪/৭ ফোনে পাওয়া যায়।'
          : 'A Bangla-speaking operator with every group, reachable 24/7.',
    },
    {
      title: locale === 'bn' ? 'এয়ার টিকেটসহ প্যাকেজ' : 'Air ticket included',
      body:
        locale === 'bn'
          ? 'ঢাকা থেকে ফ্লাইট, হোটেল ও ট্রান্সফার একসাথে বুক করা হয়।'
          : 'Flights from Dhaka, hotels and transfers booked together.',
    },
    {
      title: locale === 'bn' ? 'নিরাপদ পেমেন্ট' : 'Secure payment',
      body:
        locale === 'bn'
          ? 'ব্যাংক ট্রান্সফার (NPSB), কার্ড, মোবাইল ব্যাংকিং বা EMI, অথবা বিকাশ।'
          : 'Bank transfer (NPSB), card, mobile banking or EMI, or bKash — your invoice arrives by email.',
    },
  ];
  const icons = ['৳', '◆', '✈', '⛨'];

  return (
    <section id="why" className="mx-auto flex w-full max-w-site flex-col gap-8 px-section-x py-section-y">
      <SectionHeading heading={locale === 'bn' ? 'কেন ভবঘুরে হলিডেজ' : 'Why Bhabaghure Holidays'} />
      <div className="grid-auto-fit-half-180 grid gap-4.5">
        {stats.map((stat) => (
          <div
            key={stat.key}
            data-reveal="true"
            className="flex flex-col gap-1 rounded-20 border border-hairline bg-white p-6"
          >
            <CountUpNumber
              to={stat.to}
              suffix={stat.suffix}
              locale={locale}
              className="font-display text-fluid-30-42 leading-1 font-extrabold text-blue"
            />
            <span className="text-15 font-semibold">{stat.label}</span>
          </div>
        ))}
      </div>
      <div className="grid-auto-fit-240 grid gap-4.5">
        {trust.map((item: any, idx: number) => (
          <div key={item.title || idx} data-reveal="true" className="flex items-start gap-3.5">
            <span
              aria-hidden="true"
              className="flex size-9.5 shrink-0 items-center justify-center rounded-11 bg-linear-135/srgb from-blue to-blue-deep text-16 text-white"
            >
              {icons[idx % icons.length]}
            </span>
            <span className="flex min-w-0 flex-col gap-0.75">
              <span className="text-16 font-semibold">{item.title}</span>
              <span className="text-14 leading-1.62 text-muted">{item.body}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
