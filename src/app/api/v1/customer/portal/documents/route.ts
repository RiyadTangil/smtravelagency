import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getCustomerSession } from '@/lib/auth-cookies';
import { encryptText } from '@/lib/crypto';
import { TravellerDocumentModel } from '@/models';

export async function POST(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectToDatabase();
  const body = await req.json();
  const { action, bookingReference, travellerIndex = 0, travellerName } = body;

  if (action === 'upload_doc') {
    const doc = await TravellerDocumentModel.findOneAndUpdate(
      { bookingReference, customerPhone: session.phone, travellerIndex, kind: body.kind },
      {
        $set: {
          travellerName: travellerName || session.name,
          fileUrl: body.fileUrl,
          status: 'uploaded',
          rejectionReason: '',
        },
      },
      { upsert: true, new: true }
    ).lean();
    return NextResponse.json({ ok: true, document: doc });
  }

  if (action === 'save_passport') {
    const num = String(body.passportNumber || '').trim().toUpperCase();
    const exp = String(body.passportExpiry || '').trim();
    if (num.length < 5 || !exp) {
      return NextResponse.json({ error: 'Valid passport number and expiry required.' }, { status: 400 });
    }
    const doc = await TravellerDocumentModel.findOneAndUpdate(
      { bookingReference, customerPhone: session.phone, travellerIndex, kind: 'passport_number' },
      {
        $set: {
          travellerName: travellerName || session.name,
          encryptedPassportNumber: encryptText(num),
          passportLast4: num.slice(-4),
          passportExpiry: exp,
          status: 'verified',
        },
      },
      { upsert: true, new: true }
    ).lean();
    return NextResponse.json({ ok: true, id: doc?._id, passportLast4: num.slice(-4) });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
