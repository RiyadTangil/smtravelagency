'use client';

import React, { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { Badge, Button } from '@/components/ui';
import { formatBdt } from '@/lib/format';

export function HowToPaySection({
  reference,
  statusToken,
  dueAmount,
  onPaidOnline,
  onOpenProofModal,
}: {
  reference: string;
  statusToken: string;
  dueAmount: number;
  onPaidOnline: () => void;
  onOpenProofModal: () => void;
}) {
  const { locale, messages, agency } = useSite();
  const ph = messages.payHow || {};
  const pr = messages.payRequest || {};
  const payCfg = agency.payments || {};

  const [payingOnline, setPayingOnline] = useState(false);
  const [onlineError, setOnlineError] = useState('');

  const bKashChargePct = payCfg.bKashChargePercent ?? 1.85;
  const bKashTotal = dueAmount + Math.round((dueAmount * bKashChargePct) / 100);

  const handleSslCommerz = async () => {
    if (payCfg.sslCommerzUrl) {
      window.open(payCfg.sslCommerzUrl, '_blank', 'noopener');
      return;
    }
    setPayingOnline(true);
    setOnlineError('');
    try {
      const res = await fetch('/api/v1/public/sslcommerz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingReference: reference,
          statusToken,
          amount: dueAmount,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gateway error');
      onPaidOnline();
    } catch (err: any) {
      setOnlineError(err.message || 'Online payment failed');
    } finally {
      setPayingOnline(false);
    }
  };

  if (dueAmount <= 0) return null;

  return (
    <div className="mt-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-18 font-bold">{ph.heading || 'How to pay'}</h2>
        <Button variant="blue" size="sm" onClick={onOpenProofModal}>
          ✓ {pr.open || "I've paid — send payment details"}
        </Button>
      </div>

      {/* 1. SSLCommerz Card / Mobile Banking / EMI */}
      <div className="rounded-16 border border-blue/25 bg-blue-wash p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="text-15 font-bold">
            1. {ph.linkTitle || 'Card, mobile banking or EMI (SSLCommerz)'}
          </strong>
          <Badge tone="blue">Instant confirmation</Badge>
        </div>
        <p className="mt-1 text-13 text-muted">
          Amount due: <strong className="text-ink">{formatBdt(dueAmount, locale)}</strong>
        </p>
        {onlineError && <p className="mt-1 text-12.5 font-semibold text-red">{onlineError}</p>}
        <Button
          variant="cta"
          size="sm"
          className="mt-2"
          disabled={payingOnline}
          onClick={handleSslCommerz}
        >
          {payingOnline ? 'Processing SSLCommerz…' : `Pay ${formatBdt(dueAmount, locale)} online →`}
        </Button>
      </div>

      {/* 2. Bank Transfer */}
      <div className="rounded-16 border border-hairline p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="text-15 font-bold">
            2. Bank transfer — {payCfg.bankName || 'The City Bank PLC'} ({payCfg.bankAccountType || 'NPSB'})
          </strong>
          <Badge tone="greenTint">No extra charge</Badge>
        </div>
        <div className="mt-2.5 grid grid-cols-1 gap-2 rounded-12 bg-paper-soft p-3 text-13 sm:grid-cols-2">
          <div><span className="text-muted">Bank:</span> <strong>{payCfg.bankName || 'The City Bank PLC'}</strong></div>
          <div><span className="text-muted">Branch:</span> <strong>{payCfg.bankBranch || 'Agargaon Branch'}</strong></div>
          <div><span className="text-muted">Routing no.:</span> <strong>{payCfg.bankRoutingNumber || '225260190'}</strong></div>
          <div><span className="text-muted">Account name:</span> <strong>{payCfg.bankAccountName || 'BHABAGHURE HOLIDAYS AVIATION'}</strong></div>
          <div><span className="text-muted">Account no.:</span> <strong>{payCfg.bankAccountNumber || '1404265419001'}</strong></div>
          <div><span className="text-muted">Reference:</span> <strong className="text-orange-deep">{reference}</strong></div>
        </div>
      </div>

      {/* 3. bKash */}
      <div className="rounded-16 border border-hairline p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="text-15 font-bold">3. {ph.bkashTitle || 'bKash payment'}</strong>
          <Badge tone="orangeTint">+{bKashChargePct}% bKash charge</Badge>
        </div>
        <p className="mt-1.5 text-13.5 text-muted">
          Total with charge: <strong className="text-ink">{formatBdt(bKashTotal, locale)}</strong> · Number:{' '}
          <strong className="text-ink">{payCfg.bKashNumber || '01743939300'}</strong> ({payCfg.bKashAccountType || 'Personal'})
        </p>
      </div>
    </div>
  );
}
