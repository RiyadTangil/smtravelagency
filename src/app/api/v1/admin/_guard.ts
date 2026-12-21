import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getAdminSession, type AdminSessionPayload } from '@/lib/auth-cookies';

export async function requireAdmin(): Promise<
  | { admin: AdminSessionPayload; errorResponse: null }
  | { admin: null; errorResponse: NextResponse }
> {
  const admin = await getAdminSession();
  if (!admin) {
    return {
      admin: null,
      errorResponse: NextResponse.json({ error: 'Admin sign-in required.' }, { status: 401 }),
    };
  }
  const conn = await connectToDatabase();
  if (!conn) {
    return {
      admin: null,
      errorResponse: NextResponse.json({ error: 'Database unavailable.' }, { status: 503 }),
    };
  }
  return { admin, errorResponse: null };
}

export function randomDigits(len = 6): string {
  const min = Math.pow(10, len - 1);
  const max = Math.pow(10, len) - 1;
  return String(Math.floor(min + Math.random() * (max - min)));
}
