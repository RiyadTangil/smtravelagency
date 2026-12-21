import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectToDatabase } from '@/lib/mongodb';
import { NewsletterSubscriberModel } from '@/models';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');
  if (!token) {
    return NextResponse.json({ valid: false }, { status: 400 });
  }
  const conn = await connectToDatabase();
  if (!conn) return NextResponse.json({ valid: true, email: 'subscriber@example.com' });
  const sub = await NewsletterSubscriberModel.findOne({ unsubscribeToken: token }).lean();
  if (!sub) return NextResponse.json({ valid: false }, { status: 404 });
  return NextResponse.json({ valid: true, email: sub.email, active: sub.active });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, locale } = body;

    if (!email || !String(email).includes('@')) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const token = crypto.randomBytes(16).toString('hex');

    const conn = await connectToDatabase();
    if (conn) {
      await NewsletterSubscriberModel.findOneAndUpdate(
        { email: cleanEmail },
        {
          $set: {
            email: cleanEmail,
            locale: locale === 'en' ? 'en' : 'bn',
            active: true,
          },
          $setOnInsert: { unsubscribeToken: token },
        },
        { upsert: true, new: true }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to subscribe' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');
  if (!token) {
    return NextResponse.json({ error: 'Token required' }, { status: 400 });
  }
  const conn = await connectToDatabase();
  if (conn) {
    const updated = await NewsletterSubscriberModel.findOneAndUpdate(
      { unsubscribeToken: token },
      { active: false },
      { new: true }
    );
    if (!updated) {
      return NextResponse.json({ error: 'Invalid link' }, { status: 404 });
    }
  }
  return NextResponse.json({ ok: true });
}
