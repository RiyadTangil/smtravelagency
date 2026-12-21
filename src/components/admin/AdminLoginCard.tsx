'use client';

import React, { useState } from 'react';
import { Button, InputField } from '@/components/ui';
import { adminFetch, type AdminUser } from './admin-api';

export function AdminLoginCard({ onSuccess }: { onSuccess: (u: AdminUser) => void }) {
  const [email, setEmail] = useState('admin@bhabaghure.com.bd');
  const [password, setPassword] = useState('Admin@2026');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminFetch<{ admin: AdminUser }>('/api/v1/admin/auth', {
        method: 'POST',
        body: JSON.stringify({ action: 'login', email, password }),
      });
      onSuccess(res.admin);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-deep p-4">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-md flex-col gap-4 rounded-22 bg-white p-7 text-ink shadow-modal"
      >
        <div>
          <span className="font-display text-12 font-bold text-orange-deep uppercase">OTA Operations & CMS</span>
          <h1 className="mt-1 font-display text-24 font-extrabold">Admin Sign In</h1>
          <p className="mt-1 text-13 text-muted">Default seeded credentials are pre-filled for local testing.</p>
        </div>
        <InputField label="Staff Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <InputField label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="m-0 text-13 font-semibold text-red">{error}</p>}
        <Button type="submit" variant="cta" size="lg" fullWidth disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in to Admin Desk'}
        </Button>
      </form>
    </div>
  );
}
