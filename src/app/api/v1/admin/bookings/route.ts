import { NextRequest, NextResponse } from 'next/server';
import { BookingModel } from '@/models';
import { requireAdmin } from '../_guard';

const ALLOWED_STATUS = ['unpaid', 'checking', 'confirmed', 'completed', 'cancelled'];

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const sp = req.nextUrl.searchParams;
  const status = sp.get('status') || 'all';
  const q = (sp.get('q') || '').trim();

  const filter: Record<string, any> = {};
  if (status && status !== 'all') {
    filter.status = status;
  }
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { reference: rx },
      { leadName: rx },
      { leadPhone: rx },
      { packageTitle: rx },
    ];
  }

  const bookings = await BookingModel.find(filter)
    .sort({ createdAt: -1 })
    .limit(150)
    .lean();

  return NextResponse.json({ bookings });
}

export async function PATCH(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const query = body.id ? { _id: body.id } : { reference: body.reference };
    const booking = await BookingModel.findOne(query);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found.' }, { status: 404 });
    }

    if (body.status && ALLOWED_STATUS.includes(body.status)) {
      booking.status = body.status;
    }

    if (body.readiness && typeof body.readiness === 'object') {
      booking.readiness = {
        visaArranged:
          body.readiness.visaArranged ?? booking.readiness?.visaArranged ?? false,
        insuranceArranged:
          body.readiness.insuranceArranged ?? booking.readiness?.insuranceArranged ?? false,
        eticketsIssued:
          body.readiness.eticketsIssued ?? booking.readiness?.eticketsIssued ?? false,
      };
    }

    if (body.adminNotes !== undefined) {
      booking.adminNotes = String(body.adminNotes);
    }

    if (Array.isArray(body.eticketFiles)) {
      booking.eticketFiles = body.eticketFiles;
    } else if (body.appendEticketFile?.url) {
      const existing = Array.isArray(booking.eticketFiles) ? booking.eticketFiles : [];
      booking.eticketFiles = [
        ...existing,
        {
          name: body.appendEticketFile.name || 'E-Ticket PDF',
          url: body.appendEticketFile.url,
          uploadedAt: new Date().toISOString(),
        },
      ];
      booking.readiness = {
        ...(booking.readiness || {}),
        eticketsIssued: true,
      };
    }

    await booking.save();
    return NextResponse.json({ ok: true, booking });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to update booking.' },
      { status: 400 }
    );
  }
}
