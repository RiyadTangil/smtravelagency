'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Badge, Button, FileDropzone, Modal, SelectField, TextareaField } from '@/components/ui';
import { adminFetch, bdt, statusTone, uploadAdminFile } from '../admin-api';

export function BookingsPanel({ onMutate }: { onMutate: () => void }) {
  const [bookings, setBookings] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [q, setQ] = useState('');
  const [active, setActive] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    adminFetch(`/api/v1/admin/bookings?status=${statusFilter}&q=${encodeURIComponent(q)}`)
      .then((res) => setBookings(res.bookings || []))
      .catch(() => {});
  }, [statusFilter, q]);

  useEffect(() => {
    load();
  }, [load]);

  const updateBooking = async (patch: Record<string, any>) => {
    if (!active) return;
    setSaving(true);
    try {
      const res = await adminFetch('/api/v1/admin/bookings', {
        method: 'PATCH',
        body: JSON.stringify({ reference: active.reference, ...patch }),
      });
      setActive(res.booking);
      load();
      onMutate();
    } finally {
      setSaving(false);
    }
  };

  const handleEticketUpload = async (file: File) => {
    if (!active) return;
    setSaving(true);
    try {
      const url = await uploadAdminFile(file, 'etickets', 'private');
      await updateBooking({ appendEticketFile: { name: file.name, url } });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search ref, traveller, phone…"
          className="min-w-60 flex-1 rounded-10 border border-input bg-white px-3.5 py-2 text-13.5"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-10 border border-input bg-white px-3 py-2 text-13.5"
        >
          <option value="all">All statuses</option>
          <option value="unpaid">Unpaid</option>
          <option value="checking">Checking payment</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-18 border border-hairline bg-white">
        <table className="w-full border-collapse text-left text-13.5">
          <thead className="border-b border-hairline bg-paper-soft text-12 text-muted">
            <tr>
              <th className="p-3.5">Reference</th>
              <th className="p-3.5">Lead Traveller</th>
              <th className="p-3.5">Package & Date</th>
              <th className="p-3.5">Paid / Total</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline-faint">
            {bookings.map((b) => (
              <tr key={b.reference} className="hover:bg-paper-soft/60">
                <td className="p-3.5 font-display font-bold">{b.reference}</td>
                <td className="p-3.5">
                  <strong>{b.leadName}</strong>
                  <div className="text-12 text-muted">{b.leadPhone} · {b.travellersCount} pax</div>
                </td>
                <td className="p-3.5">
                  <div className="max-w-64 truncate font-medium">{b.packageTitle}</div>
                  <div className="text-12 text-muted">{b.travelDate} ({b.roomType})</div>
                </td>
                <td className="p-3.5 font-display">
                  <strong className="text-green-deep">{bdt(b.paidAmount)}</strong> / {bdt(b.totalAmount)}
                </td>
                <td className="p-3.5"><Badge tone={statusTone(b.status)}>{b.status}</Badge></td>
                <td className="p-3.5">
                  <Button variant="outlineBlue" size="xs" onClick={() => setActive(b)}>Manage</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={!!active}
        onClose={() => setActive(null)}
        title={active ? `Manage Booking ${active.reference}` : ''}
        size="lg"
      >
        {active && (
          <div className="flex flex-col gap-4 text-13.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SelectField
                label="Booking Status"
                value={active.status}
                onChange={(e) => updateBooking({ status: e.target.value })}
              >
                <option value="unpaid">Unpaid</option>
                <option value="checking">Checking</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </SelectField>
              <div className="flex flex-col gap-1.5 rounded-12 bg-paper-soft p-3">
                <strong className="text-12 text-muted uppercase">Trip Readiness Toggles</strong>
                {(['visaArranged', 'insuranceArranged', 'eticketsIssued'] as const).map((flag) => (
                  <label key={flag} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={Boolean(active.readiness?.[flag])}
                      onChange={(e) =>
                        updateBooking({
                          readiness: { ...(active.readiness || {}), [flag]: e.target.checked },
                        })
                      }
                    />
                    <span>{flag}</span>
                  </label>
                ))}
              </div>
            </div>

            <FileDropzone
              label="Upload & Issue E-Ticket PDF"
              uploading={saving}
              onFileSelect={handleEticketUpload}
            />

            <TextareaField
              label="Internal Operations Notes"
              rows={2}
              defaultValue={active.adminNotes || ''}
              onBlur={(e) => updateBooking({ adminNotes: e.target.value })}
            />

            <div className="flex flex-wrap gap-2 border-t border-hairline pt-3">
              <Button variant="outlineInk" size="xs" external href={`/api/v1/portal/invoices/${active.reference}`}>
                ⬇ Invoice PDF
              </Button>
              <Button variant="outlineInk" size="xs" external href={`/api/v1/portal/etickets/${active.reference}`}>
                ⬇ Voucher PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
