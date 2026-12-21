import { NextRequest, NextResponse } from 'next/server';
import { SiteSettingsModel } from '@/models';
import { requireAdmin } from '../_guard';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  let settings = await SiteSettingsModel.findOne({ key: 'global' }).lean();
  if (!settings) {
    const created = await SiteSettingsModel.create({ key: 'global' });
    settings = created.toObject();
  }

  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const {
      _id,
      __v,
      key,
      createdAt,
      updatedAt,
      ...allowedUpdates
    } = body || {};

    const settings = await SiteSettingsModel.findOneAndUpdate(
      { key: 'global' },
      { $set: { ...allowedUpdates, key: 'global' } },
      { new: true, upsert: true }
    ).lean();

    return NextResponse.json({ ok: true, settings });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to save agency settings.' },
      { status: 400 }
    );
  }
}
