'use client';

import React, { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { Badge, Button, FileDropzone, InputField } from '@/components/ui';
import type { PortalOverviewData } from '../types';

const DOC_KINDS = ['passport_scan', 'photo', 'visa', 'insurance'] as const;

export function DocumentsTab({
  data,
  onRefresh,
}: {
  data: PortalOverviewData;
  onRefresh: () => void;
}) {
  const { messages } = useSite();
  const dMsg = messages.portal?.documents || {};
  const bookings = data.bookings.filter((b) => b.status !== 'cancelled');
  const docs = data.documents || [];

  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [passportInputs, setPassportInputs] = useState<Record<string, { num: string; exp: string }>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [err, setErr] = useState('');

  if (bookings.length === 0) {
    return (
      <div className="rounded-18 border border-hairline bg-white p-8 text-center text-muted">
        {dMsg.noTrips || 'Documents appear here for your upcoming trips.'}
      </div>
    );
  }

  const handleFileUpload = async (
    bookingReference: string,
    travellerIndex: number,
    travellerName: string,
    kind: string,
    file: File
  ) => {
    const key = `${bookingReference}-${travellerIndex}-${kind}`;
    setUploadingKey(key);
    setErr('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'documents');
      fd.append('visibility', 'private');
      const upRes = await fetch('/api/v1/uploads', { method: 'POST', body: fd });
      const upData = await upRes.json();
      if (!upRes.ok) throw new Error(upData.error || 'Upload failed');

      const saveRes = await fetch('/api/v1/customer/portal/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'upload_doc',
          bookingReference,
          travellerIndex,
          travellerName,
          kind,
          fileUrl: upData.file.url,
        }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok) throw new Error(saveData.error || 'Save failed');
      onRefresh();
    } catch (e: any) {
      setErr(e.message || 'Upload failed');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSavePassport = async (bookingReference: string, travellerIndex: number, travellerName: string) => {
    const k = `${bookingReference}-${travellerIndex}`;
    const entry = passportInputs[k];
    if (!entry?.num || !entry?.exp) return;
    setSavingKey(k);
    setErr('');
    try {
      const res = await fetch('/api/v1/customer/portal/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_passport',
          bookingReference,
          travellerIndex,
          travellerName,
          passportNumber: entry.num,
          passportExpiry: entry.exp,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not save passport');
      setPassportInputs((p) => ({ ...p, [k]: { num: '', exp: '' } }));
      onRefresh();
    } catch (e: any) {
      setErr(e.message || 'Could not save passport');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {err && <p className="m-0 rounded-12 bg-red-tint p-3 text-13 font-semibold text-red">{err}</p>}
      {bookings.map((b) => {
        const travellers =
          b.travellers?.length
            ? b.travellers
            : Array.from({ length: b.travellersCount || 1 }, (_, i) => ({
                name: i === 0 ? b.leadName : `Traveller ${i + 1}`,
              }));

        return (
          <div key={b.reference} className="rounded-20 border border-hairline bg-white p-5 shadow-card-soft">
            <div className="mb-4 border-b border-hairline pb-3">
              <strong className="font-display text-17 font-bold">{b.packageTitle}</strong>
              <span className="ml-2 text-12.5 text-muted">({b.reference} · {b.travelDate})</span>
            </div>

            {travellers.map((t, tIdx) => {
              const tName = t.name || `Traveller ${tIdx + 1}`;
              const pDoc = docs.find(
                (d) => d.bookingReference === b.reference && d.travellerIndex === tIdx && d.kind === 'passport_number'
              );
              const pk = `${b.reference}-${tIdx}`;
              const pVal = passportInputs[pk] || { num: '', exp: '' };

              return (
                <div key={tIdx} className="mb-5 last:mb-0">
                  <h4 className="mb-2.5 text-14.5 font-bold text-blue">{tName}</h4>
                  <div className="mb-3 rounded-14 bg-paper-soft p-3.5">
                    {pDoc?.passportLast4 ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-13">
                        <span>
                          Passport on file: <strong>••••{pDoc.passportLast4}</strong> (Exp: {pDoc.passportExpiry})
                        </span>
                        <Badge tone="greenTint">Encrypted & saved</Badge>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 items-end gap-2.5 sm:grid-cols-3">
                        <InputField
                          label={dMsg.passportNumber || 'Passport number'}
                          placeholder="A01234567"
                          value={pVal.num}
                          onChange={(e) => setPassportInputs((p) => ({ ...p, [pk]: { ...pVal, num: e.target.value } }))}
                        />
                        <InputField
                          label={dMsg.passportExpiry || 'Expiry date'}
                          type="date"
                          value={pVal.exp}
                          onChange={(e) => setPassportInputs((p) => ({ ...p, [pk]: { ...pVal, exp: e.target.value } }))}
                        />
                        <Button
                          variant="blue"
                          size="sm"
                          disabled={savingKey === pk}
                          onClick={() => handleSavePassport(b.reference, tIdx, tName)}
                        >
                          {dMsg.savePassport || 'Save encrypted'}
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {DOC_KINDS.map((kind) => {
                      const doc = docs.find(
                        (d) => d.bookingReference === b.reference && d.travellerIndex === tIdx && d.kind === kind
                      );
                      const status = doc?.status || 'missing';
                      const uk = `${b.reference}-${tIdx}-${kind}`;
                      return (
                        <div key={kind} className="flex flex-col gap-2 rounded-14 border border-hairline p-3">
                          <div className="flex items-center justify-between gap-1">
                            <strong className="text-13">{dMsg.kinds?.[kind] || kind}</strong>
                            <Badge
                              tone={
                                status === 'verified' || status === 'issued'
                                  ? 'greenTint'
                                  : status === 'rejected'
                                  ? 'redTint'
                                  : status === 'uploaded'
                                  ? 'blueTint'
                                  : 'neutral'
                              }
                            >
                              {dMsg.status?.[status] || status}
                            </Badge>
                          </div>
                          {doc?.rejectionReason && (
                            <span className="text-11.5 font-semibold text-red">{doc.rejectionReason}</span>
                          )}
                          {(kind === 'passport_scan' || kind === 'photo') && status !== 'verified' ? (
                            <FileDropzone
                              label=""
                              hint="Max 5 MB"
                              uploading={uploadingKey === uk}
                              currentUrl={doc?.fileUrl}
                              onFileSelect={(f) => handleFileUpload(b.reference, tIdx, tName, kind, f)}
                            />
                          ) : doc?.fileUrl ? (
                            <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="text-12.5 font-semibold text-blue">
                              Download / View ↗
                            </a>
                          ) : (
                            <span className="text-12 text-muted">Arranged by agency</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
