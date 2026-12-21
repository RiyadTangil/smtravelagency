'use client';

import React, { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { Button, InputField, Modal, SelectField } from '@/components/ui';
import type { PortalProfile } from '../types';

export function ProfileTab({
  profile,
  onRefresh,
}: {
  profile: PortalProfile;
  onRefresh: () => void;
}) {
  const { messages } = useSite();
  const pMsg = messages.portal?.profile || {};

  const [name, setName] = useState(profile.name || '');
  const [address, setAddress] = useState(profile.address || '');
  const [messageLanguage, setMessageLanguage] = useState<'bn' | 'en'>(profile.messageLanguage || 'bn');
  const [whatsappOptIn, setWhatsappOptIn] = useState(profile.whatsappOptIn ?? true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const [changeKind, setChangeKind] = useState<'phone' | 'email' | null>(null);
  const [newVal, setNewVal] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [demoCode, setDemoCode] = useState('');
  const [changeErr, setChangeErr] = useState('');

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const res = await fetch('/api/v1/customer/portal/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, address, messageLanguage, whatsappOptIn }),
      });
      if (res.ok) {
        setSavedMsg(pMsg.saved || 'Saved.');
        onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const sendOtp = async () => {
    setChangeErr('');
    const res = await fetch('/api/v1/customer/portal/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'send_change_code', kind: changeKind, value: newVal }),
    });
    const data = await res.json();
    if (!res.ok) {
      setChangeErr(data.error || 'Failed');
      return;
    }
    setDemoCode(data.demoCode || '123456');
    setOtpCode(data.demoCode || '123456');
    setOtpSent(true);
  };

  const confirmOtp = async () => {
    setChangeErr('');
    const res = await fetch('/api/v1/customer/portal/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'confirm_change', code: otpCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setChangeErr(data.error || 'Invalid code');
      return;
    }
    setChangeKind(null);
    setOtpSent(false);
    setNewVal('');
    onRefresh();
  };

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <form onSubmit={saveProfile} className="flex flex-col gap-3.5 rounded-20 border border-hairline bg-white p-5">
        <h3 className="text-17 font-bold">{pMsg.title || 'My details'}</h3>
        <InputField label={pMsg.name || 'Name'} required value={name} onChange={(e) => setName(e.target.value)} />
        <InputField label={pMsg.address || 'Address'} value={address} onChange={(e) => setAddress(e.target.value)} />
        <SelectField
          label={pMsg.messageLanguage || 'Language for messages'}
          value={messageLanguage}
          onChange={(e) => setMessageLanguage(e.target.value as 'bn' | 'en')}
        >
          <option value="bn">বাংলা (Bangla)</option>
          <option value="en">English</option>
        </SelectField>
        <label className="flex items-center gap-2 text-13.5">
          <input
            type="checkbox"
            checked={whatsappOptIn}
            onChange={(e) => setWhatsappOptIn(e.target.checked)}
          />
          <span>{pMsg.whatsapp || 'Trip updates on WhatsApp'}</span>
        </label>
        {savedMsg && <span className="text-13 font-semibold text-green-deep">✓ {savedMsg}</span>}
        <Button type="submit" variant="cta" size="sm" className="self-start" disabled={saving}>
          {pMsg.save || 'Save'}
        </Button>
      </form>

      <div className="flex flex-col gap-3.5 rounded-20 border border-hairline bg-white p-5">
        <h3 className="text-17 font-bold">{pMsg.signInDetails || 'Mobile and email'}</h3>
        <div className="flex items-center justify-between rounded-14 bg-paper-soft p-3.5 text-13.5">
          <div>
            <span className="block text-11.5 text-muted">{pMsg.phone || 'Mobile'}</span>
            <strong>{profile.phone}</strong>
          </div>
          <Button variant="outlineInk" size="xs" onClick={() => { setChangeKind('phone'); setOtpSent(false); }}>
            {pMsg.change || 'Change'}
          </Button>
        </div>
        <div className="flex items-center justify-between rounded-14 bg-paper-soft p-3.5 text-13.5">
          <div>
            <span className="block text-11.5 text-muted">{pMsg.email || 'Email'}</span>
            <strong>{profile.email || pMsg.noEmail || 'No email added'}</strong>
          </div>
          <Button variant="outlineInk" size="xs" onClick={() => { setChangeKind('email'); setOtpSent(false); }}>
            {profile.email ? pMsg.change || 'Change' : pMsg.addEmail || 'Add email'}
          </Button>
        </div>
      </div>

      <Modal
        open={!!changeKind}
        onClose={() => setChangeKind(null)}
        title={changeKind === 'phone' ? pMsg.newPhone || 'Change mobile' : pMsg.newEmail || 'Update email'}
        size="sm"
      >
        <div className="flex flex-col gap-3">
          {!otpSent ? (
            <>
              <InputField
                label={changeKind === 'phone' ? 'New mobile number' : 'New email address'}
                value={newVal}
                onChange={(e) => setNewVal(e.target.value)}
              />
              {changeErr && <p className="m-0 text-12.5 text-red">{changeErr}</p>}
              <Button variant="cta" onClick={sendOtp}>{pMsg.sendCode || 'Send code'}</Button>
            </>
          ) : (
            <>
              {demoCode && (
                <div className="rounded-10 bg-orange-tint p-2.5 text-12 font-semibold text-orange-deep">
                  Demo OTP: <strong>{demoCode}</strong>
                </div>
              )}
              <InputField label={pMsg.code || '6-digit code'} value={otpCode} onChange={(e) => setOtpCode(e.target.value)} />
              {changeErr && <p className="m-0 text-12.5 text-red">{changeErr}</p>}
              <Button variant="cta" onClick={confirmOtp}>{pMsg.confirm || 'Confirm'}</Button>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
