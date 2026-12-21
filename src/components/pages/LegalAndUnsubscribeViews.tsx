'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useSite } from '@/context/SiteContext';
import { PublicPageShell } from '@/components/layout/PublicPageShell';
import { Button } from '@/components/ui';

export function LegalPageView({ kind }: { kind: 'privacy' | 'terms' }) {
  const { locale, agency } = useSite();
  const prefix = locale === 'en' ? '/en' : '';
  const isPrivacy = kind === 'privacy';

  return (
    <PublicPageShell pathname={`/${kind}`}>
      <article className="prose-post mx-auto max-w-narrow px-section-x py-section-y">
        <Link href={prefix || '/'} className="text-14 font-semibold text-blue no-underline hover:text-orange">
          ← {locale === 'bn' ? 'হোম পেজে ফিরুন' : 'Back to home'}
        </Link>
        <h1 className="mt-4 font-display text-fluid-30-42 font-bold">
          {isPrivacy
            ? locale === 'bn' ? 'প্রাইভেসি পলিসি' : 'Privacy Policy'
            : locale === 'bn' ? 'শর্তাবলি ও রিফান্ড নীতি' : 'Booking Terms & Refund Policy'}
        </h1>
        <p className="text-13 text-muted">
          {agency.companyName} · Civil Aviation Reg. {agency.civilAviationNo}
        </p>

        {isPrivacy ? (
          <>
            <h2>1. Information We Collect</h2>
            <p>
              We collect only the contact details, passport scans, and visa documents required to issue your flights,
              hotel vouchers, and travel permits. Passport numbers submitted in your customer portal are stored encrypted
              at rest using AES-256-GCM.
            </p>
            <h2>2. Cookies & Analytics</h2>
            <p>
              Analytics cookies are optional and controlled by your explicit choice in our cookie banner. Your form
              inputs, phone numbers, and passport details are never shared with third-party advertisers.
            </p>
            <h2>3. Contact & Data Requests</h2>
            <p>
              To update or remove your personal data, visit your account portal or email {agency.email}.
            </p>
          </>
        ) : (
          <>
            <h2>1. Seat Confirmation & Payments</h2>
            <p>
              Group tour seats and custom itineraries are confirmed once your booking deposit or full payment is
              verified via NPSB bank transfer, SSLCommerz, or bKash and your official invoice is issued.
            </p>
            <h2>2. Cancellation & Refund Policy</h2>
            <p>
              Cancellations made more than 21 days prior to departure receive a refund minus non-refundable airline
              ticketing fees, visa embassy charges, and hotel commitments. Within 21 days of departure, refunds depend
              on airline and supplier recovery policies.
            </p>
            <h2>3. Travel Documents</h2>
            <p>
              All international travellers must hold a passport valid for at least 6 months beyond the return date.
            </p>
          </>
        )}
      </article>
    </PublicPageShell>
  );
}

export function UnsubscribePageView() {
  const { locale, messages, agency } = useSite();
  const uMsg = messages.unsubscribe || {};
  const searchParams = useSearchParams();
  const token = searchParams?.get('token') || '';
  const [state, setState] = useState<'checking' | 'ready' | 'done' | 'invalid'>('checking');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (!token) {
      setState('invalid');
      return;
    }
    fetch(`/api/v1/public/newsletter?token=${encodeURIComponent(token)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.valid) {
          setEmail(d.email);
          setState(d.active === false ? 'done' : 'ready');
        } else {
          setState('invalid');
        }
      })
      .catch(() => setState('invalid'));
  }, [token]);

  const confirmUnsubscribe = async () => {
    const res = await fetch(`/api/v1/public/newsletter?token=${encodeURIComponent(token)}`, {
      method: 'DELETE',
    });
    setState(res.ok ? 'done' : 'invalid');
  };

  return (
    <PublicPageShell pathname="/unsubscribe">
      <div className="mx-auto max-w-md px-section-x py-section-y">
        <div className="flex flex-col gap-4 rounded-20 border border-hairline bg-white p-6 shadow-card">
          <h1 className="text-22 font-bold">{uMsg.title || 'Unsubscribe from the newsletter'}</h1>
          {state === 'checking' && <p className="text-muted">{uMsg.checking || 'Checking your link…'}</p>}
          {state === 'ready' && (
            <>
              <p className="text-14.5 text-ink-body">
                {(uMsg.confirm || 'Stop sending newsletters to {email}?').replace('{email}', email)}
              </p>
              <Button variant="danger" onClick={confirmUnsubscribe}>{uMsg.cta || 'Unsubscribe'}</Button>
            </>
          )}
          {state === 'done' && (
            <p className="text-14.5 font-semibold text-green-deep">
              ✓ {uMsg.done || 'Done — you will not receive our newsletter any more.'}
            </p>
          )}
          {state === 'invalid' && (
            <>
              <p className="text-14 text-muted">
                {uMsg.invalid || 'This unsubscribe link is not valid. Contact us on WhatsApp for assistance.'}
              </p>
              <Button variant="outlineWhatsapp" external href={`https://wa.me/${agency.whatsappDigits}`}>
                {uMsg.contact || 'Contact us on WhatsApp'}
              </Button>
            </>
          )}
          <Link href={locale === 'en' ? '/en' : '/'} className="text-13 font-semibold text-blue">
            ← Back to website
          </Link>
        </div>
      </div>
    </PublicPageShell>
  );
}
