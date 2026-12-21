import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { HotelQuoteModel } from '@/models';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { location, checkIn, checkOut, hotelCategory, guests, note, name, phone, email, locale } = body;

    if (!location || !checkIn || !checkOut || !name || !phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const conn = await connectToDatabase();
    let savedId = 'hotel-' + Date.now();

    if (conn) {
      const doc = await HotelQuoteModel.create({
        location: String(location).trim(),
        checkIn,
        checkOut,
        hotelCategory: String(hotelCategory || '3'),
        guests: Number(guests) || 2,
        note: note ? String(note).trim() : null,
        name: String(name).trim(),
        phone: String(phone).trim(),
        email: email ? String(email).trim() : null,
        locale: locale === 'en' ? 'en' : 'bn',
      });
      savedId = String(doc._id);
    }

    return NextResponse.json({ ok: true, id: savedId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to save hotel quote' }, { status: 500 });
  }
}
