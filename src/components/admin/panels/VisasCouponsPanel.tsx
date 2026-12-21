'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Badge, Button, InputField, Modal, SelectField, Tabs } from '@/components/ui';
import { adminFetch, bdt } from '../admin-api';

export function VisasCouponsPanel() {
  const [tab, setTab] = useState<'visas' | 'coupons'>('visas');
  const [visas, setVisas] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [editVisa, setEditVisa] = useState<any | null>(null);
  const [editCoupon, setEditCoupon] = useState<any | null>(null);

  const load = useCallback(() => {
    adminFetch('/api/v1/admin/catalog')
      .then((res) => {
        setVisas(res.visas || []);
        setCoupons(res.coupons || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveVisa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editVisa) return;
    await adminFetch('/api/v1/admin/catalog', {
      method: editVisa._id ? 'PATCH' : 'POST',
      body: JSON.stringify({
        entity: 'visas',
        id: editVisa._id,
        data: { ...editVisa, price: Number(editVisa.price) || 0 },
      }),
    });
    setEditVisa(null);
    load();
  };

  const saveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCoupon) return;
    await adminFetch('/api/v1/admin/catalog', {
      method: editCoupon._id ? 'PATCH' : 'POST',
      body: JSON.stringify({
        entity: 'coupons',
        id: editCoupon._id,
        data: {
          ...editCoupon,
          value: Number(editCoupon.value) || 5,
          maxDiscount: Number(editCoupon.maxDiscount) || 5000,
          minBookingAmount: Number(editCoupon.minBookingAmount) || 0,
        },
      }),
    });
    setEditCoupon(null);
    load();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Tabs
          items={[
            { key: 'visas', label: 'Visa Services', badge: visas.length },
            { key: 'coupons', label: 'Promo Coupons', badge: coupons.length },
          ]}
          activeKey={tab}
          onChange={setTab}
        />
        {tab === 'visas' ? (
          <Button variant="cta" size="xs" onClick={() => setEditVisa({ locale: 'en', slug: '', country: '', countryCode: '', visaType: 'E-Visa', price: 5000, processing: '5-7 working days' })}>
            + Add Visa
          </Button>
        ) : (
          <Button variant="cta" size="xs" onClick={() => setEditCoupon({ code: '', discountType: 'percent', value: 10, maxDiscount: 5000, minBookingAmount: 15000, active: true })}>
            + Add Coupon
          </Button>
        )}
      </div>

      {tab === 'visas' ? (
        <div className="flex flex-col gap-2.5">
          {visas.map((v) => (
            <div key={v._id} className="flex items-center justify-between rounded-14 border border-hairline bg-white p-3.5 text-13.5">
              <div>
                <Badge tone="blueTint">{v.locale?.toUpperCase()}</Badge>{' '}
                <strong className="ml-1.5">{v.country || v.countryName} — {v.visaType}</strong>
                <div className="text-12 text-muted">{v.slug} · {bdt(v.price)}</div>
              </div>
              <Button variant="outlineInk" size="xs" onClick={() => setEditVisa(v)}>Edit</Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {coupons.map((c) => (
            <div key={c._id} className="flex items-center justify-between rounded-14 border border-hairline bg-white p-3.5 text-13.5">
              <div>
                <strong className="font-mono text-15 text-orange-deep">{c.code}</strong>
                <span className="ml-2 text-12.5 text-muted">
                  {c.discountType === 'percent' ? `${c.value}% off` : bdt(c.value)} (Min {bdt(c.minBookingAmount)})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={c.active ? 'greenTint' : 'redTint'}>{c.active ? 'Active' : 'Disabled'}</Badge>
                <Button variant="outlineInk" size="xs" onClick={() => setEditCoupon(c)}>Edit</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!editVisa} onClose={() => setEditVisa(null)} title="Visa Service Editor">
        {editVisa && (
          <form onSubmit={saveVisa} className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <SelectField label="Locale" value={editVisa.locale || 'en'} onChange={(e) => setEditVisa({ ...editVisa, locale: e.target.value })}>
                <option value="en">English</option><option value="bn">Bangla</option>
              </SelectField>
              <InputField label="Country Code" value={editVisa.countryCode || ''} onChange={(e) => setEditVisa({ ...editVisa, countryCode: e.target.value })} />
            </div>
            <InputField label="Country Name" required value={editVisa.country || editVisa.countryName || ''} onChange={(e) => setEditVisa({ ...editVisa, country: e.target.value, countryName: e.target.value })} />
            <InputField label="Slug" required value={editVisa.slug || ''} onChange={(e) => setEditVisa({ ...editVisa, slug: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Visa Type" required value={editVisa.visaType || ''} onChange={(e) => setEditVisa({ ...editVisa, visaType: e.target.value })} />
              <InputField label="Fee (BDT)" type="number" value={editVisa.price || 0} onChange={(e) => setEditVisa({ ...editVisa, price: e.target.value })} />
            </div>
            <Button type="submit" variant="cta">Save Visa</Button>
          </form>
        )}
      </Modal>

      <Modal open={!!editCoupon} onClose={() => setEditCoupon(null)} title="Promo Coupon Editor">
        {editCoupon && (
          <form onSubmit={saveCoupon} className="flex flex-col gap-3">
            <InputField label="Coupon Code" required value={editCoupon.code || ''} onChange={(e) => setEditCoupon({ ...editCoupon, code: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <SelectField label="Type" value={editCoupon.discountType} onChange={(e) => setEditCoupon({ ...editCoupon, discountType: e.target.value })}>
                <option value="percent">Percent (%)</option><option value="fixed">Fixed BDT</option>
              </SelectField>
              <InputField label="Value" type="number" value={editCoupon.value} onChange={(e) => setEditCoupon({ ...editCoupon, value: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Max Discount" type="number" value={editCoupon.maxDiscount || 0} onChange={(e) => setEditCoupon({ ...editCoupon, maxDiscount: e.target.value })} />
              <InputField label="Min Booking" type="number" value={editCoupon.minBookingAmount || 0} onChange={(e) => setEditCoupon({ ...editCoupon, minBookingAmount: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-13.5">
              <input type="checkbox" checked={Boolean(editCoupon.active)} onChange={(e) => setEditCoupon({ ...editCoupon, active: e.target.checked })} />
              <span>Coupon active</span>
            </label>
            <Button type="submit" variant="cta">Save Coupon</Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
