'use client';

import React, { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { Button, InputField, SelectField } from '@/components/ui';

export function AirQuoteTab() {
  const { locale, messages } = useSite();
  const airMsg = messages.air || {};

  const [form, setForm] = useState({
    fromCity: 'Dhaka (DAC)',
    toCity: '',
    departOn: '',
    returnOn: '',
    passengers: '1',
    cabinClass: 'economy',
    name: '',
    phone: '',
    email: '',
  });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [err, setErr] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (form.returnOn && form.departOn && form.returnOn < form.departOn) {
      setErr(airMsg.returnBeforeDepart || 'Return date must be after departure date.');
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/v1/public/air-quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, passengers: Number(form.passengers) || 1, locale }),
      });
      if (!res.ok) throw new Error('Could not send air ticket request');
      setStatus('sent');
    } catch (error: any) {
      setStatus('error');
      setErr(error.message || 'Request failed');
    }
  };

  if (status === 'sent') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-14 bg-green-panel p-4 text-14 text-green-deep">
        <span>✓ {airMsg.sent || 'Air ticket quote request received! Our ticketing desk will message you on WhatsApp shortly.'}</span>
        <Button variant="outlineInk" size="sm" onClick={() => setStatus('idle')}>
          New flight quote
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <InputField
          label={airMsg.from || 'From'}
          required
          value={form.fromCity}
          onChange={(e) => setForm({ ...form, fromCity: e.target.value })}
        />
        <InputField
          label={airMsg.to || 'To'}
          required
          placeholder="Kathmandu / Bangkok"
          value={form.toCity}
          onChange={(e) => setForm({ ...form, toCity: e.target.value })}
        />
        <InputField
          label={airMsg.depart || 'Departure'}
          type="date"
          required
          value={form.departOn}
          onChange={(e) => setForm({ ...form, departOn: e.target.value })}
        />
        <InputField
          label={airMsg.return || 'Return (optional)'}
          type="date"
          value={form.returnOn}
          onChange={(e) => setForm({ ...form, returnOn: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <InputField
          label={airMsg.passengers || 'Passengers'}
          type="number"
          min={1}
          max={40}
          value={form.passengers}
          onChange={(e) => setForm({ ...form, passengers: e.target.value })}
        />
        <SelectField
          label={airMsg.cabin || 'Class'}
          value={form.cabinClass}
          onChange={(e) => setForm({ ...form, cabinClass: e.target.value })}
        >
          <option value="economy">Economy</option>
          <option value="business">Business</option>
        </SelectField>
        <InputField
          label={airMsg.name || 'Your name'}
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <InputField
          label={airMsg.phone || 'Mobile / WhatsApp'}
          type="tel"
          required
          placeholder="01XXXXXXXXX"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
      </div>
      {err && <p className="m-0 text-13 font-semibold text-red">{err}</p>}
      <div className="flex justify-end">
        <Button type="submit" variant="cta" size="md" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : airMsg.cta || 'Get airfare quote'}
        </Button>
      </div>
    </form>
  );
}
