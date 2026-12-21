'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  adminFetch,
  type AdminQueues,
  type AdminSection,
  type AdminUser,
} from './admin-api';
import { AdminLoginCard } from './AdminLoginCard';
import { AdminShell } from './AdminShell';
import { DashboardPanel } from './panels/DashboardPanel';
import { BookingsPanel } from './panels/BookingsPanel';
import { PaymentsPanel } from './panels/PaymentsPanel';
import { DocumentsPanel } from './panels/DocumentsPanel';
import { QuotationsPanel } from './panels/QuotationsPanel';
import { LeadsPanel } from './panels/LeadsPanel';
import { SupportPanel } from './panels/SupportPanel';
import { PackagesPanel } from './panels/PackagesPanel';
import { VisasCouponsPanel } from './panels/VisasCouponsPanel';
import { CmsReviewsPanel } from './panels/CmsReviewsPanel';
import { SettingsPanel } from './panels/SettingsPanel';

const EMPTY_QUEUES: AdminQueues = {
  pendingPayments: 0,
  pendingDocuments: 0,
  openTickets: 0,
  newLeads: 0,
  unapprovedReviews: 0,
};

export function AdminApp() {
  const [checking, setChecking] = useState(true);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [section, setSection] = useState<AdminSection>('dashboard');
  const [queues, setQueues] = useState<AdminQueues>(EMPTY_QUEUES);

  const refreshQueues = useCallback(async () => {
    try {
      const data = await adminFetch<{ queues: AdminQueues }>('/api/v1/admin/overview');
      if (data?.queues) setQueues(data.queues);
    } catch {}
  }, []);

  useEffect(() => {
    adminFetch<{ authenticated: boolean; admin: AdminUser | null }>('/api/v1/admin/auth')
      .then((res) => {
        if (res.authenticated && res.admin) {
          setAdmin(res.admin);
          refreshQueues();
        }
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, [refreshQueues]);

  const handleLogout = async () => {
    await adminFetch('/api/v1/admin/auth', {
      method: 'POST',
      body: JSON.stringify({ action: 'logout' }),
    }).catch(() => {});
    setAdmin(null);
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-deep text-white">
        <p className="font-display text-16 font-bold">Loading Admin Operations Desk…</p>
      </div>
    );
  }

  if (!admin) {
    return (
      <AdminLoginCard
        onSuccess={(user) => {
          setAdmin(user);
          refreshQueues();
        }}
      />
    );
  }

  return (
    <AdminShell
      admin={admin}
      activeSection={section}
      onSelectSection={setSection}
      onLogout={handleLogout}
      queues={queues}
    >
      {section === 'dashboard' && <DashboardPanel onNavigate={setSection} onQueuesLoaded={setQueues} />}
      {section === 'bookings' && <BookingsPanel onMutate={refreshQueues} />}
      {section === 'payments' && <PaymentsPanel onMutate={refreshQueues} />}
      {section === 'documents' && <DocumentsPanel onMutate={refreshQueues} />}
      {section === 'quotations' && <QuotationsPanel />}
      {section === 'leads' && <LeadsPanel onMutate={refreshQueues} />}
      {section === 'support' && <SupportPanel onMutate={refreshQueues} />}
      {section === 'packages' && <PackagesPanel />}
      {section === 'visas' && <VisasCouponsPanel />}
      {section === 'cms' && <CmsReviewsPanel onMutate={refreshQueues} />}
      {section === 'settings' && <SettingsPanel />}
    </AdminShell>
  );
}
