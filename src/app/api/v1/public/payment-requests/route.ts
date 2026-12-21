import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { BookingModel, PaymentRequestModel } from '@/models';
import { getCustomerSession } from '@/lib/auth-cookies';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      bookingReference,
      statusToken,
      amount,
      paidOn,
      method,
      transactionId,
      screenshotUrl,
    } = body;

    if (!bookingReference || !amount || !paidOn || !screenshotUrl) {
      return NextResponse.json(
        { error: 'Amount, date and payment screenshot are required.' },
        { status: 400 }
      );
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json({ ok: true });
    }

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
    const numAmount = Number(amount);
    if (numAmount <= 0 || numAmount > due + 500) {
      return NextResponse.json(
        { error: `Invalid amount. Maximum due is BDT ${due}.` },
        { status: 400 }
      );
    }

    if (method === 'bkash' && !String(transactionId || '').trim()) {
      return NextResponse.json(
        { error: 'bKash Transaction ID is required.' },
        { status: 400 }
      );
    }

    const doc = await PaymentRequestModel.create({
      bookingReference,
      customerPhone: booking.leadPhone,
      amount: numAmount,
      paidOn,
      method: method || 'bank_transfer',
      transactionId: String(transactionId || '').trim(),
      screenshotUrl,
      status: 'pending',
    });

    if (booking.status === 'unpaid') {
      booking.status = 'checking';
      await booking.save();
    }

    return NextResponse.json({ ok: true, request: doc });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Could not submit payment request' },
      { status: 500 }
    );
  }
}
