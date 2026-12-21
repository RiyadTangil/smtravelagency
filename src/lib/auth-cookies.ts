import { cookies } from 'next/headers';
import { signToken, verifyToken } from './crypto';

export const CUSTOMER_COOKIE = 'bgh_customer_session';
export const ADMIN_COOKIE = 'bgh_admin_session';

export interface CustomerSessionPayload {
  phone: string;
  name: string;
  role: 'customer';
}

export interface AdminSessionPayload {
  id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'operator' | 'support';
}

export async function setCustomerSessionCookie(payload: Omit<CustomerSessionPayload, 'role'>) {
  const token = signToken({ ...payload, role: 'customer' }, 30 * 86400);
  const store = await cookies();
  store.set(CUSTOMER_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 86400,
  });
  return token;
}

export async function clearCustomerSessionCookie() {
  const store = await cookies();
  store.delete(CUSTOMER_COOKIE);
}

export async function getCustomerSession(): Promise<CustomerSessionPayload | null> {
  const store = await cookies();
  const token = store.get(CUSTOMER_COOKIE)?.value;
  const data = verifyToken<CustomerSessionPayload>(token);
  if (!data || data.role !== 'customer') return null;
  return data;
}

export async function setAdminSessionCookie(payload: AdminSessionPayload) {
  const token = signToken(payload, 7 * 86400);
  const store = await cookies();
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 86400,
  });
  return token;
}

export async function clearAdminSessionCookie() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  const data = verifyToken<AdminSessionPayload>(token);
  if (!data || !['super_admin', 'operator', 'support'].includes(data.role)) return null;
  return data;
}
