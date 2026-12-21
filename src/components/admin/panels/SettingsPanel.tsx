'use client';

import React, { useEffect, useState } from 'react';
import { Button, InputField } from '@/components/ui';
import { adminFetch } from '../admin-api';

const FEATURE_KEYS = [
  'offers',
  'visas',
  'reviews',
  'tourPhotos',
  'gallery',
  'team',
  'creator',
  'partners',
  'blog',
  'newsletter',
];

export function SettingsPanel() {
  const [settings, setSettings] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    adminFetch('/api/v1/admin/settings')
      .then((res) => setSettings(res.settings))
      .catch(() => {});
  }, []);

  if (!settings) return <div className="p-6 text-muted">Loading settings…</div>;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const res = await adminFetch('/api/v1/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      setSettings(res.settings);
      setSavedMsg('White-label settings saved! Refresh public site to see updates.');
    } finally {
      setSaving(false);
    }
  };

  const setNested = (group: string, key: string, val: any) =>
    setSettings((s: any) => ({ ...s, [group]: { ...(s[group] || {}), [key]: val } }));

  return (
    <form onSubmit={save} className="flex flex-col gap-6">
      <div className="rounded-18 border border-hairline bg-white p-5">
        <h3 className="mb-3 text-16 font-bold">1. White-Label Agency Identity</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InputField label="Brand Name (English)" value={settings.brand?.en || ''} onChange={(e) => setNested('brand', 'en', e.target.value)} />
          <InputField label="Brand Name (Bangla)" value={settings.brand?.bn || ''} onChange={(e) => setNested('brand', 'bn', e.target.value)} />
          <InputField label="Legal Company (English)" value={settings.companyName?.en || ''} onChange={(e) => setNested('companyName', 'en', e.target.value)} />
          <InputField label="Civil Aviation Licence" value={settings.civilAviationNo || ''} onChange={(e) => setSettings({ ...settings, civilAviationNo: e.target.value })} />
          <InputField label="Office Address (English)" value={settings.address?.en || ''} onChange={(e) => setNested('address', 'en', e.target.value)} />
          <InputField label="Office Address (Bangla)" value={settings.address?.bn || ''} onChange={(e) => setNested('address', 'bn', e.target.value)} />
        </div>
      </div>

      <div className="rounded-18 border border-hairline bg-white p-5">
        <h3 className="mb-3 text-16 font-bold">2. Contact, Logos & Hero Video</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <InputField label="Phone" value={settings.contact?.phone || ''} onChange={(e) => setNested('contact', 'phone', e.target.value)} />
          <InputField label="WhatsApp" value={settings.contact?.whatsapp || ''} onChange={(e) => setNested('contact', 'whatsapp', e.target.value)} />
          <InputField label="Email" value={settings.contact?.email || ''} onChange={(e) => setNested('contact', 'email', e.target.value)} />
          <InputField label="Header Logo URL" value={settings.logos?.logoUrl || ''} onChange={(e) => setNested('logos', 'logoUrl', e.target.value)} />
          <InputField label="Hero Video URL" value={settings.hero?.videoUrl || ''} onChange={(e) => setNested('hero', 'videoUrl', e.target.value)} />
          <InputField label="Hero Poster URL" value={settings.hero?.posterUrl || ''} onChange={(e) => setNested('hero', 'posterUrl', e.target.value)} />
        </div>
      </div>

      <div className="rounded-18 border border-hairline bg-white p-5">
        <h3 className="mb-3 text-16 font-bold">3. Bank (NPSB) & bKash Accounts</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <InputField label="Bank Name" value={settings.payments?.bankName || ''} onChange={(e) => setNested('payments', 'bankName', e.target.value)} />
          <InputField label="Branch" value={settings.payments?.bankBranch || ''} onChange={(e) => setNested('payments', 'bankBranch', e.target.value)} />
          <InputField label="Routing No." value={settings.payments?.bankRoutingNumber || ''} onChange={(e) => setNested('payments', 'bankRoutingNumber', e.target.value)} />
          <InputField label="Account Name" value={settings.payments?.bankAccountName || ''} onChange={(e) => setNested('payments', 'bankAccountName', e.target.value)} />
          <InputField label="Account No." value={settings.payments?.bankAccountNumber || ''} onChange={(e) => setNested('payments', 'bankAccountNumber', e.target.value)} />
          <InputField label="bKash Number" value={settings.payments?.bKashNumber || ''} onChange={(e) => setNested('payments', 'bKashNumber', e.target.value)} />
        </div>
      </div>

      <div className="rounded-18 border border-hairline bg-white p-5">
        <h3 className="mb-3 text-16 font-bold">4. Storefront Section Feature Flags</h3>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {FEATURE_KEYS.map((fk) => (
            <label key={fk} className="flex items-center gap-2 rounded-10 border border-hairline p-2.5 text-13 font-semibold">
              <input
                type="checkbox"
                checked={settings.features?.[fk] !== false}
                onChange={(e) => setNested('features', fk, e.target.checked)}
              />
              <span>{fk}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Button type="submit" variant="cta" size="lg" disabled={saving}>
          {saving ? 'Saving…' : 'Save All Agency Settings'}
        </Button>
        {savedMsg && <span className="text-13.5 font-semibold text-green-deep">✓ {savedMsg}</span>}
      </div>
    </form>
  );
}
