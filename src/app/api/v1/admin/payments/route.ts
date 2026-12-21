import { NextRequest, NextResponse } from 'next/server';
import { BookingModel, PaymentModel, PaymentRequestModel } from '@/models';
import { requireAdmin, randomDigits } from '../_guard';

const METHODS = [
  'cash',
  'bank_transfer',
  'cheque',
  'card_terminal',
  'bkash',
  'nagad',
  'rocket',
  'sslcommerz',
];

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const status = req.nextUrl.searchParams.get('status') || 'all';
  const reqFilter = status !== 'all' ? { status } : {};

  const [requests, payments] = await Promise.all([
    PaymentRequestModel.find(reqFilter).sort({ createdAt: -1 }).limit(150).lean(),
    PaymentModel.find().sort({ paidAt: -1, createdAt: -1 }).limit(150).lean(),
  ]);

  return NextResponse.json({ requests, payments });
}

export async function PATCH(req: NextRequest) {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { id, action, adminNote } = body;
    if (!id || !['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid payment action.' }, { status: 400 });
    }

    const reqDoc = await PaymentRequestModel.findById(id);
    if (!reqDoc) {
      return NextResponse.json({ error: 'Payment request not found.' }, { status: 404 });
    }
    if (reqDoc.status === 'approved') {
      return NextResponse.json({ error: 'Payment proof already approved.' }, { status: 400 });
    }

    reqDoc.status = action === 'approve' ? 'approved' : 'rejected';
    reqDoc.adminNote = String(adminNote || '');
    reqDoc.reviewedBy = admin.email;
    reqDoc.reviewedAt = new Date();
    await reqDoc.save();

    let payment = null;
    if (action === 'approve') {
      const booking = await BookingModel.findOne({ reference: reqDoc.bookingReference });
      const method = METHODS.includes(reqDoc.method) ? reqDoc.method : 'bank_transfer';
      payment = await PaymentModel.create({
        receiptNumber: `RCP-${randomDigits(6)}`,
        bookingReference: reqDoc.bookingReference,
        customerPhone: reqDoc.customerPhone || booking?.leadPhone || 'unknown',
        amount: Number(reqDoc.amount),
        method,
        transactionId: reqDoc.transactionId || '',
        paidAt: new Date(),
        recordedBy: admin.email,
        notes: reqDoc.adminNote || 'Approved customer payment proof',
      });

      if (booking) {
        booking.paidAmount = Number(booking.paidAmount || 0) + Number(reqDoc.amount);
        if (booking.paidAmount >= Number(booking.totalAmount || 0)) {
          booking.status = 'confirmed';
        } else if (booking.status === 'checking') {
          booking.status = 'unpaid';
        }
        await booking.save();
      }
    } else {
      const booking = await BookingModel.findOne({ reference: reqDoc.bookingReference });
      if (booking && booking.status === 'checking' && Number(booking.paidAmount || 0) === 0) {
        booking.status = 'unpaid';
        await booking.save();
      }
    }

    return NextResponse.json({ ok: true, request: reqDoc, payment });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to review payment proof.' },
      { status: 400 }
    );
  }
}

export async function POST(req: NextRequest) {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const bookingReference = String(body.bookingReference || '').trim().toUpperCase();
    const amount = Number(body.amount || 0);
    if (!bookingReference || amount <= 0) {
      return NextResponse.json(
        { error: 'Valid booking reference and positive amount are required.' },
        { status: 400 }
      );
    }

    const booking = await BookingModel.findOne({ reference: bookingReference });
    const customerPhone = String(body.customerPhone || booking?.leadPhone || '').trim();
    if (!customerPhone) {
      return NextResponse.json(
        { error: 'Customer phone is required when booking reference is not found.' },
        { status: 400 }
      );
    }

    const method = METHODS.includes(body.method) ? body.method : 'cash';
    const payment = await PaymentModel.create({
      receiptNumber: `RCP-${randomDigits(6)}`,
      bookingReference,
      customerPhone,
      amount,
      method,
      transactionId: String(body.transactionId || '').trim(),
      paidAt: new Date(),
      recordedBy: admin.email,
      notes: String(body.notes || '').trim(),
    });

    if (booking) {
      booking.paidAmount = Number(booking.paidAmount || 0) + amount;
      if (booking.paidAmount >= Number(booking.totalAmount || 0)) {
        booking.status = 'confirmed';
      }
      await booking.save();
    }

    return NextResponse.json({ ok: true, payment, booking });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to record manual payment.' },
      { status: 400 }
    );
  }
}
