import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { AirQuoteModel } from '@/models';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fromCity, toCity, departOn, returnOn, passengers, cabinClass, name, phone, email, locale } = body;

    if (!fromCity || !toCity || !departOn || !name || !phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const conn = await connectToDatabase();
    let savedId = 'air-' + Date.now();

    if (conn) {
      const doc = await AirQuoteModel.create({
        fromCity: String(fromCity).trim(),
        toCity: String(toCity).trim(),
        departOn,
        returnOn: returnOn || null,
        passengers: Number(passengers) || 1,
        cabinClass: cabinClass || 'economy',
        name: String(name).trim(),
        phone: String(phone).trim(),
        email: email ? String(email).trim() : null,
        locale: locale === 'en' ? 'en' : 'bn',
      });
      savedId = String(doc._id);
    }

    return NextResponse.json({ ok: true, id: savedId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to save air quote' }, { status: 500 });
  }
}
