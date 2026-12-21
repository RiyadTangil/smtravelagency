'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Badge, Button, InputField, Modal, SelectField, Tabs, TextareaField } from '@/components/ui';
import { adminFetch, bdt } from '../admin-api';

export function PackagesPanel() {
  const [tab, setTab] = useState<'packages' | 'departures'>('packages');
  const [packages, setPackages] = useState<any[]>([]);
  const [departures, setDepartures] = useState<any[]>([]);
  const [editPkg, setEditPkg] = useState<any | null>(null);
  const [editDep, setEditDep] = useState<any | null>(null);

  const load = useCallback(() => {
    adminFetch('/api/v1/admin/catalog')
      .then((res) => {
        setPackages(res.packages || []);
        setDepartures(res.departures || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const savePkg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPkg) return;
    const isNew = !editPkg._id;
    await adminFetch('/api/v1/admin/catalog', {
      method: isNew ? 'POST' : 'PATCH',
      body: JSON.stringify({
        entity: 'packages',
        id: editPkg._id,
        data: {
          ...editPkg,
          durationDays: Number(editPkg.durationDays) || 6,
          durationNights: Number(editPkg.durationNights) || 5,
          listPrice: Number(editPkg.listPrice) || 50000,
          regularPrice: Number(editPkg.regularPrice) || Number(editPkg.listPrice) || 50000,
        },
      }),
    });
    setEditPkg(null);
    load();
  };

  const saveDep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDep) return;
    const isNew = !editDep._id;
    await adminFetch('/api/v1/admin/catalog', {
      method: isNew ? 'POST' : 'PATCH',
      body: JSON.stringify({
        entity: 'departures',
        id: editDep._id,
        data: {
          ...editDep,
          seatsTotal: Number(editDep.seatsTotal) || 20,
          seatsLeft: Number(editDep.seatsLeft) || 15,
          price: Number(editDep.price) || 70000,
        },
      }),
    });
    setEditDep(null);
    load();
  };

  const removeItem = async (entity: 'packages' | 'departures', id: string) => {
    if (!window.confirm('Delete this item?')) return;
    await adminFetch(`/api/v1/admin/catalog?entity=${entity}&id=${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs
          items={[
            { key: 'packages', label: 'Tour Packages', badge: packages.length },
            { key: 'departures', label: 'Fixed Group Departures', badge: departures.length },
          ]}
          activeKey={tab}
          onChange={setTab}
        />
        {tab === 'packages' ? (
          <Button variant="cta" size="xs" onClick={() => setEditPkg({ locale: 'en', code: 'BGH-NEW', slug: '', destinationSlug: 'nepal', destinationLabel: 'Nepal', title: '', summary: '', durationDays: 6, durationNights: 5, listPrice: 55000, includesAirfare: true })}>
            + Add Package
          </Button>
        ) : (
          <Button variant="cta" size="xs" onClick={() => setEditDep({ locale: 'en', packageSlug: packages[0]?.slug || '', title: '', startDate: '2026-12-20', endDate: '2026-12-26', seatsTotal: 20, seatsLeft: 20, price: 75000, guaranteed: true })}>
            + Add Departure Batch
          </Button>
        )}
      </div>

      {tab === 'packages' ? (
        <div className="flex flex-col gap-2.5">
          {packages.map((p) => (
            <div key={p._id} className="flex flex-wrap items-center justify-between gap-3 rounded-14 border border-hairline bg-white p-3.5 text-13.5">
              <div>
                <Badge tone="blueTint">{p.locale?.toUpperCase()}</Badge>{' '}
                <strong className="ml-1.5">{p.title}</strong>
                <div className="text-12 text-muted">{p.slug} · {p.durationNights}N/{p.durationDays}D · {bdt(p.listPrice || p.price)}</div>
              </div>
              <div className="flex gap-2">
                <Button variant="outlineInk" size="xs" onClick={() => setEditPkg(p)}>Edit</Button>
                <Button variant="danger" size="xs" onClick={() => removeItem('packages', p._id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {departures.map((d) => (
            <div key={d._id} className="flex flex-wrap items-center justify-between gap-3 rounded-14 border border-hairline bg-white p-3.5 text-13.5">
              <div>
                <Badge tone="orangeTint">{d.locale?.toUpperCase()}</Badge>{' '}
                <strong className="ml-1.5">{d.title}</strong>
                <div className="text-12 text-muted">{d.startDate} · {d.seatsLeft}/{d.seatsTotal} seats left · {bdt(d.price)}</div>
              </div>
              <div className="flex gap-2">
                <Button variant="outlineInk" size="xs" onClick={() => setEditDep(d)}>Edit</Button>
                <Button variant="danger" size="xs" onClick={() => removeItem('departures', d._id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!editPkg} onClose={() => setEditPkg(null)} title="Package Editor" size="lg">
        {editPkg && (
          <form onSubmit={savePkg} className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <SelectField label="Locale" value={editPkg.locale || 'en'} onChange={(e) => setEditPkg({ ...editPkg, locale: e.target.value })}>
                <option value="en">English (en)</option><option value="bn">Bangla (bn)</option>
              </SelectField>
              <InputField label="Code" required value={editPkg.code || ''} onChange={(e) => setEditPkg({ ...editPkg, code: e.target.value })} />
              <InputField label="URL Slug" required value={editPkg.slug || ''} onChange={(e) => setEditPkg({ ...editPkg, slug: e.target.value })} />
            </div>
            <InputField label="Title" required value={editPkg.title || ''} onChange={(e) => setEditPkg({ ...editPkg, title: e.target.value })} />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <InputField label="Destination Key" value={editPkg.destinationSlug || ''} onChange={(e) => setEditPkg({ ...editPkg, destinationSlug: e.target.value })} />
              <InputField label="Days" type="number" value={editPkg.durationDays || 6} onChange={(e) => setEditPkg({ ...editPkg, durationDays: e.target.value })} />
              <InputField label="Nights" type="number" value={editPkg.durationNights || 5} onChange={(e) => setEditPkg({ ...editPkg, durationNights: e.target.value })} />
              <InputField label="List Price (BDT)" type="number" value={editPkg.listPrice || 0} onChange={(e) => setEditPkg({ ...editPkg, listPrice: e.target.value })} />
            </div>
            <TextareaField label="Summary" rows={2} value={editPkg.summary || ''} onChange={(e) => setEditPkg({ ...editPkg, summary: e.target.value })} />
            <Button type="submit" variant="cta">Save Package</Button>
          </form>
        )}
      </Modal>

      <Modal open={!!editDep} onClose={() => setEditDep(null)} title="Group Departure Batch Editor">
        {editDep && (
          <form onSubmit={saveDep} className="flex flex-col gap-3">
            <InputField label="Batch Title" required value={editDep.title || ''} onChange={(e) => setEditDep({ ...editDep, title: e.target.value })} />
            <InputField label="Package Slug" required value={editDep.packageSlug || ''} onChange={(e) => setEditDep({ ...editDep, packageSlug: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Start Date" type="date" required value={editDep.startDate || ''} onChange={(e) => setEditDep({ ...editDep, startDate: e.target.value })} />
              <InputField label="Price (BDT)" type="number" required value={editDep.price || 0} onChange={(e) => setEditDep({ ...editDep, price: e.target.value })} />
              <InputField label="Total Seats" type="number" value={editDep.seatsTotal || 20} onChange={(e) => setEditDep({ ...editDep, seatsTotal: e.target.value })} />
              <InputField label="Seats Left" type="number" value={editDep.seatsLeft || 15} onChange={(e) => setEditDep({ ...editDep, seatsLeft: e.target.value })} />
            </div>
            <Button type="submit" variant="cta">Save Batch</Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
