'use client';

import React, { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { Badge, Button, InputField, Modal, SelectField, TextareaField } from '@/components/ui';
import type { PortalOverviewData, PortalTicket } from '../types';

export function SupportTab({
  data,
  onRefresh,
}: {
  data: PortalOverviewData;
  onRefresh: () => void;
}) {
  const { messages } = useSite();
  const sMsg = messages.portal?.support || {};

  const [newOpen, setNewOpen] = useState(false);
  const [activeTicket, setActiveTicket] = useState<PortalTicket | null>(null);
  const [bookingRef, setBookingRef] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;
    setSending(true);
    try {
      const res = await fetch('/api/v1/customer/portal/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          bookingReference: bookingRef,
          subject: subject.trim(),
          body: body.trim(),
        }),
      });
      if (res.ok) {
        setSubject('');
        setBody('');
        setNewOpen(false);
        onRefresh();
      }
    } finally {
      setSending(false);
    }
  };

  const sendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    setSending(true);
    try {
      const res = await fetch('/api/v1/customer/portal/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reply',
          ticketNumber: activeTicket.ticketNumber,
          body: replyText.trim(),
        }),
      });
      const json = await res.json();
      if (res.ok && json.ticket) {
        setActiveTicket(json.ticket);
        setReplyText('');
        onRefresh();
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-18 font-bold">{sMsg.tickets || 'My requests'}</h2>
        <Button variant="cta" size="sm" onClick={() => setNewOpen(true)}>
          + {sMsg.newTicket || 'New request'}
        </Button>
      </div>

      {data.tickets.length === 0 ? (
        <div className="rounded-18 border border-hairline bg-white p-8 text-center text-muted">
          {sMsg.noTickets || 'No support requests yet.'}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {data.tickets.map((t) => (
            <button
              key={t.ticketNumber}
              type="button"
              onClick={() => setActiveTicket(t)}
              className="flex cursor-pointer items-center justify-between rounded-16 border border-hairline bg-white p-4 text-left transition hover:border-blue"
            >
              <div>
                <strong className="block text-15 font-bold text-ink">
                  {t.subject} <span className="text-12 font-normal text-muted">#{t.ticketNumber}</span>
                </strong>
                {t.bookingReference && (
                  <span className="text-12 text-muted">Booking: {t.bookingReference}</span>
                )}
              </div>
              <Badge
                tone={
                  t.status === 'answered'
                    ? 'greenTint'
                    : t.status === 'closed'
                    ? 'neutral'
                    : 'orangeTint'
                }
              >
                {messages.portal?.ticketStatus?.[t.status] || t.status}
              </Badge>
            </button>
          ))}
        </div>
      )}

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title={sMsg.newTicket || 'New support request'}>
        <form onSubmit={createTicket} className="flex flex-col gap-3">
          <SelectField
            label={sMsg.booking || 'Related booking'}
            value={bookingRef}
            onChange={(e) => setBookingRef(e.target.value)}
          >
            <option value="">{sMsg.noBooking || 'General question'}</option>
            {data.bookings.map((b) => (
              <option key={b.reference} value={b.reference}>
                {b.reference} — {b.packageTitle}
              </option>
            ))}
          </SelectField>
          <InputField
            label={sMsg.subject || 'Subject'}
            required
            placeholder={sMsg.subjectPh || 'e.g. Change room type'}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <TextareaField
            label={sMsg.details || 'Details'}
            rows={4}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <Button type="submit" variant="cta" disabled={sending}>
            {sMsg.send || 'Send request'}
          </Button>
        </form>
      </Modal>

      <Modal
        open={!!activeTicket}
        onClose={() => setActiveTicket(null)}
        title={activeTicket ? `${activeTicket.subject} (#${activeTicket.ticketNumber})` : ''}
        size="lg"
      >
        {activeTicket && (
          <div className="flex flex-col gap-3.5">
            <div className="flex max-h-80 flex-col gap-2.5 overflow-y-auto rounded-14 bg-paper-soft p-3.5">
              {activeTicket.messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`max-w-[85%] rounded-14 p-3 text-13.5 ${
                    m.senderRole === 'customer'
                      ? 'self-end bg-blue text-white'
                      : 'self-start border border-hairline bg-white text-ink'
                  }`}
                >
                  <div className="mb-1 text-11 opacity-75">
                    {m.senderRole === 'customer' ? sMsg.you || 'You' : m.senderName || 'Bhabaghure Support'}
                  </div>
                  <p className="m-0 whitespace-pre-wrap">{m.body}</p>
                </div>
              ))}
            </div>
            {activeTicket.status !== 'closed' && (
              <form onSubmit={sendReply} className="flex gap-2">
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={sMsg.addMessage || 'Write a reply…'}
                  className="flex-1 rounded-pill border border-input px-4 py-2 text-13.5"
                />
                <Button type="submit" variant="blue" size="sm" disabled={sending}>
                  {sMsg.sendMessage || 'Send'}
                </Button>
              </form>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
