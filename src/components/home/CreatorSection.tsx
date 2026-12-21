'use client';

import React from 'react';
import { useSite } from '@/context/SiteContext';
import { CountUpNumber, SectionHeading } from '@/components/ui';

export function CreatorSection() {
  const { locale, siteContent, agency } = useSite();
  const creator = siteContent.creator || {};
  if (agency.features.creator === false) return null;

  const fb = creator.channels?.facebook || {};
  const yt = creator.channels?.youtube || {};
  const videos = creator.videos || [];
  const avatarUrl =
    creator.avatar?.url ||
    'https://api.bhabaghure.com.bd/storage/media/2026/09/73b4ffd7-0c44-45dc-87c7-2dd837abb871-thumb.webp';

  const channels = [
    {
      key: 'fb',
      tag: locale === 'bn' ? 'ফেসবুক' : 'Facebook',
      url: fb.url || 'https://www.facebook.com/shishirdeb.traveller/',
      handle: 'facebook.com/shishirdeb.traveller',
      banner:
        fb.banner?.url ||
        'https://api.bhabaghure.com.bd/storage/media/2026/09/7fa9716f-546c-42fb-b92e-4a1e7d66504c-detail.webp',
      accentBg: 'bg-facebook',
      ringCls: 'from-facebook via-orange-bright to-facebook',
      stats: [{ to: 1107339, label: locale === 'bn' ? 'ফলোয়ার' : 'Followers' }],
      cta: locale === 'bn' ? 'ফেসবুকে ফলো করুন' : 'Follow on Facebook',
    },
    {
      key: 'yt',
      tag: locale === 'bn' ? 'ইউটিউব' : 'YouTube',
      url: yt.url || 'https://www.youtube.com/@shishirdeb',
      handle: 'youtube.com/@shishirdeb',
      banner:
        yt.banner?.url ||
        'https://api.bhabaghure.com.bd/storage/media/2026/09/483e9bdc-58d8-4c26-9548-4bc083d4a001-detail.webp',
      accentBg: 'bg-youtube',
      ringCls: 'from-youtube via-orange-bright to-youtube',
      stats: [
        { to: 712000, label: locale === 'bn' ? 'সাবস্ক্রাইবার' : 'Subscribers' },
        { to: 295, label: locale === 'bn' ? 'ভিডিও' : 'Videos' },
      ],
      cta: locale === 'bn' ? 'ইউটিউবে সাবস্ক্রাইব করুন' : 'Subscribe on YouTube',
    },
  ];

  return (
    <section
      id="travel-host"
      data-testid="travel-host"
      className="relative isolate overflow-hidden bg-ink-deep text-white"
    >
      <div className="mx-auto flex max-w-site flex-col gap-8 px-section-x py-section-y">
        <div className="flex flex-col gap-4">
          <SectionHeading
            light
            heading={locale === 'bn' ? 'ট্রাভেল উইথ শিশির দেব' : 'Travel with Shishir Deb'}
          />
          <p className="max-w-3xl text-17 leading-1.65 text-on-navy">
            <strong className="font-semibold text-white">
              {locale === 'bn'
                ? 'ভবঘুরে হলিডেজের পেছনের ট্রাভেলার'
                : `The traveller behind ${agency.brandName}`}
            </strong>
            {' · '}
            {locale === 'bn'
              ? 'বাংলাদেশের একজন ট্রাভেল ভ্লগার। ২০১৭ সাল থেকে ভ্রমণের ভিডিও বানাচ্ছেন।'
              : 'A travel vlogger from Bangladesh, making travel videos since 2017 — first exploring Bangladesh, now travelling the world.'}
          </p>
        </div>

        <div className="grid-auto-fit-280 grid gap-5">
          {channels.map((ch) => (
            <a
              key={ch.key}
              href={ch.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col overflow-hidden rounded-22 border border-white/12 bg-white/6 text-white no-underline transition duration-300 ease-lift hover:-translate-y-1.5 hover:bg-white/10 hover:shadow-panel"
            >
              <span className="relative block aspect-16/5 overflow-hidden bg-navy-mid">
                <img
                  src={ch.banner}
                  alt=""
                  className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-ink-deep/80 to-transparent" />
                <span
                  className={`absolute top-4 left-4 rounded-pill px-3 py-1.25 text-12 font-bold text-white shadow-raised ${ch.accentBg}`}
                >
                  {ch.tag}
                </span>
              </span>
              <span className="flex flex-1 flex-col gap-4 px-5.5 pb-5.5">
                <span className="flex items-start gap-4">
                  <span className="relative -mt-11 block size-22 shrink-0">
                    <span
                      className={`absolute inset-0 rounded-pill bg-conic/srgb motion-safe:animate-ring-spin ${ch.ringCls}`}
                    />
                    <span className="absolute inset-1 overflow-hidden rounded-pill border-3 border-ink-deep bg-navy-mid">
                      <img src={avatarUrl} alt="" className="size-full object-cover" />
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-col pt-2.5">
                    <span className="truncate text-19 font-semibold text-white">
                      {locale === 'bn' ? 'শিশির দেব' : 'Shishir Deb'}
                    </span>
                    <span className="truncate text-13 text-on-navy">{ch.handle}</span>
                  </span>
                </span>
                <span className="flex flex-wrap gap-x-7 gap-y-2">
                  {ch.stats.map((st) => (
                    <span key={st.label} className="flex flex-col">
                      <CountUpNumber
                        to={st.to}
                        format="audience"
                        locale={locale}
                        className="font-display text-fluid-30-42 leading-1 font-extrabold text-white"
                      />
                      <span className="mt-1 text-12 font-semibold tracking-label text-on-navy uppercase">
                        {st.label}
                      </span>
                    </span>
                  ))}
                </span>
                <span
                  className={`mt-auto inline-flex items-center gap-2 self-start rounded-pill px-4.5 py-2.5 text-14 font-bold text-white shadow-raised ${ch.accentBg}`}
                >
                  {ch.cta} →
                </span>
              </span>
            </a>
          ))}
        </div>

        {videos.length > 0 && (
          <ul
            className="m-0 -mx-section-x flex list-none snap-x gap-4 overflow-x-auto px-section-x pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 md:grid-cols-4"
            data-testid="creator-videos"
          >
            {videos.map((v: any) => (
              <li key={v.id || v.url} className="w-72 shrink-0 snap-start sm:w-auto">
                <a
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col gap-2.5"
                >
                  <span className="relative block aspect-video overflow-hidden rounded-16 bg-navy-mid ring-1 ring-white/10">
                    <img
                      src={v.thumbnail || v.thumbnailUrl}
                      alt=""
                      className="size-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-1/2 left-1/2 flex size-12 -translate-1/2 items-center justify-center rounded-pill bg-youtube text-white shadow-raised">
                      ▶
                    </span>
                  </span>
                  <span className="line-clamp-2 text-14.5 leading-1.45 font-medium text-white/85 group-hover:text-white">
                    {v.title}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
