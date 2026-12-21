import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getCustomerSession } from '@/lib/auth-cookies';
import { BookingModel, NpsResponseModel } from '@/models';

export async function POST(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectToDatabase();
  const { bookingReference, tripTitle, score, comment } = await req.json();
  await NpsResponseModel.create({
    bookingReference,
    customerPhone: session.phone,
    tripTitle: tripTitle || '',
    score: Math.max(0, Math.min(10, Number(score) || 10)),
    comment: String(comment || '').trim(),
  });
  await BookingModel.updateOne(
    { reference: bookingReference, leadPhone: session.phone },
    { $set: { npsSubmitted: true } }
  );
  return NextResponse.json({ ok: true });
}
