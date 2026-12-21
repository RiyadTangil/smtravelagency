'use client';

import React from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { Badge } from '@/components/ui';
import { formatBdt } from '@/lib/format';
import type { PortalOverviewData } from '../types';

export function PaymentsTab({ data }: { data: PortalOverviewData }) {
  const { locale, messages } = useSite();
  const payMsg = messages.portal?.payments || {};
  const prefix = locale === 'en' ? '/en' : '';

  const activeBookings = data.bookings.filter((b) => b.status !== 'cancelled');
  const totalPaid = activeBookings.reduce((sum, b) => sum + (b.paidAmount || 0), 0);
  const totalDue = activeBookings.reduce(
    (sum, b) => sum + Math.max(0, (b.totalAmount || 0) - (b.paidAmount || 0)),
    0
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-18 border border-green-panel-line bg-green-panel p-5">
          <span className="text-12.5 font-semibold text-green-deep uppercase">
            {payMsg.paid || 'Total paid'}
          </span>
          <div className="mt-1 font-display text-28 font-extrabold text-green-deep">
            {formatBdt(totalPaid, locale)}
          </div>
        </div>
        <div className="rounded-18 border border-orange-line bg-orange-panel p-5">
          <span className="text-12.5 font-semibold text-orange-deep uppercase">
            {payMsg.due || 'Balance due'}
          </span>
          <div className="mt-1 font-display text-28 font-extrabold text-orange-deep">
            {formatBdt(totalDue, locale)}
          </div>
        </div>
      </div>

      {data.paymentRequests.length > 0 && (
        <div className="rounded-20 border border-hairline bg-white p-5">
          <h3 className="mb-3 text-16 font-bold">Submitted Payment Proofs</h3>
          <div className="flex flex-col divide-y divide-hairline-faint text-13.5">
            {data.paymentRequests.map((pr, idx) => (
              <div key={pr._id || idx} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <strong>{pr.bookingReference}</strong> · {formatBdt(pr.amount, locale)} ({pr.method})
                  <span className="ml-2 text-12 text-muted">{pr.paidOn}</span>
                </div>
                <div className="flex items-center gap-2">
                  {pr.adminNote && <span className="text-12 text-muted">{pr.adminNote}</span>}
                  <Badge
                    tone={
                      pr.status === 'approved'
                        ? 'greenTint'
                        : pr.status === 'rejected'
                        ? 'redTint'
                        : 'orangeTint'
                    }
                  >
                    {pr.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-20 border border-hairline bg-white p-5">
        <h3 className="mb-3 text-16 font-bold">{payMsg.history || 'Payment history'}</h3>
        {data.payments.length === 0 ? (
          <p className="m-0 text-14 text-muted">{payMsg.noPayments || 'No payments recorded yet.'}</p>
        ) : (
          <div className="flex flex-col divide-y divide-hairline-faint text-13.5">
            {data.payments.map((p) => (
              <div key={p.receiptNumber} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <strong className="font-display text-15 font-bold text-ink">
                    {formatBdt(p.amount, locale)}
                  </strong>{' '}
                  · {payMsg.methods?.[p.method] || p.method}
                  <div className="text-12 text-muted">
                    {p.bookingReference} · Receipt {p.receiptNumber} ·{' '}
                    {new Date(p.paidAt).toLocaleDateString()}
                  </div>
                </div>
                <a
                  href={`/api/v1/portal/invoices/${p.bookingReference}`}
                  className="text-13 font-semibold text-blue hover:text-orange"
                >
                  ⬇ {payMsg.receipt || 'Invoice'} (PDF)
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {activeBookings.some((b) => (b.totalAmount || 0) > (b.paidAmount || 0)) && (
        <div className="rounded-18 border border-hairline bg-paper-soft p-4 text-13.5">
          <strong>Pay open balance:</strong>{' '}
          {activeBookings
            .filter((b) => (b.totalAmount || 0) > (b.paidAmount || 0))
            .map((b) => (
              <Link
                key={b.reference}
                href={`${prefix}/booking/${b.reference}?token=${b.statusToken}`}
                className="ml-3 font-semibold text-blue hover:text-orange"
              >
                Pay {b.reference} ({formatBdt(b.totalAmount - (b.paidAmount || 0), locale)}) →
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
