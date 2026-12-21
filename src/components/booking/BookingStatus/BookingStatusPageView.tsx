'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useSite } from '@/context/SiteContext';
import { PublicPageShell } from '@/components/layout/PublicPageShell';
import { Badge, Button } from '@/components/ui';
import { formatBdt } from '@/lib/format';
import { HowToPaySection } from './HowToPaySection';
import { SubmitPaymentProofModal } from './SubmitPaymentProofModal';

export function BookingStatusPageView({ reference }: { reference: string }) {
  const { locale, messages, agency } = useSite();
  const searchParams = useSearchParams();
  const token = searchParams?.get('token') || '';
  const bsMsg = messages.bookingStatus || {};
  const prefix = locale === 'en' ? '/en' : '';

  const [booking, setBooking] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorCode, setErrorCode] = useState<'NO_TOKEN' | 'NOT_FOUND' | null>(null);
  const [proofOpen, setProofOpen] = useState(false);

  const loadBooking = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ reference });
      if (token) qs.set('token', token);
      const res = await fetch(`/api/v1/public/bookings?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (res.status === 403 && data?.code === 'NO_TOKEN') {
        setErrorCode('NO_TOKEN');
        return;
      }
      if (!res.ok || !data.booking) {
        setErrorCode('NOT_FOUND');
        return;
      }
      setErrorCode(null);
      setBooking(data.booking);
      setRequests(data.paymentRequests || []);
    } catch {
      setErrorCode('NOT_FOUND');
    } finally {
      setLoading(false);
    }
  }, [reference, token]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  const dueAmount = Math.max(0, (booking?.totalAmount || 0) - (booking?.paidAmount || 0));
  const statusKey = booking?.status === 'confirmed' ? 'paid' : booking?.status || 'unpaid';

  return (
    <PublicPageShell pathname={`/booking/${reference}`}>
      <div className="mx-auto flex max-w-modal-md flex-col gap-6 px-section-x py-section-y">
        <Link href={prefix || '/'} className="text-14 font-semibold text-blue hover:text-orange">
          ← {messages.common?.backToHome || 'Back to the home page'}
        </Link>

        {loading ? (
          <div className="rounded-22 border border-hairline bg-white p-8 text-center text-muted">
            {bsMsg.checking || 'Checking your booking…'}
          </div>
        ) : errorCode ? (
          <div className="rounded-22 border border-hairline bg-white p-8 shadow-card">
            <Badge tone="amberTint">Privacy protected</Badge>
            <h1 className="mt-3 text-22 font-bold">
              {errorCode === 'NO_TOKEN'
                ? bsMsg.noToken || 'Open this page from the link in your booking confirmation, or sign in to My Account.'
                : bsMsg.notFound || 'We could not find this booking.'}
            </h1>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button variant="blue" href={`${prefix}/portal`}>Open My Account Portal →</Button>
              <Button variant="outlineWhatsapp" external href={`https://wa.me/${agency.whatsappDigits}`}>
                Contact on WhatsApp
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-22 border border-hairline bg-white p-6 shadow-card sm:p-8">
            <Badge tone={booking.status === 'confirmed' ? 'greenTint' : 'orangeTint'}>
              {bsMsg.headline?.[statusKey] || 'Your booking is saved'}
            </Badge>

            <h1 className="mt-2 font-display text-fluid-24-34 font-extrabold text-ink">
              Booking: {reference}
            </h1>
            <p className="mt-1 text-14.5 text-muted">{bsMsg.note?.[statusKey]}</p>

            <dl className="mt-5 grid grid-cols-1 gap-3 rounded-16 bg-paper-soft p-4 text-14 sm:grid-cols-2">
              <div><dt className="text-12 font-semibold text-muted">Package</dt><dd className="m-0 font-bold">{booking.packageTitle}</dd></div>
              <div><dt className="text-12 font-semibold text-muted">Travel date</dt><dd className="m-0 font-bold">{booking.travelDate}</dd></div>
              <div><dt className="text-12 font-semibold text-muted">Travellers</dt><dd className="m-0 font-bold">{booking.travellersCount} ({booking.leadName})</dd></div>
              <div>
                <dt className="text-12 font-semibold text-muted">Total / Paid / Due</dt>
                <dd className="m-0 font-display font-extrabold">
                  {formatBdt(booking.totalAmount, locale)} ·{' '}
                  <span className="text-green-deep">Paid {formatBdt(booking.paidAmount || 0, locale)}</span> ·{' '}
                  <span className="text-orange-deep">Due {formatBdt(dueAmount, locale)}</span>
                </dd>
              </div>
            </dl>

            {requests.length > 0 && (
              <div className="mt-4 rounded-14 border border-hairline bg-paper-alt p-3.5 text-13">
                <strong>Submitted payment proofs:</strong>
                <ul className="m-0 mt-1.5 flex list-none flex-col gap-1 p-0">
                  {requests.map((r: any) => (
                    <li key={r._id} className="flex justify-between">
                      <span>{r.paidOn} · {String(r.method).toUpperCase()} · {formatBdt(r.amount, locale)}</span>
                      <Badge tone={r.status === 'approved' ? 'greenTint' : r.status === 'rejected' ? 'redTint' : 'orangeTint'}>
                        {r.status}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <HowToPaySection
              reference={reference}
              statusToken={token}
              dueAmount={dueAmount}
              onPaidOnline={loadBooking}
              onOpenProofModal={() => setProofOpen(true)}
            />

            <div className="mt-6 flex flex-wrap gap-3 border-t border-hairline pt-5">
              <Button
                variant="outlineBlue"
                size="sm"
                external
                href={`/api/v1/portal/invoices/${reference}${token ? `?token=${token}` : ''}`}
              >
                ⬇ Download Invoice (PDF)
              </Button>
              <Button variant="blue" size="sm" href={`${prefix}/portal`}>
                Upload Passports & View Trip Readiness →
              </Button>
              <Button
                variant="outlineWhatsapp"
                size="sm"
                external
                href={`https://wa.me/${agency.whatsappDigits}?text=${encodeURIComponent(
                  `Hello, my booking reference is ${reference}.`
                )}`}
              >
                Message on WhatsApp
              </Button>
            </div>
          </div>
        )}
      </div>

      {booking && (
        <SubmitPaymentProofModal
          open={proofOpen}
          onClose={() => setProofOpen(false)}
          bookingReference={reference}
          statusToken={token}
          dueAmount={dueAmount}
          onSubmitted={loadBooking}
        />
      )}
    </PublicPageShell>
  );
}
