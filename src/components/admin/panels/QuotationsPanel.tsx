'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Badge, Button, InputField, Modal, TextareaField } from '@/components/ui';
import { adminFetch, bdt, statusTone } from '../admin-api';

export function QuotationsPanel() {
  const [quotes, setQuotes] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    title: '',
    travelDate: '',
    travellersCount: '2',
    totalAmount: '',
    validUntil: '',
    noteFromUs: '',
  });

  const load = useCallback(() => {
    adminFetch('/api/v1/admin/quotations')
      .then((res) => setQuotes(res.quotations || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const createQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminFetch('/api/v1/admin/quotations', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        travellersCount: Number(form.travellersCount) || 2,
        totalAmount: Number(form.totalAmount) || 0,
      }),
    });
    setOpen(false);
    setForm({ customerName: '', customerPhone: '', title: '', travelDate: '', travellersCount: '2', totalAmount: '', validUntil: '', noteFromUs: '' });
    load();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-17 font-bold">Custom Customer Quotations</h3>
          <p className="m-0 text-12.5 text-muted">Sent quotes appear instantly in the customer&apos;s /portal account.</p>
        </div>
        <Button variant="cta" size="sm" onClick={() => setOpen(true)}>+ Send Quotation</Button>
      </div>

      <div className="flex flex-col gap-3">
        {quotes.map((q) => (
          <div key={q.quoteNumber} className="flex flex-wrap items-center justify-between gap-3 rounded-16 border border-hairline bg-white p-4 text-13.5">
            <div>
              <strong>{q.quoteNumber}</strong> · {q.title}
              <div className="text-12 text-muted">
                {q.customerName} ({q.customerPhone}) · {q.travellersCount} pax · Valid until {q.validUntil}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <strong className="font-display text-15 text-orange-deep">{bdt(q.totalAmount)}</strong>
              <Badge tone={statusTone(q.status)}>{q.status}</Badge>
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Send Custom Quotation to Customer Portal">
        <form onSubmit={createQuote} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField label="Customer Name" required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
            <InputField label="Customer Mobile (Portal ID)" required placeholder="01XXXXXXXXX" value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} />
          </div>
          <InputField label="Trip / Package Title" required placeholder="Custom 6N/7D Pokhara Family Tour" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <InputField label="Travel Date" type="date" value={form.travelDate} onChange={(e) => setForm({ ...form, travelDate: e.target.value })} />
            <InputField label="Travellers" type="number" value={form.travellersCount} onChange={(e) => setForm({ ...form, travellersCount: e.target.value })} />
            <InputField label="Total Price (BDT)" type="number" required value={form.totalAmount} onChange={(e) => setForm({ ...form, totalAmount: e.target.value })} />
          </div>
          <InputField label="Valid Until" type="date" value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} />
          <TextareaField label="Note from Bhabaghure Team" rows={3} value={form.noteFromUs} onChange={(e) => setForm({ ...form, noteFromUs: e.target.value })} />
          <Button type="submit" variant="cta">Send Quotation</Button>
        </form>
      </Modal>
    </div>
  );
}
