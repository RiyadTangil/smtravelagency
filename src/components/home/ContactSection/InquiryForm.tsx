'use client';

import React, { useEffect, useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { Button, InputField, SelectField, TextareaField } from '@/components/ui';
import { destinationKeyOf } from '@/lib/package-filter';

export function InquiryForm() {
  const { siteContent, messages, locale, preselectedInquiryPackage } = useSite();
  const destinations = siteContent.destinations || [];
  const fMsg = messages.inquiryForm || messages.contact || {};

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [destination, setDestination] = useState(
    destinationKeyOf(destinations[0]) || 'nepal'
  );
  const [travelers, setTravelers] = useState(2);
  const [month, setMonth] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [reference, setReference] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedInquiryPackage) {
      setNotes((prev) =>
        prev.includes(preselectedInquiryPackage)
          ? prev
          : `Interested in package: ${preselectedInquiryPackage}`
      );
    }
  }, [preselectedInquiryPackage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMsg(null);
    try {
      const res = await fetch('/api/v1/public/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email: email || undefined,
          packageSlug: preselectedInquiryPackage || undefined,
          destination,
          travelers,
          preferredMonth: month || undefined,
          notes: notes || undefined,
          locale,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setStatus('error');
        setErrorMsg(json?.error?.message || 'Something went wrong');
        return;
      }
      setReference(json?.data?.reference ?? null);
      setStatus('success');
      setName('');
      setPhone('');
      setEmail('');
      setNotes('');
    } catch {
      setStatus('error');
      setErrorMsg('Something went wrong');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3.5 rounded-20 bg-white p-fluid-18-26 text-ink-deep shadow-panel"
      data-testid="inquiry-form"
    >
      <h3 className="font-display text-20 font-bold text-ink-deep">
        {fMsg.formTitle || fMsg.title || (locale === 'bn' ? 'ইনকোয়্যারি পাঠান' : 'Send an inquiry')}
      </h3>
      <div className="grid gap-3 md:grid-cols-2">
        <InputField
          label={fMsg.name || 'Full name'}
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <InputField
          label={fMsg.phone || 'Mobile / WhatsApp'}
          type="tel"
          required
          placeholder="+880 1XXX-XXXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <InputField
          label={fMsg.email || 'Email (optional)'}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <SelectField
          label={fMsg.destination || 'Destination'}
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
        >
          {destinations.map((d: any) => {
            const key = destinationKeyOf(d);
            return (
              <option key={key} value={key}>
                {d.label || d.name}
              </option>
            );
          })}
          <option value="custom">Custom / Multiple</option>
        </SelectField>
        <InputField
          label={fMsg.travelers || 'Travellers'}
          type="number"
          min={1}
          max={60}
          value={travelers}
          onChange={(e) => setTravelers(Math.max(1, Number(e.target.value) || 1))}
        />
        <InputField
          label={fMsg.month || 'Preferred month'}
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
      </div>
      <TextareaField
        label={fMsg.notes || 'Tell us about your plans'}
        rows={3}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />

      {status === 'error' && errorMsg && (
        <p role="alert" className="m-0 rounded-10 bg-red-tint px-3.5 py-2.5 text-13 text-red">
          {errorMsg}
        </p>
      )}
      {status === 'success' && (
        <p role="status" className="m-0 rounded-10 bg-green-tint px-3.5 py-2.5 text-13 text-green-deep">
          Thank you! Our team will reach out on WhatsApp shortly.
          {reference ? ` (Ref: ${reference})` : ''}
        </p>
      )}

      <Button type="submit" variant="cta" size="lg" fullWidth disabled={status === 'submitting'}>
        {status === 'submitting' ? 'Sending…' : fMsg.submit || 'Request a callback'}
      </Button>
    </form>
  );
}
