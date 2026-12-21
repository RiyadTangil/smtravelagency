import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { InquiryModel } from '@/models';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      phone,
      email,
      packageSlug,
      destination,
      travellers,
      travelers,
      preferredDate,
      preferredMonth,
      message,
      notes,
      locale,
    } = body;

    if (!name || !phone) {
      return NextResponse.json(
        { error: { message: 'Name and phone are required.' } },
        { status: 400 }
      );
    }

    const conn = await connectToDatabase();
    const reference = 'INQ-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    if (conn) {
      await InquiryModel.create({
        name: String(name).trim(),
        phone: String(phone).trim(),
        email: email ? String(email).trim() : '',
        packageSlug: packageSlug || '',
        destination: destination || '',
        travellers: Number(travellers || travelers) || 2,
        preferredDate: preferredDate || preferredMonth || '',
        message: message || notes || '',
        locale: locale === 'en' ? 'en' : 'bn',
      });
    }

    return NextResponse.json({ ok: true, data: { reference } });
  } catch (err: any) {
    return NextResponse.json(
      { error: { message: err.message || 'Internal error' } },
      { status: 500 }
    );
  }
}

export async function GET() {
  const conn = await connectToDatabase();
  if (!conn) return NextResponse.json({ inquiries: [] });
  const inquiries = await InquiryModel.find().sort({ createdAt: -1 }).limit(50).lean();
  return NextResponse.json({ inquiries });
}
