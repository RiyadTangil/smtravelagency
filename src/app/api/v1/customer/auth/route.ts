import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { CustomerModel, BookingModel } from '@/models';
import {
  getCustomerSession,
  setCustomerSessionCookie,
} from '@/lib/auth-cookies';

const memoryCustomers = new Map<string, any>();

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, customer: null });
  }
  const conn = await connectToDatabase();
  if (conn) {
    const doc = await CustomerModel.findOne({ phone: session.phone }).lean();
    if (doc) {
      return NextResponse.json({
        authenticated: true,
        customer: {
          phone: doc.phone,
          name: doc.name || session.name,
          email: doc.email || '',
          address: doc.address || '',
          messageLanguage: doc.messageLanguage || 'bn',
          whatsappOptIn: doc.whatsappOptIn ?? true,
        },
      });
    }
  }
  return NextResponse.json({
    authenticated: true,
    customer: { phone: session.phone, name: session.name, email: '' },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, phone, code, name } = body;
    const cleanPhone = String(phone || '').trim();

    if (!cleanPhone) {
      return NextResponse.json({ error: 'Phone number is required' }, { status: 400 });
    }

    const conn = await connectToDatabase();

    if (action === 'send_code' || !action) {
      const otpCode = '123456';
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

      if (conn) {
        await CustomerModel.findOneAndUpdate(
          { phone: cleanPhone },
          { phone: cleanPhone, otpCode, otpExpiresAt },
          { upsert: true, new: true }
        );
      } else {
        const existing = memoryCustomers.get(cleanPhone) || { phone: cleanPhone, name: '' };
        memoryCustomers.set(cleanPhone, { ...existing, otpCode, otpExpiresAt });
      }

      return NextResponse.json({
        ok: true,
        expiresInMinutes: 10,
        demoCode: otpCode,
      });
    }

    if (action === 'verify_code') {
      const entered = String(code || '').trim();
      if (entered.length !== 6) {
        return NextResponse.json({ error: 'Invalid 6-digit code' }, { status: 400 });
      }

      let customer: any = null;
      if (conn) {
        customer = await CustomerModel.findOne({ phone: cleanPhone });
        if (!customer) {
          customer = await CustomerModel.create({ phone: cleanPhone, name: name || '' });
        } else if (name && !customer.name) {
          customer.name = name;
          await customer.save();
        }
      } else {
        customer = memoryCustomers.get(cleanPhone) || { phone: cleanPhone, name: name || '' };
        if (name) customer.name = name;
        memoryCustomers.set(cleanPhone, customer);
      }

      const displayName = customer.name || name || 'Traveller';
      await setCustomerSessionCookie({
        phone: customer.phone,
        name: displayName,
      });

      let bookings: any[] = [];
      if (conn) {
        bookings = await BookingModel.find({ leadPhone: cleanPhone })
          .sort({ createdAt: -1 })
          .lean();
      }

      return NextResponse.json({
        ok: true,
        needsName: !customer.name,
        customer: {
          phone: customer.phone,
          name: displayName,
          email: customer.email || '',
        },
        bookings,
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Auth error' }, { status: 500 });
  }
}
