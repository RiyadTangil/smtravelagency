'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { buttonClass, initialsOf } from '@/lib/format';
import { MobileMenuSheet, type NavItemDef } from './MobileMenuSheet';
import styles from './SiteHeader.module.css';

export function SiteHeader({ pathname = '/' }: { pathname?: string }) {
  const { locale, messages, agency, customer, openAuthModal, openBookingModal } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);

  const nav = messages.nav || {};
  const common = messages.common || {};
  const prefix = locale === 'en' ? '/en' : '';
  const cleanPath = pathname.replace(/^\/en(?=\/|$)/, '') || '/';
  const isHome = cleanPath === '/';
  const homeHref = prefix || '/';
  const switchHref =
    locale === 'bn' ? (cleanPath === '/' ? '/en' : `/en${cleanPath}`) : cleanPath;

  const hasTeam = agency.features.team !== false;
  const hasBlog = agency.features.blog === true;

  const desktopItems: NavItemDef[] = [
    { kind: 'section', id: 'packages', key: 'packages' },
    { kind: 'section', id: 'departures', key: 'departures' },
    { kind: 'section', id: 'about', key: 'about' },
    ...(hasTeam ? [{ kind: 'page' as const, href: `${prefix}/ourteam`, key: 'team' }] : []),
    ...(hasBlog ? [{ kind: 'page' as const, href: `${prefix}/blog`, key: 'news' }] : []),
    { kind: 'book', key: 'book' },
  ];

  const mobileItems: NavItemDef[] = [
    { kind: 'section', id: 'services', key: 'services' },
    { kind: 'section', id: 'packages', key: 'packages' },
    { kind: 'section', id: 'departures', key: 'departures' },
    { kind: 'section', id: 'visa', key: 'visa' },
    { kind: 'section', id: 'about', key: 'about' },
    ...(hasTeam ? [{ kind: 'page' as const, href: `${prefix}/ourteam`, key: 'team' }] : []),
    ...(hasBlog ? [{ kind: 'page' as const, href: `${prefix}/blog`, key: 'news' }] : []),
    { kind: 'book', key: 'book' },
    { kind: 'section', id: 'how', key: 'how' },
    { kind: 'section', id: 'faq', key: 'faq' },
    { kind: 'section', id: 'gallery', key: 'gallery' },
  ];

  const startQuickBook = () => {
    setMenuOpen(false);
    openBookingModal();
  };

  const renderSectionLink = (id: string, label: string, cls: string) =>
    isHome ? (
      <a key={id} href={`#${id}`} className={cls}>
        {label}
      </a>
    ) : (
      <Link key={id} href={`${homeHref}#${id}`} className={cls}>
        {label}
      </Link>
    );

  const logoImg = (
    <img
      src={agency.logoUrl}
      alt={agency.brandName}
      width={852}
      height={378}
      className="block h-logo-header w-auto"
    />
  );

  return (
    <header className={styles.header}>
      <div className={styles.row}>
        {isHome ? (
          <a href="#top" title={agency.brandName} className="block shrink-0 leading-none hover:opacity-85">
            {logoImg}
          </a>
        ) : (
          <Link href={homeHref} title={agency.brandName} className="block shrink-0 leading-none hover:opacity-85">
            {logoImg}
          </Link>
        )}

        <nav
          aria-label={nav.menu || 'Menu'}
          className="flex min-w-0 items-center gap-fluid-10-26 text-fluid-13.5-15 font-medium"
        >
          <span className="hidden items-center gap-fluid-10-26 md:flex">
            {desktopItems.map((item) => {
              if (item.kind === 'book') {
                return (
                  <button
                    key="book"
                    type="button"
                    onClick={startQuickBook}
                    className="cursor-pointer border-0 bg-transparent p-0 whitespace-nowrap text-ink-deep hover:text-orange"
                  >
                    {nav.book || 'Book'}
                  </button>
                );
              }
              if (item.kind === 'page' && item.href) {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="hidden whitespace-nowrap text-ink-deep hover:text-orange lg:block"
                  >
                    {nav[item.key] || (item.key === 'news' ? 'Blog' : 'Team')}
                  </Link>
                );
              }
              return renderSectionLink(
                item.id!,
                nav[item.key] || item.key,
                'whitespace-nowrap text-ink-deep hover:text-orange'
              );
            })}
          </span>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            title={nav.menu || 'Menu'}
            className="flex h-9.5 w-10.5 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-12 border border-input bg-white text-ink-deep hover:border-orange md:hidden"
          >
            <span className="block h-0.5 w-4.25 rounded-2 bg-current" />
            <span className="block h-0.5 w-4.25 rounded-2 bg-current" />
            <span className="block h-0.5 w-4.25 rounded-2 bg-current" />
          </button>

          {customer ? (
            <Link
              href={`${prefix}/portal`}
              className="flex shrink-0 items-center gap-2.25 rounded-pill border border-input bg-white py-1.25 pr-3.5 pl-1.25 whitespace-nowrap text-blue-deep hover:border-orange hover:text-orange"
            >
              <span className={styles.avatarBadge}>{initialsOf(customer.name)}</span>
              <span className="text-13.5 font-semibold">{common.myAccount || 'My account'}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              className="flex shrink-0 cursor-pointer items-center gap-1.75 rounded-pill border border-input bg-white px-3.75 py-2 text-13.5 font-semibold whitespace-nowrap text-blue-deep hover:border-orange hover:text-orange"
            >
              <span aria-hidden="true" className="text-14">◔</span>
              {nav.signIn || 'Sign in'}
            </button>
          )}

          <Link
            href={switchHref}
            hrefLang={locale === 'bn' ? 'en' : 'bn'}
            aria-label={common.switchLanguage || 'Switch language'}
            className="flex shrink-0 items-center gap-1.75 rounded-pill border border-input bg-white px-3.5 py-1.75 text-13 font-bold text-blue-deep transition-colors hover:border-orange hover:text-orange"
          >
            <span className={locale === 'bn' ? undefined : 'opacity-40'}>বাং</span>
            <span aria-hidden="true" className="h-3 w-px bg-input" />
            <span className={locale === 'en' ? undefined : 'opacity-40'}>EN</span>
          </Link>

          {renderSectionLink(
            'contact',
            nav.contact || 'Contact',
            buttonClass('cta', 'none', 'shrink-0 px-4.5 py-2.25 shadow-knob hover:-translate-y-px hover:shadow-cta')
          )}
        </nav>
      </div>

      {menuOpen && (
        <MobileMenuSheet
          items={mobileItems}
          isHome={isHome}
          homeHref={homeHref}
          cleanPath={cleanPath}
          nav={nav}
          onClose={() => setMenuOpen(false)}
          onQuickBook={startQuickBook}
        />
      )}
    </header>
  );
}
