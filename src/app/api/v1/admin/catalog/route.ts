import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import {
  PackageModel,
  DepartureModel,
  VisaModel,
  CouponModel,
} from '@/models';
import { requireAdmin } from '../_guard';

type CatalogEntity = 'packages' | 'departures' | 'visas' | 'coupons';

const MODELS: Record<CatalogEntity, mongoose.Model<Record<string, any>>> = {
  packages: PackageModel,
  departures: DepartureModel,
  visas: VisaModel,
  coupons: CouponModel,
};

function sanitizeData(entity: CatalogEntity, raw: Record<string, any>) {
  const { _id, __v, createdAt, updatedAt, ...clean } = raw || {};
  if (entity === 'coupons' && clean.code) {
    clean.code = String(clean.code).trim().toUpperCase();
  }
  return clean;
}

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const sp = req.nextUrl.searchParams;
  const entity = sp.get('entity') as CatalogEntity | null;
  const locale = sp.get('locale');

  if (entity && MODELS[entity]) {
    const filter: Record<string, any> = {};
    if (locale && locale !== 'all' && entity !== 'coupons') filter.locale = locale;
    const items = await MODELS[entity].find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ items, [entity]: items });
  }

  const [packages, departures, visas, coupons] = await Promise.all([
    PackageModel.find().sort({ locale: 1, title: 1 }).lean(),
    DepartureModel.find().sort({ startDate: 1 }).lean(),
    VisaModel.find().sort({ locale: 1, country: 1 }).lean(),
    CouponModel.find().sort({ createdAt: -1 }).lean(),
  ]);

  return NextResponse.json({ packages, departures, visas, coupons });
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { entity, data } = await req.json();
    const Model = MODELS[entity as CatalogEntity];
    if (!Model || !data) {
      return NextResponse.json({ error: 'Valid catalog entity and data required.' }, { status: 400 });
    }
    const item = await Model.create(sanitizeData(entity, data));
    return NextResponse.json({ ok: true, item });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to create item.' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { entity, id, data } = await req.json();
    const Model = MODELS[entity as CatalogEntity];
    if (!Model || !id || !data) {
      return NextResponse.json({ error: 'Valid entity, id, and data required.' }, { status: 400 });
    }
    const item = await Model.findByIdAndUpdate(
      id,
      { $set: sanitizeData(entity, data) },
      { new: true }
    ).lean();
    if (!item) return NextResponse.json({ error: 'Item not found.' }, { status: 404 });
    return NextResponse.json({ ok: true, item });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to update item.' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const sp = req.nextUrl.searchParams;
    let entity = sp.get('entity') as CatalogEntity | null;
    let id = sp.get('id');
    if (!entity || !id) {
      const body = await req.json().catch(() => ({}));
      entity = entity || body.entity;
      id = id || body.id;
    }
    const Model = entity ? MODELS[entity] : null;
    if (!Model || !id) {
      return NextResponse.json({ error: 'Valid entity and id required.' }, { status: 400 });
    }
    await Model.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to delete item.' }, { status: 400 });
  }
}
