'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { Button, InputField, Modal } from '@/components/ui';
import { formatBdt } from '@/lib/format';

export function AuthModal() {
  const { locale, messages, authModalOpen, closeAuthModal, customer, setCustomer } = useSite();
  const aMsg = messages.auth || {};
  const prefix = locale === 'en' ? '/en' : '';

  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [step, setStep] = useState<'phone' | 'otp' | 'profile'>('phone');
  const [demoOtp, setDemoOtp] = useState('');
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authModalOpen) return;
    setError('');
    if (customer) {
      setStep('profile');
      fetch(`/api/v1/public/bookings?phone=${encodeURIComponent(customer.phone)}`)
        .then((r) => r.json())
        .then((d) => setBookings(d.bookings || []))
        .catch(() => {});
    } else {
      setStep('phone');
    }
  }, [authModalOpen, customer]);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/v1/customer/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send_code', phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error');
      setDemoOtp(data.demoCode || '123456');
      setCode(data.demoCode || '123456');
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Failed to send code');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/v1/customer/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify_code', phone, code, name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid code');
      setCustomer(data.customer);
      setBookings(data.bookings || []);
      try {
        localStorage.setItem('bgh_customer', JSON.stringify(data.customer));
      } catch {}
      setStep('profile');
    } catch (err: any) {
      setError(err.message || 'Invalid code');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await fetch('/api/v1/customer/auth/logout', { method: 'POST' }).catch(() => {});
    setCustomer(null);
    try {
      localStorage.removeItem('bgh_customer');
    } catch {}
    setStep('phone');
  };

  return (
    <Modal
      open={authModalOpen}
      onClose={closeAuthModal}
      size="sm"
      title={
        step === 'profile' && customer
          ? `Welcome, ${customer.name}`
          : aMsg.signInTitle || 'Sign in to your account'
      }
    >
      {step === 'phone' && (
        <form onSubmit={handleSendCode} className="flex flex-col gap-3.5">
          <p className="m-0 text-13.5 text-muted">{aMsg.signInSubtitle}</p>
          <InputField
            label={aMsg.mobile || 'Mobile number'}
            type="tel"
            required
            placeholder="01XXXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <InputField
            label={aMsg.fullName || 'Full name'}
            placeholder="e.g. Md Tanvir Hasan"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {error && <p className="m-0 text-13 font-semibold text-red">{error}</p>}
          <Button type="submit" variant="cta" fullWidth disabled={loading}>
            {aMsg.sendCode || 'Send code'}
          </Button>
        </form>
      )}

      {step === 'otp' && (
        <form onSubmit={handleVerify} className="flex flex-col gap-3.5">
          {demoOtp && (
            <div className="rounded-10 bg-orange-tint px-3 py-2 text-12.5 font-semibold text-orange-deep">
              Demo OTP Code: <strong>{demoOtp}</strong> (auto-filled)
            </div>
          )}
          <InputField
            label={aMsg.code || '6-digit code'}
            required
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          {error && <p className="m-0 text-13 font-semibold text-red">{error}</p>}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="cursor-pointer border-0 bg-transparent text-13 font-semibold text-muted"
            >
              Change number
            </button>
            <Button type="submit" variant="cta" disabled={loading}>
              {aMsg.verifyCta || 'Sign in'}
            </Button>
          </div>
        </form>
      )}

      {step === 'profile' && customer && (
        <div className="flex flex-col gap-4">
          <div className="rounded-14 bg-paper-soft p-3.5 text-13.5">
            <strong>{customer.name}</strong> · {customer.phone}
          </div>
          <Button
            variant="blue"
            fullWidth
            href={`${prefix}/portal`}
            onClick={closeAuthModal}
          >
            Open My Account Portal (Trips, Docs & Payments) →
          </Button>
          {bookings.length > 0 && (
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {bookings.slice(0, 3).map((b: any) => (
                <li key={b.reference} className="rounded-12 border border-hairline p-3 text-13">
                  <div className="flex justify-between font-bold">
                    <span>{b.reference}</span>
                    <span className="text-orange-deep">{formatBdt(b.totalAmount, locale)}</span>
                  </div>
                  <Link
                    href={`${prefix}/booking/${b.reference}?token=${b.statusToken || ''}`}
                    onClick={closeAuthModal}
                    className="text-12 font-semibold text-blue hover:text-orange"
                  >
                    View booking →
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="flex justify-between border-t border-hairline pt-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="cursor-pointer border-0 bg-transparent text-13 font-semibold text-red"
            >
              Sign out
            </button>
            <Button variant="outlineInk" size="xs" onClick={closeAuthModal}>
              Close
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
