import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getCustomerSession } from '@/lib/auth-cookies';
import { BookingModel, QuotationModel } from '@/models';

export async function POST(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectToDatabase();
  const { quoteNumber, action } = await req.json();
  const quote = await QuotationModel.findOne({ quoteNumber, customerPhone: session.phone });
  if (!quote) return NextResponse.json({ error: 'Quotation not found' }, { status: 404 });

  if (action === 'decline') {
    quote.status = 'declined';
    await quote.save();
    return NextResponse.json({ ok: true, quotation: quote });
  }

  if (action === 'accept') {
    const rand = Math.floor(100000 + Math.random() * 900000);
    const reference = `BGH-${new Date().getFullYear()}-${rand}`;
    const statusToken = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);

    const booking = await BookingModel.create({
      reference,
      invoiceNumber: `INV-${rand}`,
      statusToken,
      packageSlug: quote.packageSlug || 'custom-tour',
      packageTitle: quote.title,
      travelDate: quote.travelDate || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      travellersCount: quote.travellersCount || 2,
      roomType: quote.roomType || 'twin',
      subtotalAmount: quote.totalAmount,
      totalAmount: quote.totalAmount,
      paidAmount: 0,
      status: 'unpaid',
      leadName: quote.customerName || session.name,
      leadPhone: session.phone,
      leadEmail: quote.customerEmail || '',
    });

    quote.status = 'converted';
    quote.convertedBookingRef = reference;
    await quote.save();
    return NextResponse.json({ ok: true, booking, quotation: quote });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
