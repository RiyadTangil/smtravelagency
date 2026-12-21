'use client';

import React from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { NewsletterBar } from './NewsletterBar';

export function SiteFooter() {
  const { locale, messages, agency } = useSite();
  const footer = messages.footer || {};
  const nav = messages.nav || {};
  const prefix = locale === 'en' ? '/en' : '';

  const socialBtnCls =
    'flex size-10 items-center justify-center rounded-full border border-white/20 bg-white/8 text-white transition duration-200 ease-lift hover:-translate-y-0.5 hover:border-orange hover:bg-orange hover:text-white';

  return (
    <>
      <NewsletterBar />
      <footer className="bg-navy-abyss px-5 py-6 text-center text-13 text-white opacity-85">
        <img
          src={agency.logoLightUrl}
          alt={agency.brandName}
          width={852}
          height={378}
          className="mx-auto mb-2.5 block h-logo-footer w-auto"
        />

        <ul
          aria-label={footer.social || 'Follow us'}
          className="mx-auto mb-3.5 flex list-none flex-wrap justify-center gap-2.5 p-0"
          data-testid="footer-social"
        >
          <li>
            <a href={agency.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className={socialBtnCls}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="block size-4.5 fill-current">
                <path d="M9.1 23.69v-7.98H6.63v-3.67H9.1v-1.58c0-4.09 1.85-5.98 5.86-5.98.4 0 .96.04 1.47.1.39.05.77.11 1.14.2v3.32l-.65-.03-.73-.01c-.71 0-1.26.1-1.68.31-.28.14-.51.35-.68.62-.26.42-.37 1-.37 1.75v1.3h3.92l-.39 2.1-.29 1.57h-3.24v8.24C19.4 23.24 24 18.18 24 12.04c0-6.63-5.37-12-12-12S0 5.42 0 12.04c0 5.63 3.87 10.35 9.1 11.65Z" />
              </svg>
            </a>
          </li>
          <li>
            <a href={agency.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={socialBtnCls}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="block size-4.5 fill-none stroke-current" strokeWidth={2.2}>
                <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.4" />
                <circle cx="12" cy="12" r="4.3" />
                <circle cx="17.6" cy="6.4" r="1.25" className="fill-current stroke-none" />
              </svg>
            </a>
          </li>
          <li>
            <a href={agency.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className={socialBtnCls}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="block size-4.5 fill-current">
                <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.87.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />
              </svg>
            </a>
          </li>
          <li>
            <a href={`https://wa.me/${agency.whatsappDigits}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className={socialBtnCls}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="block size-4.5 fill-current">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.5 14.2c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.7-3-1.3-5-4.4-5.1-4.6-.1-.2-1.2-1.6-1.2-3.1 0-1.5.8-2.2 1.1-2.5.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.5.8 1.9.8 2 .1.2.1.3 0 .5-.1.2-.2.3-.3.5-.2.2-.3.4-.5.5-.2.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.2.7-.1.3.1 1.8.8 2.1 1 .3.2.5.2.6.4.1.1.1.8-.1 1.4Z" />
              </svg>
            </a>
          </li>
        </ul>

        <nav aria-label={footer.explore || 'Explore'} className="mb-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
          <a href={`${prefix}/#packages`} className="text-white hover:text-orange-light">{nav.packages || 'Packages'}</a>
          <a href={`${prefix}/#departures`} className="text-white hover:text-orange-light">{nav.departures || 'Departures'}</a>
          <a href={`${prefix}/#visa`} className="text-white hover:text-orange-light">{nav.sheet?.visa || 'Visa services'}</a>
          <a href={`${prefix}/#about`} className="text-white hover:text-orange-light">{nav.about || 'About'}</a>
          {agency.features.team !== false && (
            <Link href={`${prefix}/ourteam`} className="text-white hover:text-orange-light">{nav.sheet?.team || 'Our team'}</Link>
          )}
          {agency.features.blog && (
            <Link href={`${prefix}/blog`} className="text-white hover:text-orange-light">Blog</Link>
          )}
          <a href={`${prefix}/#faq`} className="text-white hover:text-orange-light">{nav.sheet?.faq || 'FAQ'}</a>
          <a href={`${prefix}/#contact`} className="text-white hover:text-orange-light">{nav.contact || 'Contact'}</a>
          <Link href={`${prefix}/portal`} className="text-white hover:text-orange-light">My Account</Link>
          <Link href={`${prefix}/privacy`} className="text-white hover:text-orange-light">Privacy</Link>
          <Link href={`${prefix}/terms`} className="text-white hover:text-orange-light">Terms</Link>
        </nav>

        <p className="mb-1.5 flex flex-wrap justify-center gap-x-3 gap-y-1">
          <a href={`tel:${agency.phoneClean}`} className="text-white hover:text-orange-light">{agency.phone}</a>
          <span aria-hidden="true">·</span>
          <a href={`mailto:${agency.email}`} className="text-white hover:text-orange-light">{agency.email}</a>
        </p>

        <p className="mb-1.5">{agency.address}</p>
        <p className="mb-2">
          {(footer.licence || 'Civil Aviation registration no. {licence}').replace('{licence}', agency.civilAviationNo)}
        </p>

        <div className="mx-auto mb-3 max-w-6xl overflow-x-auto px-1 pb-1">
          <img
            src="/payments/pay-with-sslcommerz.png"
            alt={footer.payWith || 'Pay with SSLCommerz'}
            width={9561}
            height={314}
            className="mx-auto h-9 w-auto max-w-none rounded-6 bg-white px-2 py-1"
          />
        </div>

        <p>
          {(footer.copyright || `© {year} ${agency.companyName} · Bangladesh`).replace(
            '{year}',
            locale === 'bn' ? '২০২৬' : '2026'
          )}
        </p>
      </footer>
    </>
  );
}
