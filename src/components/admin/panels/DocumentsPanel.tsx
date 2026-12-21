'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Badge, Button } from '@/components/ui';
import { adminFetch, statusTone } from '../admin-api';

export function DocumentsPanel({ onMutate }: { onMutate: () => void }) {
  const [docs, setDocs] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');

  const load = useCallback(() => {
    adminFetch(`/api/v1/admin/documents?status=${filter}`)
      .then((res) => setDocs(res.documents || []))
      .catch(() => {});
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (id: string, status: 'verified' | 'rejected' | 'issued') => {
    const rejectionReason =
      status === 'rejected' ? window.prompt('Reason for rejection (shown to customer):') || 'Blurry scan' : '';
    await adminFetch('/api/v1/admin/documents', {
      method: 'PATCH',
      body: JSON.stringify({ id, status, rejectionReason }),
    });
    load();
    onMutate();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-17 font-bold">Traveller Passport & KYC Verification</h3>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-10 border border-input bg-white px-3 py-2 text-13.5"
        >
          <option value="all">All documents</option>
          <option value="uploaded">Pending review</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {docs.length === 0 ? (
        <div className="rounded-18 border border-hairline bg-white p-8 text-center text-muted">
          No traveller documents in this queue.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {docs.map((d) => (
            <div
              key={d._id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-16 border border-hairline bg-white p-4 text-13.5"
            >
              <div>
                <strong>{d.travellerName}</strong> · <span className="uppercase text-blue">{d.kind}</span>
                <div className="text-12 text-muted">
                  Booking: {d.bookingReference} · Phone: {d.customerPhone}
                </div>
                {d.decryptedPassport && (
                  <div className="mt-1 rounded-8 bg-paper-alt px-2.5 py-1 font-mono text-12.5 text-ink">
                    Decrypted Passport: <strong>{d.decryptedPassport}</strong> (Exp: {d.passportExpiry})
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {d.fileUrl && (
                  <a
                    href={d.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-12.5 font-semibold text-blue hover:underline"
                  >
                    Inspect File ↗
                  </a>
                )}
                <Badge tone={statusTone(d.status)}>{d.status}</Badge>
                {d.kind !== 'passport_number' && (
                  <>
                    <Button variant="success" size="xs" onClick={() => setStatus(d._id, 'verified')}>
                      Verify
                    </Button>
                    <Button variant="danger" size="xs" onClick={() => setStatus(d._id, 'rejected')}>
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
