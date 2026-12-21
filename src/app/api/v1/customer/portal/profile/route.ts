import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getCustomerSession, setCustomerSessionCookie } from '@/lib/auth-cookies';
import { CustomerModel } from '@/models';

export async function PATCH(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectToDatabase();
  const body = await req.json();
  const customer = await CustomerModel.findOneAndUpdate(
    { phone: session.phone },
    {
      $set: {
        name: String(body.name || session.name).trim(),
        address: String(body.address || '').trim(),
        messageLanguage: body.messageLanguage === 'en' ? 'en' : 'bn',
        whatsappOptIn: Boolean(body.whatsappOptIn),
      },
    },
    { upsert: true, new: true }
  ).lean();

  if (customer?.name) {
    await setCustomerSessionCookie({ phone: session.phone, name: customer.name });
  }
  return NextResponse.json({ ok: true, profile: customer });
}

export async function POST(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectToDatabase();
  const body = await req.json();

  if (body.action === 'send_change_code') {
    const code = '123456';
    await CustomerModel.findOneAndUpdate(
      { phone: session.phone },
      {
        $set: {
          pendingContact: {
            kind: body.kind,
            value: String(body.value || '').trim(),
            code,
            expiresAt: new Date(Date.now() + 10 * 60 * 1000),
          },
        },
      },
      { upsert: true }
    );
    return NextResponse.json({ ok: true, demoCode: code });
  }

  if (body.action === 'confirm_change') {
    const customer = await CustomerModel.findOne({ phone: session.phone });
    if (!customer?.pendingContact?.value || String(body.code || '').trim().length !== 6) {
      return NextResponse.json({ error: 'Invalid 6-digit code' }, { status: 400 });
    }
    const { kind, value } = customer.pendingContact;
    if (kind === 'email') customer.email = value;
    if (kind === 'phone') {
      customer.phone = value;
      await setCustomerSessionCookie({ phone: value, name: customer.name || session.name });
    }
    customer.pendingContact = { kind: null, value: null, code: null, expiresAt: null };
    await customer.save();
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
