'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { Badge, Button, CountdownTimer, Tabs } from '@/components/ui';
import { formatBdt } from '@/lib/format';
import type { PortalOverviewData, PortalTabKey } from '../types';

export function TripsTab({
  data,
  onRefresh,
  onOpenTab,
}: {
  data: PortalOverviewData;
  onRefresh: () => void;
  onOpenTab: (t: PortalTabKey) => void;
}) {
  const { locale } = useSite();
  const prefix = locale === 'en' ? '/en' : '';
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [npsScore, setNpsScore] = useState<Record<string, number>>({});
  const [npsComment, setNpsComment] = useState<Record<string, string>>({});

  const bookings = data.bookings.filter((b) => {
    if (filter === 'completed') return b.status === 'completed';
    if (filter === 'upcoming') return b.status !== 'completed' && b.status !== 'cancelled';
    return true;
  });

  const nextTrip = data.bookings.find((b) => b.status !== 'completed' && b.status !== 'cancelled');

  const actQuote = async (quoteNumber: string, action: 'accept' | 'decline') => {
    await fetch('/api/v1/customer/portal/quotations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quoteNumber, action }),
    });
    onRefresh();
  };

  const submitNps = async (ref: string, tripTitle: string) => {
    await fetch('/api/v1/customer/portal/nps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: ref,
        tripTitle,
        score: npsScore[ref] ?? 10,
        comment: npsComment[ref] || '',
      }),
    });
    onRefresh();
  };

  return (
    <div className="flex flex-col gap-6">
      {nextTrip && (
        <div className="rounded-22 bg-ink-deep p-6 text-white shadow-card">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Badge tone="orange">Next Trip</Badge>
              <h2 className="mt-2 font-display text-22 font-extrabold">{nextTrip.packageTitle}</h2>
              <p className="mt-1 text-13.5 text-on-navy">
                {nextTrip.reference} · Departs {nextTrip.travelDate} · {nextTrip.travellersCount} travellers
              </p>
            </div>
            <CountdownTimer departsOn={nextTrip.travelDate} locale={locale} tone="dark" />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 text-12.5 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Paid in full', done: (nextTrip.paidAmount || 0) >= (nextTrip.totalAmount || 0) },
              {
                label: 'Passports',
                done: data.documents.some((d) => d.bookingReference === nextTrip.reference && d.kind === 'passport_number'),
              },
              {
                label: 'Scans verified',
                done: data.documents.some((d) => d.bookingReference === nextTrip.reference && d.kind === 'passport_scan' && d.status === 'verified'),
              },
              { label: 'Visa', done: Boolean(nextTrip.readiness?.visaArranged) },
              { label: 'Insurance', done: Boolean(nextTrip.readiness?.insuranceArranged) },
              { label: 'E-Tickets', done: Boolean(nextTrip.readiness?.eticketsIssued) },
            ].map((chk) => (
              <div key={chk.label} className="rounded-12 bg-white/10 p-2.5">
                <span className={chk.done ? 'font-bold text-green-soft' : 'text-orange-soft'}>
                  {chk.done ? '✓' : '○'} {chk.label}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <Button variant="cta" size="sm" onClick={() => onOpenTab('docs')}>Upload Documents</Button>
            <Button variant="ghostLight" size="sm" external href={`/api/v1/portal/invoices/${nextTrip.reference}`}>
              ⬇ Invoice PDF
            </Button>
            <Button variant="ghostLight" size="sm" external href={`/api/v1/portal/etickets/${nextTrip.reference}`}>
              ⬇ E-Ticket PDF
            </Button>
          </div>
        </div>
      )}

      {data.quotations.length > 0 && (
        <div className="rounded-20 border border-hairline bg-white p-5">
          <h3 className="mb-3 text-16 font-bold">Your Custom Quotations</h3>
          <div className="flex flex-col gap-3">
            {data.quotations.map((q) => (
              <div key={q.quoteNumber} className="flex flex-wrap items-center justify-between gap-3 rounded-14 bg-paper-soft p-4 text-13.5">
                <div>
                  <strong>{q.title}</strong> ({q.quoteNumber})
                  <div className="text-12 text-muted">
                    Valid until {q.validUntil} · {q.travellersCount} pax · {formatBdt(q.totalAmount, locale)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={q.status === 'converted' ? 'greenTint' : 'blueTint'}>{q.status}</Badge>
                  {q.status === 'sent' && (
                    <>
                      <Button variant="cta" size="xs" onClick={() => actQuote(q.quoteNumber, 'accept')}>Accept & Book</Button>
                      <Button variant="outlineInk" size="xs" onClick={() => actQuote(q.quoteNumber, 'decline')}>Decline</Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-17 font-bold">My Bookings</h3>
          <Tabs
            items={[
              { key: 'all', label: 'All' },
              { key: 'upcoming', label: 'Upcoming' },
              { key: 'completed', label: 'Completed' },
            ]}
            activeKey={filter}
            onChange={setFilter}
          />
        </div>

        {bookings.length === 0 ? (
          <div className="rounded-18 border border-hairline bg-white p-8 text-center text-muted">
            No bookings yet.
          </div>
        ) : (
          bookings.map((b) => (
            <div key={b.reference} className="rounded-18 border border-hairline bg-white p-5 text-14">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <strong className="font-display text-16 font-bold">{b.packageTitle}</strong>
                  <div className="text-12.5 text-muted">
                    {b.reference} · {b.travelDate} · Paid {formatBdt(b.paidAmount || 0, locale)} / {formatBdt(b.totalAmount, locale)}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={b.status === 'confirmed' || b.status === 'completed' ? 'greenTint' : 'orangeTint'}>
                    {b.status}
                  </Badge>
                  <Link
                    href={`${prefix}/booking/${b.reference}?token=${b.statusToken}`}
                    className="text-13 font-semibold text-blue hover:text-orange"
                  >
                    Pay / Details →
                  </Link>
                </div>
              </div>

              {b.status === 'completed' && !b.npsSubmitted && (
                <div className="mt-4 rounded-14 bg-paper-soft p-3.5 text-13">
                  <strong>How likely are you to recommend us? (0–10)</strong>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={npsScore[b.reference] ?? 10}
                      onChange={(e) => setNpsScore((s) => ({ ...s, [b.reference]: Number(e.target.value) }))}
                      className="w-16 rounded-8 border border-input px-2 py-1"
                    />
                    <input
                      placeholder="Optional comment…"
                      value={npsComment[b.reference] || ''}
                      onChange={(e) => setNpsComment((c) => ({ ...c, [b.reference]: e.target.value }))}
                      className="flex-1 rounded-8 border border-input px-3 py-1"
                    />
                    <Button variant="blue" size="xs" onClick={() => submitNps(b.reference, b.packageTitle)}>
                      Send
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
