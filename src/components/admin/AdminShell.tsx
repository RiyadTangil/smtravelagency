'use client';

import React from 'react';
import Link from 'next/link';
import { Badge, Button } from '@/components/ui';
import {
  ADMIN_NAV_ITEMS,
  type AdminQueues,
  type AdminSection,
  type AdminUser,
} from './admin-api';

export function AdminShell({
  admin,
  activeSection,
  onSelectSection,
  onLogout,
  queues,
  children,
}: {
  admin: AdminUser;
  activeSection: AdminSection;
  onSelectSection: (s: AdminSection) => void;
  onLogout: () => void;
  queues: AdminQueues;
  children: React.ReactNode;
}) {
  const currentNav = ADMIN_NAV_ITEMS.find((i) => i.key === activeSection);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col gap-4 bg-ink-deep p-4 text-white lg:w-64 lg:p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <strong className="block font-display text-16 font-extrabold">Bhabaghure OTA</strong>
            <span className="text-11.5 text-on-navy">{admin.name}</span>
          </div>
          <Badge tone="orange">{admin.role}</Badge>
        </div>

        <nav className="flex flex-wrap gap-1.5 lg:flex-col">
          {ADMIN_NAV_ITEMS.map((item) => {
            const active = item.key === activeSection;
            const count = item.queueKey ? queues[item.queueKey] || 0 : 0;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectSection(item.key)}
                className={`flex cursor-pointer items-center justify-between rounded-12 border-0 px-3 py-2 text-left text-13.5 font-semibold transition ${
                  active
                    ? 'bg-orange-deep text-white'
                    : 'bg-transparent text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {count > 0 && (
                  <span className="rounded-pill bg-white/20 px-2 py-0.5 text-11 font-bold text-white">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-wrap gap-2 border-t border-white/10 pt-3">
          <Link href="/en" className="text-12.5 font-semibold text-on-navy hover:text-white">
            ↗ Live Website
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="ml-auto cursor-pointer border-0 bg-transparent text-12.5 font-semibold text-orange-soft hover:underline"
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-5 lg:p-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <h1 className="font-display text-24 font-extrabold text-ink">{currentNav?.label}</h1>
            <p className="m-0 text-13 text-muted">{currentNav?.shortDesc}</p>
          </div>
          <Button variant="outlineInk" size="xs" href="/en/portal">
            Preview Customer Portal →
          </Button>
        </header>
        {children}
      </main>
    </div>
  );
}
