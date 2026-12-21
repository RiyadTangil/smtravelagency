'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { Button, Tabs } from '@/components/ui';
import { PortalSignInCard } from './PortalSignInCard';
import { TripsTab } from './TripsTab/TripsTab';
import { DocumentsTab } from './DocumentsTab/DocumentsTab';
import { PaymentsTab } from './PaymentsTab/PaymentsTab';
import { SupportTab } from './SupportTab/SupportTab';
import { ProfileTab } from './ProfileTab/ProfileTab';
import type { PortalOverviewData, PortalTabKey } from './types';

export function PortalShell() {
  const { locale, messages, agency, setCustomer } = useSite();
  const pMsg = messages.portal || {};
  const homeHref = locale === 'en' ? '/en' : '/';

  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<PortalTabKey>('trips');
  const [overview, setOverview] = useState<PortalOverviewData | null>(null);

  const loadOverview = useCallback(async () => {
    const res = await fetch('/api/v1/customer/portal/overview', { cache: 'no-store' });
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (res.ok) {
      setOverview(await res.json());
      setAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    fetch('/api/v1/customer/auth', { cache: 'no-store' })
      .then((r) => r.json())
      .then(async (d) => {
        if (d.authenticated) {
          setAuthenticated(true);
          await loadOverview();
        }
      })
      .finally(() => setChecking(false));
  }, [loadOverview]);

  const handleSignOut = async () => {
    await fetch('/api/v1/customer/auth/logout', { method: 'POST' });
    try { localStorage.removeItem('bgh_customer'); } catch {}
    setCustomer(null);
    setAuthenticated(false);
    setOverview(null);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <header className="sticky top-0 z-20 border-b border-hairline bg-white/95 backdrop-blur-header">
        <div className="mx-auto flex min-h-16 max-w-portal flex-wrap items-center justify-between gap-3 px-section-x py-2">
          <div className="flex items-center gap-3">
            <Link href={homeHref}>
              <img src={agency.logoUrl} alt={agency.brandName} className="h-9 w-auto" />
            </Link>
            <Link href={homeHref} className="text-12.5 font-semibold text-muted hover:text-blue">
              ← {pMsg.backToSite || 'Back to website'}
            </Link>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="inline-flex rounded-pill border border-hairline bg-paper-alt p-0.5 text-12 font-bold">
              <Link href="/portal" className={`rounded-pill px-2.5 py-1 ${locale === 'bn' ? 'bg-blue text-white' : 'text-muted'}`}>বাং</Link>
              <Link href="/en/portal" className={`rounded-pill px-2.5 py-1 ${locale === 'en' ? 'bg-blue text-white' : 'text-muted'}`}>EN</Link>
            </div>
            {authenticated && (
              <Button variant="outlineInk" size="xs" onClick={handleSignOut}>
                {pMsg.signOut || 'Sign out'}
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-portal flex-1 px-section-x py-6 sm:py-8">
        {checking ? (
          <div className="py-16 text-center text-muted">Opening your account…</div>
        ) : !authenticated ? (
          <PortalSignInCard
            onSignedIn={async (cust) => {
              setCustomer(cust);
              try { localStorage.setItem('bgh_customer', JSON.stringify(cust)); } catch {}
              setAuthenticated(true);
              await loadOverview();
            }}
          />
        ) : (
          <div className="flex flex-col gap-6">
            <Tabs
              items={[
                { key: 'trips', label: pMsg.tabs?.trips || 'My trips', badge: overview?.bookings.length },
                { key: 'docs', label: pMsg.tabs?.docs || 'Documents' },
                { key: 'payments', label: pMsg.tabs?.payments || 'Payments' },
                { key: 'support', label: pMsg.tabs?.support || 'Support', badge: overview?.tickets.length },
                { key: 'profile', label: pMsg.tabs?.profile || 'Profile' },
              ]}
              activeKey={activeTab}
              onChange={setActiveTab}
            />
            {overview && (
              <>
                {activeTab === 'trips' && <TripsTab data={overview} onRefresh={loadOverview} onOpenTab={setActiveTab} />}
                {activeTab === 'docs' && <DocumentsTab data={overview} onRefresh={loadOverview} />}
                {activeTab === 'payments' && <PaymentsTab data={overview} />}
                {activeTab === 'support' && <SupportTab data={overview} onRefresh={loadOverview} />}
                {activeTab === 'profile' && <ProfileTab profile={overview.profile} onRefresh={loadOverview} />}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
