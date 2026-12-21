'use client';

import React from 'react';
import {
  SiteHeader,
  SiteFooter,
  ScrollProgress,
  RevealObserver,
  WhatsAppFab,
  ChatAssistant,
  CookieConsentBanner,
} from '@/components/layout';
import { ModalHost } from '@/components/Modals';

export function PublicPageShell({
  pathname = '/',
  children,
}: {
  pathname?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <a
        href="#main"
        className="sr-only z-80 rounded-pill bg-ink-deep px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <SiteHeader pathname={pathname} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <WhatsAppFab />
      <ChatAssistant />
      <CookieConsentBanner />
      <ModalHost />
      <RevealObserver />
    </div>
  );
}
