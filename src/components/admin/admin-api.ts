import type { BadgeTone } from '@/components/ui';

export type AdminSection =
  | 'dashboard'
  | 'bookings'
  | 'payments'
  | 'documents'
  | 'quotations'
  | 'leads'
  | 'support'
  | 'packages'
  | 'visas'
  | 'cms'
  | 'settings';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'operator' | 'support';
}

export interface AdminQueues {
  pendingPayments: number;
  pendingDocuments: number;
  openTickets: number;
  newLeads: number;
  unapprovedReviews: number;
}

export const ADMIN_NAV_ITEMS: Array<{
  key: AdminSection;
  label: string;
  shortDesc: string;
  queueKey?: keyof AdminQueues;
}> = [
  { key: 'dashboard', label: 'Dashboard', shortDesc: 'KPIs & action queues' },
  { key: 'bookings', label: 'Bookings', shortDesc: 'Reservations & e-tickets' },
  { key: 'payments', label: 'Payments & Proofs', shortDesc: 'Verify slips & receipts', queueKey: 'pendingPayments' },
  { key: 'documents', label: 'Traveller Docs', shortDesc: 'Passports & KYC', queueKey: 'pendingDocuments' },
  { key: 'quotations', label: 'Quotations', shortDesc: 'Custom portal quotes' },
  { key: 'leads', label: 'Inquiries & Quotes', shortDesc: 'Tour, air & hotel leads', queueKey: 'newLeads' },
  { key: 'support', label: 'Support & NPS', shortDesc: 'Tickets & ratings', queueKey: 'openTickets' },
  { key: 'packages', label: 'Packages & Batches', shortDesc: 'Tours & departures' },
  { key: 'visas', label: 'Visas & Coupons', shortDesc: 'Visas & promo codes' },
  { key: 'cms', label: 'CMS & Reviews', shortDesc: 'Reviews, banners & blog', queueKey: 'unapprovedReviews' },
  { key: 'settings', label: 'Agency Settings', shortDesc: 'White-label & flags' },
];

export async function adminFetch<T = any>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body && !(init.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data as T;
}

export async function uploadAdminFile(
  file: File,
  folder: string,
  visibility: 'public' | 'private' = 'public'
): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('folder', folder);
  fd.append('visibility', visibility);
  const res = await fetch('/api/v1/uploads', { method: 'POST', body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.file?.url) throw new Error(data?.error || 'Upload failed.');
  return data.file.url as string;
}

export function bdt(amount?: number | null): string {
  return `৳ ${new Intl.NumberFormat('en-IN').format(Math.round(Number(amount || 0)))}`;
}

export function shortDate(val?: string | Date | null): string {
  if (!val) return '—';
  const d = new Date(val);
  if (isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function statusTone(status?: string): BadgeTone {
  switch (String(status || '').toLowerCase()) {
    case 'confirmed':
    case 'completed':
    case 'approved':
    case 'verified':
    case 'issued':
    case 'accepted':
    case 'converted':
    case 'active':
    case 'published':
      return 'greenTint';
    case 'checking':
    case 'pending':
    case 'uploaded':
    case 'sent':
    case 'contacted':
    case 'quoted':
    case 'answered':
      return 'blueTint';
    case 'unpaid':
    case 'open':
    case 'new':
      return 'orangeTint';
    case 'rejected':
    case 'cancelled':
    case 'declined':
    case 'expired':
      return 'redTint';
    default:
      return 'neutral';
  }
}
