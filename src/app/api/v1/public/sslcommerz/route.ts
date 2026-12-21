import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { BookingModel, PaymentModel } from '@/models';
import { getCustomerSession } from '@/lib/auth-cookies';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingReference, statusToken, amount } = body;

    const conn = await connectToDatabase();
    if (!conn) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

    const booking = await BookingModel.findOne({ reference: bookingReference });
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    const customer = await getCustomerSession();
    const tokenOk = statusToken && booking.statusToken === statusToken;
    const ownerOk = customer && customer.phone === booking.leadPhone;
    if (!tokenOk && !ownerOk) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const due = Math.max(0, (booking.totalAmount || 0) - (booking.paidAmount || 0));
    const payAmount = Math.min(due, Math.max(1, Number(amount) || due));
    if (payAmount <= 0) {
      return NextResponse.json({ error: 'No balance due' }, { status: 400 });
    }

    const trxId = 'SSLCZ-' + Math.random().toString(36).slice(2, 10).toUpperCase();
    const receiptNumber = 'RCP-' + Math.floor(100000 + Math.random() * 900000);

    await PaymentModel.create({
      receiptNumber,
      bookingReference: booking.reference,
      customerPhone: booking.leadPhone,
      amount: payAmount,
      onlineCharge: 0,
      method: 'sslcommerz',
      transactionId: trxId,
      recordedBy: 'sslcommerz_gateway',
      notes: 'Online payment via SSLCommerz',
    });

    booking.paidAmount = (booking.paidAmount || 0) + payAmount;
    if (booking.paidAmount >= booking.totalAmount) {
      booking.status = 'confirmed';
    }
    await booking.save();

    return NextResponse.json({
      ok: true,
      receiptNumber,
      transactionId: trxId,
      paidAmount: booking.paidAmount,
      status: booking.status,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Online payment failed' },
      { status: 500 }
    );
  }
}
