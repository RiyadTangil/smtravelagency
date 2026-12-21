'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Badge, Tabs } from '@/components/ui';
import { adminFetch, shortDate, statusTone } from '../admin-api';

export function LeadsPanel({ onMutate }: { onMutate: () => void }) {
  const [tab, setTab] = useState<'inquiries' | 'airQuotes' | 'hotelQuotes' | 'subscribers'>('inquiries');
  const [data, setData] = useState<any>({ inquiries: [], airQuotes: [], hotelQuotes: [], subscribers: [] });

  const load = useCallback(() => {
    adminFetch('/api/v1/admin/leads')
      .then((res) => setData(res))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateLead = async (kind: string, id: string, status: string) => {
    await adminFetch('/api/v1/admin/leads', {
      method: 'PATCH',
      body: JSON.stringify({ kind, id, status }),
    });
    load();
    onMutate();
  };

  const list: any[] = data[tab] || [];

  return (
    <div className="flex flex-col gap-4">
      <Tabs
        items={[
          { key: 'inquiries', label: 'Tour Inquiries', badge: data.inquiries?.length || 0 },
          { key: 'airQuotes', label: 'Air Ticket Quotes', badge: data.airQuotes?.length || 0 },
          { key: 'hotelQuotes', label: 'Hotel Quotes', badge: data.hotelQuotes?.length || 0 },
          { key: 'subscribers', label: 'Newsletter', badge: data.subscribers?.length || 0 },
        ]}
        activeKey={tab}
        onChange={setTab}
      />

      <div className="flex flex-col gap-3">
        {list.map((item) => (
          <div key={item._id} className="flex flex-wrap items-center justify-between gap-3 rounded-16 border border-hairline bg-white p-4 text-13.5">
            {tab === 'subscribers' ? (
              <>
                <div>
                  <strong>{item.email}</strong> · <span className="text-12 text-muted">{shortDate(item.createdAt)}</span>
                </div>
                <Badge tone={item.active ? 'greenTint' : 'redTint'}>
                  {item.active ? 'Subscribed' : 'Unsubscribed'}
                </Badge>
              </>
            ) : (
              <>
                <div>
                  <strong>{item.name}</strong> ({item.phone})
                  <div className="text-12.5 text-muted">
                    {tab === 'inquiries' && `Destination: ${item.destination} · ${item.travellers} pax · ${item.message || ''}`}
                    {tab === 'airQuotes' && `${item.fromCity} → ${item.toCity} on ${item.departOn} (${item.passengers} pax, ${item.cabinClass})`}
                    {tab === 'hotelQuotes' && `${item.location} (${item.checkIn} to ${item.checkOut}, ${item.hotelCategory}★, ${item.guests} guests)`}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                  <select
                    value={item.status || 'new'}
                    onChange={(e) => updateLead(tab, item._id, e.target.value)}
                    className="rounded-8 border border-input px-2.5 py-1 text-12.5"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="quoted">Quoted</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
