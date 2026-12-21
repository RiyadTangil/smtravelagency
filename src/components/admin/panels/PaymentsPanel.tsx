'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Badge, Button, InputField, Modal, SelectField } from '@/components/ui';
import { adminFetch, bdt, shortDate, statusTone } from '../admin-api';

export function PaymentsPanel({ onMutate }: { onMutate: () => void }) {
  const [requests, setRequests] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [manualOpen, setManualOpen] = useState(false);
  const [form, setForm] = useState({
    bookingReference: '',
    customerPhone: '',
    amount: '',
    method: 'cash',
    transactionId: '',
    notes: '',
  });

  const load = useCallback(() => {
    adminFetch('/api/v1/admin/payments')
      .then((res) => {
        setRequests(res.requests || []);
        setPayments(res.payments || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const reviewProof = async (id: string, action: 'approve' | 'reject') => {
    const adminNote = action === 'reject' ? window.prompt('Rejection reason:') || '' : 'Verified';
    await adminFetch('/api/v1/admin/payments', {
      method: 'PATCH',
      body: JSON.stringify({ id, action, adminNote }),
    });
    load();
    onMutate();
  };

  const recordManual = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminFetch('/api/v1/admin/payments', {
      method: 'POST',
      body: JSON.stringify({ ...form, amount: Number(form.amount) }),
    });
    setManualOpen(false);
    setForm({ bookingReference: '', customerPhone: '', amount: '', method: 'cash', transactionId: '', notes: '' });
    load();
    onMutate();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h3 className="text-17 font-bold">Customer Payment Proof Queue</h3>
        <Button variant="cta" size="sm" onClick={() => setManualOpen(true)}>
          + Record Manual Payment
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        {requests.length === 0 ? (
          <div className="rounded-16 border border-hairline bg-white p-6 text-center text-muted">
            No submitted payment proofs yet.
          </div>
        ) : (
          requests.map((r) => (
            <div
              key={r._id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-16 border border-hairline bg-white p-4 text-13.5"
            >
              <div>
                <strong>{r.bookingReference}</strong> · {bdt(r.amount)} ·{' '}
                <span className="uppercase">{r.method}</span>
                <div className="text-12 text-muted">
                  TrxID: {r.transactionId || '—'} · Paid: {r.paidOn} · Phone: {r.customerPhone}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {r.screenshotUrl && (
                  <a
                    href={r.screenshotUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-12.5 font-semibold text-blue hover:underline"
                  >
                    View Screenshot ↗
                  </a>
                )}
                <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                {r.status === 'pending' && (
                  <>
                    <Button variant="success" size="xs" onClick={() => reviewProof(r._id, 'approve')}>
                      Approve
                    </Button>
                    <Button variant="danger" size="xs" onClick={() => reviewProof(r._id, 'reject')}>
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="rounded-18 border border-hairline bg-white p-5">
        <h3 className="mb-3 text-16 font-bold">Confirmed Payment Ledger</h3>
        <div className="flex flex-col divide-y divide-hairline-faint text-13.5">
          {payments.map((p) => (
            <div key={p.receiptNumber} className="flex flex-wrap justify-between gap-2 py-2.5">
              <div>
                <strong>{p.receiptNumber}</strong> · {p.bookingReference} ({p.method})
                <span className="ml-2 text-12 text-muted">{shortDate(p.paidAt)}</span>
              </div>
              <strong className="font-display text-green-deep">{bdt(p.amount)}</strong>
            </div>
          ))}
        </div>
      </div>

      <Modal open={manualOpen} onClose={() => setManualOpen(false)} title="Record Manual Payment">
        <form onSubmit={recordManual} className="flex flex-col gap-3">
          <InputField label="Booking Reference" required value={form.bookingReference} onChange={(e) => setForm({ ...form, bookingReference: e.target.value })} />
          <InputField label="Customer Phone" value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} />
          <InputField label="Amount (BDT)" type="number" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <SelectField label="Method" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
            <option value="cash">Cash at Office</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="bkash">bKash</option>
            <option value="card_terminal">POS Card Terminal</option>
          </SelectField>
          <InputField label="Transaction / Receipt Ref" value={form.transactionId} onChange={(e) => setForm({ ...form, transactionId: e.target.value })} />
          <Button type="submit" variant="cta">Save Payment</Button>
        </form>
      </Modal>
    </div>
  );
}
