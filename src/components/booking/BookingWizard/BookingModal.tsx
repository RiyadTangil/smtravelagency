'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSite } from '@/context/SiteContext';
import { Button, InputField, Modal, SelectField } from '@/components/ui';
import { formatBdt, formatDateRange, getPackageUnitPrice, getRoomUnitPrice, toBanglaDigits } from '@/lib/format';
import { EmiCalculatorAccordion } from './EmiCalculatorAccordion';

export function BookingModal() {
  const { locale, messages, siteContent, bookingModalOpen, bookingInit, closeBookingModal } = useSite();
  const router = useRouter();
  const bMsg = messages.booking || {};
  const packages = siteContent.packages || [];
  const pricing = siteContent.pricing || {};

  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [pkgSlug, setPkgSlug] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [pax, setPax] = useState(2);
  const [roomType, setRoomType] = useState<'triple' | 'twin' | 'single'>('triple');
  const [hotelCategory, setHotelCategory] = useState<'3' | '4' | '5'>('3');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPassport, setLeadPassport] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bkash' | 'nagad' | 'bank'>('card');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bookingModalOpen) return;
    setStep(0);
    setError('');
    setAppliedCoupon(null);
    const defaultSlug = bookingInit?.slug || bookingInit?.packageSlug || packages[0]?.slug || '';
    setPkgSlug(defaultSlug);
    const found = packages.find((p: any) => p.slug === defaultSlug);
    setPax(bookingInit?.pax || found?.minPax || 2);
    setRoomType(bookingInit?.roomType || 'triple');
    setHotelCategory(bookingInit?.hotelCategory || '3');
    setTravelDate(
      bookingInit?.departureDate ||
        found?.departures?.[0]?.departsOn ||
        new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
    );
  }, [bookingModalOpen, bookingInit, packages]);

  const selectedPkg = packages.find((p: any) => p.slug === pkgSlug) || packages[0];
  if (!bookingModalOpen || !selectedPkg) return null;

  const baseUnit = getPackageUnitPrice(selectedPkg, pax, hotelCategory, travelDate);
  const roomUnit = getRoomUnitPrice(baseUnit, roomType, selectedPkg.roomRates);
  const subtotal = roomUnit * pax;
  const discountAmount = appliedCoupon?.discountAmount || 0;
  const discounted = Math.max(0, subtotal - discountAmount);
  const serviceChargeAmount = Math.round((discounted * (pricing.serviceChargePercent ?? 0)) / 100);
  const totalAmount = discounted + serviceChargeAmount;
  const fmt = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponMsg('');
    const res = await fetch('/api/v1/public/coupons/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: couponInput, subtotal, locale }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.valid) {
      setCouponMsg(data.message || 'Invalid coupon');
      setAppliedCoupon(null);
    } else {
      setAppliedCoupon({ code: data.code, discountAmount: data.discountAmount });
    }
  };

  const confirmBooking = async () => {
    if (!leadName.trim() || !leadPhone.trim()) {
      setError('Please enter lead traveller name and mobile number.');
      setStep(1);
      return;
    }
    if (!termsAccepted) {
      setError('Please accept the booking terms.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/public/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageSlug: selectedPkg.slug,
          packageTitle: selectedPkg.title,
          travelDate,
          travellersCount: pax,
          roomType,
          hotelCategory,
          couponCode: appliedCoupon?.code || null,
          discountAmount,
          subtotalAmount: subtotal,
          serviceChargeAmount,
          totalAmount,
          paymentMethod,
          travellers: [{ name: leadName, phone: leadPhone, email: leadEmail, passport: leadPassport }],
          leadName,
          leadPhone,
          leadEmail,
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Booking failed');
      closeBookingModal();
      const prefix = locale === 'en' ? '/en' : '';
      router.push(`${prefix}/booking/${data.reference}?token=${data.statusToken}`);
    } catch (err: any) {
      setError(err.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  const steps = bMsg.steps || ['Package', 'Travellers', 'Review', 'Payment'];

  return (
    <Modal open={bookingModalOpen} onClose={closeBookingModal} title={bMsg.title || 'Book online'} subtitle={bMsg.subtitle} size="lg">
      <div className="mb-5 grid grid-cols-4 gap-2">
        {steps.map((label: string, idx: number) => (
          <button
            key={idx}
            type="button"
            onClick={() => setStep(idx as any)}
            className={`cursor-pointer rounded-12 border-0 px-3 py-2 text-left text-12.5 font-semibold ${
              step === idx ? 'bg-ink-deep text-white' : step > idx ? 'bg-green-panel text-green-deep' : 'bg-paper-alt text-muted'
            }`}
          >
            {fmt(idx + 1)}. {label}
          </button>
        ))}
      </div>

      {step === 0 && (
        <div className="flex flex-col gap-4">
          <SelectField label={bMsg.package || 'Package'} value={pkgSlug} onChange={(e) => setPkgSlug(e.target.value)}>
            {packages.map((p: any) => (
              <option key={p.slug} value={p.slug}>{p.title}</option>
            ))}
          </SelectField>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {selectedPkg.departures?.length > 0 ? (
              <SelectField label={bMsg.date || 'Departure'} value={travelDate} onChange={(e) => setTravelDate(e.target.value)}>
                {selectedPkg.departures.map((d: any) => (
                  <option key={d.departsOn} value={d.departsOn}>
                    {formatDateRange(d.departsOn, d.returnsOn, locale)} ({formatBdt(d.price, locale)})
                  </option>
                ))}
              </SelectField>
            ) : (
              <InputField label={bMsg.date || 'Departure date'} type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} />
            )}
            <InputField label={bMsg.travellers || 'Travellers'} type="number" min={1} max={30} value={pax} onChange={(e) => setPax(Math.max(1, Number(e.target.value)))} />
            <SelectField label={bMsg.room || 'Room'} value={roomType} onChange={(e) => setRoomType(e.target.value as any)}>
              <option value="triple">Triple sharing</option>
              <option value="twin">Twin sharing</option>
              <option value="single">Single (+{selectedPkg.roomRates?.singleSupplementPercent ?? 15}%)</option>
            </SelectField>
          </div>
          <EmiCalculatorAccordion totalAmount={totalAmount} />
          <div className="flex items-center justify-between border-t border-hairline pt-4">
            <strong className="font-display text-22 font-extrabold text-orange-deep">{formatBdt(totalAmount, locale)}</strong>
            <Button variant="cta" onClick={() => setStep(1)}>{bMsg.next || 'Next step →'}</Button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField label={bMsg.name || 'Full name (as on passport)'} required value={leadName} onChange={(e) => setLeadName(e.target.value)} />
            <InputField label={bMsg.phone || 'Mobile / WhatsApp'} type="tel" required placeholder="01XXXXXXXXX" value={leadPhone} onChange={(e) => setLeadPhone(e.target.value)} />
            <InputField label={bMsg.email || 'Email (optional)'} type="email" value={leadEmail} onChange={(e) => setLeadEmail(e.target.value)} />
            <InputField label={bMsg.passport || 'Passport no. (optional)'} value={leadPassport} onChange={(e) => setLeadPassport(e.target.value)} />
          </div>
          {error && <p className="m-0 text-13 font-semibold text-red">{error}</p>}
          <div className="flex justify-between border-t border-hairline pt-4">
            <Button variant="outlineInk" onClick={() => setStep(0)}>← Back</Button>
            <Button variant="cta" onClick={() => (leadName.trim() && leadPhone.trim() ? (setError(''), setStep(2)) : setError('Name and phone are required.'))}>
              Next step →
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <div className="rounded-14 border border-hairline bg-paper-soft p-4 text-14">
            <div className="flex justify-between py-1"><span>{selectedPkg.title} × {fmt(pax)}</span><strong>{formatBdt(subtotal, locale)}</strong></div>
            {appliedCoupon && <div className="flex justify-between py-1 text-green-deep"><span>Coupon ({appliedCoupon.code})</span><strong>− {formatBdt(discountAmount, locale)}</strong></div>}
            <div className="mt-2 flex justify-between border-t border-hairline pt-2 text-16 font-extrabold"><span>Total</span><span className="text-orange-deep">{formatBdt(totalAmount, locale)}</span></div>
          </div>
          <div className="flex gap-2">
            <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Coupon code (e.g. TRAVEL10)" className="flex-1 rounded-10 border border-input px-3 py-2 text-14 uppercase" />
            <Button variant="blue" size="sm" onClick={applyCoupon}>Apply</Button>
          </div>
          {couponMsg && <p className="m-0 text-12.5 text-red">{couponMsg}</p>}
          <label className="flex items-center gap-2 text-13 text-muted">
            <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} />
            <span>I agree to the booking terms, refund policy and privacy policy.</span>
          </label>
          <div className="flex justify-between border-t border-hairline pt-4">
            <Button variant="outlineInk" onClick={() => setStep(1)}>← Back</Button>
            <Button variant="cta" onClick={() => setStep(3)}>Next step →</Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {(['card', 'bkash', 'nagad', 'bank'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPaymentMethod(m)}
                className={`cursor-pointer rounded-12 border p-3 text-13.5 font-bold ${
                  paymentMethod === m ? 'border-orange bg-orange-tint text-orange-deep' : 'border-hairline bg-white'
                }`}
              >
                {m.toUpperCase()}
              </button>
            ))}
          </div>
          {error && <p className="m-0 text-13 font-semibold text-red">{error}</p>}
          <div className="flex justify-between border-t border-hairline pt-4">
            <Button variant="outlineInk" onClick={() => setStep(2)}>← Back</Button>
            <Button variant="cta" disabled={submitting} onClick={confirmBooking}>
              {submitting ? 'Saving…' : `Confirm booking · ${formatBdt(totalAmount, locale)}`}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
