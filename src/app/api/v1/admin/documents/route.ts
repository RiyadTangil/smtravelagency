import { NextRequest, NextResponse } from 'next/server';
import { TravellerDocumentModel } from '@/models';
import { decryptText } from '@/lib/crypto';
import { requireAdmin } from '../_guard';

const ALLOWED_STATUS = [
  'missing',
  'uploaded',
  'verified',
  'rejected',
  'pending',
  'issued',
  'not_required',
];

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
    filter.$or = [{ bookingReference: rx }, { customerPhone: rx }, { travellerName: rx }];
  }

  const rawDocs = await TravellerDocumentModel.find(filter)
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  const documents = rawDocs.map((doc: any) => ({
    ...doc,
    decryptedPassport:
      doc.kind === 'passport_number' && doc.encryptedPassportNumber
        ? decryptText(doc.encryptedPassportNumber)
        : undefined,
  }));

  return NextResponse.json({ documents });
}

export async function PATCH(req: NextRequest) {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { id, status, rejectionReason, fileUrl } = body;
    if (!id || !ALLOWED_STATUS.includes(status)) {
      return NextResponse.json({ error: 'Valid document id and status required.' }, { status: 400 });
    }

    const update: Record<string, any> = {
      status,
      reviewedBy: admin.email,
      rejectionReason: status === 'rejected' ? String(rejectionReason || '') : '',
    };
    if (fileUrl !== undefined) {
      update.fileUrl = String(fileUrl);
    }

    const doc = await TravellerDocumentModel.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    if (!doc) {
      return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      document: {
        ...doc,
        decryptedPassport:
          doc.kind === 'passport_number' && doc.encryptedPassportNumber
            ? decryptText(doc.encryptedPassportNumber)
            : undefined,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to update traveller document.' },
      { status: 400 }
    );
  }
}
