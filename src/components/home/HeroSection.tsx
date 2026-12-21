'use client';

import React, { useEffect, useRef } from 'react';
import { useSite } from '@/context/SiteContext';
import styles from './HeroSection.module.css';

export function HeroSection() {
  const { locale, messages, agency } = useSite();
  const hero = messages.hero || {};
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    videoRef.current?.play().catch(() => {});
  }, [agency.heroVideoUrl]);

  const lead =
    hero.lead || (locale === 'bn' ? 'ঘুরে আসুন পৃথিবী, ' : 'See the world, ');
  const highlight =
    hero.highlight || (locale === 'bn' ? 'নিশ্চিন্তে' : 'worry-free');
  const tail = hero.tail ?? (locale === 'bn' ? ' ভবঘুরের সাথে' : '');

  return (
    <section id="top" className={styles.hero}>
      <video
        ref={videoRef}
        src={agency.heroVideoUrl}
        poster={agency.heroPosterUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        className={styles.video}
      />
      <div aria-hidden="true" className={styles.scrim} />
      <div className={styles.content}>
        <h1
          className={`max-w-full whitespace-nowrap leading-1.2 font-bold drop-shadow-hero text-stroke-hero ${
            locale === 'bn' ? 'text-hero' : 'text-hero-sm'
          }`}
        >
          {lead}
          <span className="text-stroke-highlight">{highlight}</span>
          {tail}
        </h1>
      </div>
    </section>
  );
}
