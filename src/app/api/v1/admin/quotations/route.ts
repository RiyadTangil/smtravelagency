import { NextRequest, NextResponse } from 'next/server';
import { QuotationModel } from '@/models';
import { requireAdmin, randomDigits } from '../_guard';

const STATUSES = ['sent', 'expired', 'accepted', 'declined', 'converted'];

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const quotations = await QuotationModel.find()
    .sort({ createdAt: -1 })
    .limit(150)
    .lean();

  return NextResponse.json({ quotations });
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const customerPhone = String(body.customerPhone || '').trim();
    const customerName = String(body.customerName || '').trim();
    const title = String(body.title || '').trim();
    const totalAmount = Number(body.totalAmount || 0);

    if (!customerPhone || !customerName || !title || totalAmount <= 0) {
      return NextResponse.json(
        { error: 'Customer name, phone, title, and valid total amount are required.' },
        { status: 400 }
      );
    }

    const defaultValid = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

    const quotation = await QuotationModel.create({
      quoteNumber: `QT-${randomDigits(5)}`,
      customerPhone,
      customerName,
      customerEmail: String(body.customerEmail || '').trim(),
      packageSlug: String(body.packageSlug || '').trim(),
      title,
      travelDate: String(body.travelDate || '').trim(),
      travellersCount: Math.max(1, Number(body.travellersCount || 2)),
      roomType: String(body.roomType || 'twin'),
      totalAmount,
      validUntil: String(body.validUntil || defaultValid).trim(),
      noteFromUs: String(body.noteFromUs || '').trim(),
      items: Array.isArray(body.items) ? body.items : [],
      status: 'sent',
    });

    return NextResponse.json({ ok: true, quotation });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to create quotation.' },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { id, status, totalAmount, validUntil, noteFromUs } = body;
    if (!id) {
      return NextResponse.json({ error: 'Quotation id is required.' }, { status: 400 });
    }

    const update: Record<string, any> = {};
    if (status && STATUSES.includes(status)) update.status = status;
    if (totalAmount !== undefined) update.totalAmount = Number(totalAmount);
    if (validUntil !== undefined) update.validUntil = String(validUntil);
    if (noteFromUs !== undefined) update.noteFromUs = String(noteFromUs);

    const quotation = await QuotationModel.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true }
    ).lean();

    if (!quotation) {
      return NextResponse.json({ error: 'Quotation not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, quotation });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to update quotation.' },
      { status: 400 }
    );
  }
}
