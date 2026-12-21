'use client';

import React, { useState } from 'react';
import { Button, InputField } from '@/components/ui';

export function PortalSignInCard({
  onSignedIn,
}: {
  onSignedIn: (customer: { phone: string; name: string; email?: string }) => void;
}) {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [demoCode, setDemoCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/v1/customer/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send_code', phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setDemoCode(data.demoCode || '123456');
      setCode(data.demoCode || '123456');
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Could not send code');
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/v1/customer/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify_code', phone, code, name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid code');
      onSignedIn(data.customer);
    } catch (err: any) {
      setError(err.message || 'Invalid code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-22 border border-hairline bg-white p-6 shadow-card">
      <h1 className="font-display text-22 font-extrabold text-ink">Sign in to My Account</h1>
      <p className="mt-1 text-13.5 text-muted">
        View your trips, upload passports, track payments, and message support.
      </p>

      {step === 'phone' ? (
        <form onSubmit={sendCode} className="mt-4 flex flex-col gap-3">
          <InputField label="Mobile number" type="tel" required placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <InputField label="Your name" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          {error && <p className="m-0 text-13 text-red">{error}</p>}
          <Button type="submit" variant="cta" fullWidth disabled={loading}>Send 6-digit code</Button>
        </form>
      ) : (
        <form onSubmit={verifyCode} className="mt-4 flex flex-col gap-3">
          {demoCode && (
            <div className="rounded-10 bg-orange-tint p-2.5 text-12.5 font-semibold text-orange-deep">
              Demo OTP: <strong>{demoCode}</strong> (auto-filled)
            </div>
          )}
          <InputField label="6-digit OTP code" required maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} />
          {error && <p className="m-0 text-13 text-red">{error}</p>}
          <div className="flex justify-between">
            <Button variant="outlineInk" size="sm" onClick={() => setStep('phone')}>Back</Button>
            <Button type="submit" variant="cta" size="sm" disabled={loading}>Sign in</Button>
          </div>
        </form>
      )}
    </div>
  );
}
