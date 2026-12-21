'use client';

import React, { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { Button, FileDropzone, InputField, Modal, SelectField } from '@/components/ui';

export function SubmitPaymentProofModal({
  open,
  onClose,
  bookingReference,
  statusToken,
  dueAmount,
  onSubmitted,
}: {
  open: boolean;
  onClose: () => void;
  bookingReference: string;
  statusToken: string;
  dueAmount: number;
  onSubmitted: () => void;
}) {
  const { messages } = useSite();
  const prMsg = messages.payRequest || {};

  const [amount, setAmount] = useState(String(dueAmount || 0));
  const [paidOn, setPaidOn] = useState(new Date().toISOString().slice(0, 10));
  const [method, setMethod] = useState<'bank_transfer' | 'bkash' | 'nagad'>('bank_transfer');
  const [transactionId, setTransactionId] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (file: File) => {
    setUploading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'payments');
      fd.append('visibility', 'private');
      const res = await fetch('/api/v1/uploads', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setScreenshotUrl(data.file.url);
    } catch (err: any) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (method === 'bkash' && !transactionId.trim()) {
      setError(prMsg.referenceRequired || 'Enter the bKash transaction ID.');
      return;
    }
    if (!screenshotUrl) {
      setError(prMsg.screenshotRequired || 'Add a screenshot or photo of the payment.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/public/payment-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingReference,
          statusToken,
          amount: Number(amount),
          paidOn,
          method,
          transactionId,
          screenshotUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      onSubmitted();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Could not send payment details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={prMsg.title || 'Send your payment details'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <SelectField
          label="Payment method"
          value={method}
          onChange={(e) => setMethod(e.target.value as any)}
        >
          <option value="bank_transfer">Bank transfer (NPSB / BEFTN)</option>
          <option value="bkash">bKash</option>
          <option value="nagad">Nagad</option>
        </SelectField>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InputField
            label={prMsg.amount || 'Amount you paid (BDT)'}
            type="number"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            hint={method === 'bkash' ? prMsg.bkashAmountNote : undefined}
          />
          <InputField
            label={prMsg.paidOn || 'Date you paid'}
            type="date"
            required
            value={paidOn}
            onChange={(e) => setPaidOn(e.target.value)}
          />
        </div>
        <InputField
          label={method === 'bkash' ? prMsg.referenceBkash || 'bKash transaction ID' : prMsg.reference || 'Transaction / reference no.'}
          required={method === 'bkash'}
          value={transactionId}
          onChange={(e) => setTransactionId(e.target.value)}
        />
        <FileDropzone
          label={prMsg.screenshot || 'Screenshot or photo of the payment'}
          hint={prMsg.screenshotHint || 'JPG, PNG or PDF, up to 5 MB'}
          uploading={uploading}
          currentUrl={screenshotUrl}
          onFileSelect={handleUpload}
        />
        {error && <p className="m-0 text-13 font-semibold text-red">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="outlineInk" size="sm" onClick={onClose}>
            {prMsg.cancel || 'Cancel'}
          </Button>
          <Button type="submit" variant="cta" size="sm" disabled={submitting || uploading}>
            {submitting ? prMsg.sending || 'Sending…' : prMsg.send || 'Send payment request'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
