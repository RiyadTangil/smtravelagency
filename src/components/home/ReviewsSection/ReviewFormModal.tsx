'use client';

import React, { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { Button, InputField, Modal, SelectField, TextareaField } from '@/components/ui';

export function ReviewForm({
  packageSlug,
  variant = 'outlineBlue',
}: {
  packageSlug?: string;
  variant?: 'cta' | 'outlineBlue' | 'outlineInk';
}) {
  const { siteContent, messages } = useSite();
  const packages = siteContent.packages || [];
  const rfMsg = messages.reviewForm || {};

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [selectedSlug, setSelectedSlug] = useState(packageSlug || packages[0]?.slug || '');
  const [tripLabel, setTripLabel] = useState('');
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [err, setErr] = useState('');

  const selectedPkg = packages.find((p: any) => p.slug === selectedSlug);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || quote.trim().length < 10) {
      setErr(rfMsg.validation || 'Please enter your name and at least 10 characters.');
      return;
    }
    setStatus('submitting');
    setErr('');
    try {
      const res = await fetch('/api/v1/public/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewerName: name.trim(),
          name: name.trim(),
          tripLabel: tripLabel.trim() || selectedPkg?.title || 'Bhabaghure Holidays',
          packageSlug: selectedSlug || undefined,
          rating,
          quote: quote.trim(),
        }),
      });
      if (!res.ok) throw new Error('Submission failed');
      setStatus('success');
    } catch {
      setStatus('error');
      setErr(rfMsg.error || 'Could not submit right now.');
    }
  };

  return (
    <>
      <Button
        variant={variant}
        size="md"
        onClick={() => {
          setStatus('idle');
          setErr('');
          setOpen(true);
        }}
        data-testid="open-review-form"
      >
        ✍ {rfMsg.open || 'Write a review'}
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={rfMsg.heading || 'Tell future travellers how it went'}
        subtitle={rfMsg.sub || 'Submitted reviews are checked by our team before going live.'}
      >
        {status === 'success' ? (
          <div className="flex flex-col gap-3 rounded-14 bg-green-tint p-5 text-14 text-green-deep">
            <strong>{rfMsg.thanksTitle || 'Thank you for your review!'}</strong>
            <p className="m-0">{rfMsg.thanksBody || 'We will publish it after a quick verification.'}</p>
            <Button variant="cta" size="sm" onClick={() => setOpen(false)} className="self-start">
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <InputField
              label={rfMsg.name || 'Your name'}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {!packageSlug && (
              <SelectField
                label={rfMsg.package || 'Which tour did you join?'}
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
              >
                <option value="">Custom trip / Other</option>
                {packages.map((p: any) => (
                  <option key={p.slug} value={p.slug}>
                    {p.title}
                  </option>
                ))}
              </SelectField>
            )}
            <InputField
              label={rfMsg.tripLabel || 'Trip & month (optional)'}
              value={tripLabel}
              onChange={(e) => setTripLabel(e.target.value)}
              placeholder={selectedPkg?.title}
            />
            <div className="flex flex-col gap-1 text-12.5 font-semibold text-ink-muted">
              <span>{rfMsg.rating || 'Rating'}</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`cursor-pointer border-0 bg-transparent p-1 text-24 ${
                      star <= rating ? 'text-orange' : 'text-hairline-hover'
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <TextareaField
              label={rfMsg.quote || 'Your review'}
              rows={4}
              required
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
            />
            {err && <p className="m-0 text-13 font-semibold text-red">{err}</p>}
            <Button type="submit" variant="cta" fullWidth disabled={status === 'submitting'}>
              {status === 'submitting' ? 'Sending…' : rfMsg.submit || 'Submit review'}
            </Button>
          </form>
        )}
      </Modal>
    </>
  );
}
