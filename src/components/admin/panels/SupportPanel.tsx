'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Modal, Tabs } from '@/components/ui';
import { adminFetch, statusTone } from '../admin-api';

export function SupportPanel({ onMutate }: { onMutate: () => void }) {
  const [tab, setTab] = useState<'tickets' | 'nps'>('tickets');
  const [tickets, setTickets] = useState<any[]>([]);
  const [nps, setNps] = useState<any[]>([]);
  const [active, setActive] = useState<any | null>(null);
  const [reply, setReply] = useState('');

  const load = useCallback(() => {
    adminFetch('/api/v1/admin/support')
      .then((res) => {
        setTickets(res.tickets || []);
        setNps(res.nps || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const sendReply = async (status: 'answered' | 'closed') => {
    if (!active) return;
    const res = await adminFetch('/api/v1/admin/support', {
      method: 'POST',
      body: JSON.stringify({ ticketNumber: active.ticketNumber, body: reply, status }),
    });
    setActive(res.ticket);
    setReply('');
    load();
    onMutate();
  };

  return (
    <div className="flex flex-col gap-4">
      <Tabs
        items={[
          { key: 'tickets', label: 'Support Tickets', badge: tickets.length },
          { key: 'nps', label: 'Post-Trip NPS Scores', badge: nps.length },
        ]}
        activeKey={tab}
        onChange={setTab}
      />

      {tab === 'tickets' ? (
        <div className="flex flex-col gap-3">
          {tickets.map((t) => (
            <div key={t.ticketNumber} className="flex items-center justify-between rounded-16 border border-hairline bg-white p-4 text-13.5">
              <div>
                <strong>#{t.ticketNumber} · {t.subject}</strong>
                <div className="text-12 text-muted">{t.customerName} ({t.customerPhone}) · Booking: {t.bookingReference || 'General'}</div>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={statusTone(t.status)}>{t.status}</Badge>
                <Button variant="outlineBlue" size="xs" onClick={() => setActive(t)}>Reply</Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {nps.map((n) => (
            <div key={n._id} className="flex items-center justify-between rounded-16 border border-hairline bg-white p-4 text-13.5">
              <div>
                <strong>{n.tripTitle || n.bookingReference}</strong> ({n.customerPhone})
                {n.comment && <div className="mt-1 text-13 text-ink-body">“{n.comment}”</div>}
              </div>
              <Badge tone={n.score >= 9 ? 'greenTint' : n.score >= 7 ? 'blueTint' : 'redTint'}>
                Score: {n.score} / 10
              </Badge>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!active} onClose={() => setActive(null)} title={active ? `Ticket #${active.ticketNumber}` : ''} size="lg">
        {active && (
          <div className="flex flex-col gap-3">
            <div className="flex max-h-72 flex-col gap-2 overflow-y-auto rounded-12 bg-paper-soft p-3 text-13.5">
              {(active.messages || []).map((m: any, i: number) => (
                <div key={i} className={`rounded-12 p-2.5 ${m.senderRole === 'staff' ? 'bg-blue-tint' : 'bg-white border border-hairline'}`}>
                  <strong className="block text-11.5 text-muted">{m.senderName || m.senderRole}</strong>
                  <span>{m.body}</span>
                </div>
              ))}
            </div>
            <textarea
              rows={3}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Write staff response…"
              className="rounded-10 border border-input p-3 text-13.5"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outlineInk" size="xs" onClick={() => sendReply('closed')}>Close Ticket</Button>
              <Button variant="cta" size="xs" onClick={() => sendReply('answered')}>Send Reply</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
