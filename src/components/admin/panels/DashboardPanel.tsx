'use client';

import React, { useEffect, useState } from 'react';
import { Badge, Button } from '@/components/ui';
import {
  adminFetch,
  bdt,
  shortDate,
  statusTone,
  type AdminQueues,
  type AdminSection,
} from '../admin-api';

export function DashboardPanel({
  onNavigate,
  onQueuesLoaded,
}: {
  onNavigate: (sec: AdminSection) => void;
  onQueuesLoaded: (q: AdminQueues) => void;
}) {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    adminFetch('/api/v1/admin/overview')
      .then((res) => {
        setData(res);
        if (res.queues) onQueuesLoaded(res.queues);
      })
      .catch(() => {});
  }, [onQueuesLoaded]);

  if (!data) return <div className="p-6 text-muted">Loading overview…</div>;

  const kpis = [
    { label: 'Verified Revenue', value: bdt(data.kpis?.totalRevenue), tone: 'text-green-deep' },
    { label: 'Total Bookings', value: data.kpis?.totalBookings || 0, tone: 'text-blue' },
    { label: 'Confirmed Trips', value: data.kpis?.confirmedBookings || 0, tone: 'text-ink' },
    { label: 'Awaiting Payment', value: data.kpis?.unpaidBookings || 0, tone: 'text-orange-deep' },
  ];

  const queues: Array<{ label: string; count: number; sec: AdminSection }> = [
    { label: 'Pending Payment Proofs', count: data.queues?.pendingPayments || 0, sec: 'payments' },
    { label: 'Passport / KYC Docs to Verify', count: data.queues?.pendingDocuments || 0, sec: 'documents' },
    { label: 'Open Support Tickets', count: data.queues?.openTickets || 0, sec: 'support' },
    { label: 'New Tour / Air / Hotel Leads', count: data.queues?.newLeads || 0, sec: 'leads' },
    { label: 'Unapproved Customer Reviews', count: data.queues?.unapprovedReviews || 0, sec: 'cms' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-18 border border-hairline bg-white p-5">
            <span className="text-12.5 font-semibold text-muted">{k.label}</span>
            <div className={`mt-1 font-display text-26 font-extrabold ${k.tone}`}>{k.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {queues.map((q) => (
          <div key={q.label} className="flex flex-col justify-between gap-3 rounded-16 border border-hairline bg-white p-4">
            <div>
              <span className="text-12.5 text-muted">{q.label}</span>
              <div className="mt-1 font-display text-24 font-extrabold text-ink">{q.count}</div>
            </div>
            <Button variant={q.count > 0 ? 'cta' : 'outlineInk'} size="xs" onClick={() => onNavigate(q.sec)}>
              Open desk →
            </Button>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-18 border border-hairline bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-16 font-bold">Recent Bookings</h3>
            <Button variant="outlineInk" size="xs" onClick={() => onNavigate('bookings')}>All bookings</Button>
          </div>
          <div className="flex flex-col divide-y divide-hairline-faint text-13.5">
            {(data.recentBookings || []).map((b: any) => (
              <div key={b.reference} className="flex items-center justify-between py-2.5">
                <div>
                  <strong>{b.reference}</strong> · {b.leadName}
                  <div className="text-12 text-muted">{b.packageTitle} · {b.travelDate}</div>
                </div>
                <div className="text-right">
                  <div className="font-display font-bold">{bdt(b.totalAmount)}</div>
                  <Badge tone={statusTone(b.status)}>{b.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-18 border border-hairline bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-16 font-bold">Recent Payments</h3>
            <Button variant="outlineInk" size="xs" onClick={() => onNavigate('payments')}>Ledger</Button>
          </div>
          <div className="flex flex-col divide-y divide-hairline-faint text-13.5">
            {(data.recentPayments || []).map((p: any) => (
              <div key={p.receiptNumber} className="flex items-center justify-between py-2.5">
                <div>
                  <strong>{p.bookingReference}</strong> · {p.method}
                  <div className="text-12 text-muted">{p.receiptNumber} · {shortDate(p.paidAt)}</div>
                </div>
                <strong className="font-display text-green-deep">{bdt(p.amount)}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
