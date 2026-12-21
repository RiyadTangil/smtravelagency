import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeeded } from '@/lib/site-data';
import {
  getAdminSession,
  setAdminSessionCookie,
  clearAdminSessionCookie,
  type AdminSessionPayload,
} from '@/lib/auth-cookies';
import { verifyPassword, hashPassword } from '@/lib/crypto';
import { AdminUserModel } from '@/models';

export async function GET() {
  await connectToDatabase();
  await ensureSeeded();
  const admin = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(admin),
    admin: admin || null,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || 'login');

    if (action === 'logout') {
      await clearAdminSessionCookie();
      return NextResponse.json({ ok: true, authenticated: false });
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: 'Database connection unavailable.' },
        { status: 503 }
      );
    }
    await ensureSeeded();

    if (action === 'change_password') {
      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      const user = await AdminUserModel.findById(session.id);
      if (!user || !verifyPassword(String(body.currentPassword || ''), user.passwordHash)) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
      }
      const nextPass = String(body.newPassword || '').trim();
      if (nextPass.length < 6) {
        return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
      }
      user.passwordHash = hashPassword(nextPass);
      await user.save();
      return NextResponse.json({ ok: true });
    }

    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const user = await AdminUserModel.findOne({ email, active: { $ne: false } });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: 'Invalid admin email or password.' },
        { status: 401 }
      );
    }

    const payload: AdminSessionPayload = {
      id: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role || 'super_admin',
    };
    await setAdminSessionCookie(payload);

    return NextResponse.json({
      ok: true,
      authenticated: true,
      admin: payload,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Authentication error.' },
      { status: 500 }
    );
  }
}
