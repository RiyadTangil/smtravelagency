'use client';

import React, { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { Button, InputField, SelectField } from '@/components/ui';

export function HotelQuoteTab() {
  const { locale, messages } = useSite();
  const hMsg = messages.hotel || {};

  const [form, setForm] = useState({
    location: '',
    checkIn: '',
    checkOut: '',
    hotelCategory: '3',
    guests: '2',
    name: '',
    phone: '',
    note: '',
  });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [err, setErr] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (form.checkOut && form.checkIn && form.checkOut <= form.checkIn) {
      setErr('Check-out date must be after check-in date.');
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/v1/public/hotel-quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, guests: Number(form.guests) || 2, locale }),
      });
      if (!res.ok) throw new Error('Could not send hotel request');
      setStatus('sent');
    } catch (error: any) {
      setStatus('error');
      setErr(error.message || 'Request failed');
    }
  };

  if (status === 'sent') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-14 bg-green-panel p-4 text-14 text-green-deep">
        <span>✓ {hMsg.sent || 'Hotel reservation inquiry received! We will share room rates on WhatsApp.'}</span>
        <Button variant="outlineInk" size="sm" onClick={() => setStatus('idle')}>
          New hotel quote
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <InputField
          label={hMsg.location || 'City / Hotel'}
          required
          placeholder="Pokhara / Cox's Bazar / Bangkok"
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
        />
        <InputField
          label={hMsg.checkIn || 'Check-in'}
          type="date"
          required
          value={form.checkIn}
          onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
        />
        <InputField
          label={hMsg.checkOut || 'Check-out'}
          type="date"
          required
          value={form.checkOut}
          onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
        />
        <SelectField
          label={hMsg.category || 'Hotel Star'}
          value={form.hotelCategory}
          onChange={(e) => setForm({ ...form, hotelCategory: e.target.value })}
        >
          <option value="3">3 ★ Standard</option>
          <option value="4">4 ★ Superior</option>
          <option value="5">5 ★ Luxury</option>
        </SelectField>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <InputField
          label={hMsg.guests || 'Guests'}
          type="number"
          min={1}
          max={40}
          value={form.guests}
          onChange={(e) => setForm({ ...form, guests: e.target.value })}
        />
        <InputField
          label={hMsg.name || 'Your name'}
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <InputField
          label={hMsg.phone || 'Mobile / WhatsApp'}
          type="tel"
          required
          placeholder="01XXXXXXXXX"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <InputField
          label={hMsg.note || 'Preferences (optional)'}
          placeholder="Twin beds, sea view…"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
        />
      </div>
      {err && <p className="m-0 text-13 font-semibold text-red">{err}</p>}
      <div className="flex justify-end">
        <Button type="submit" variant="cta" size="md" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : hMsg.cta || 'Get hotel rates'}
        </Button>
      </div>
    </form>
  );
}
