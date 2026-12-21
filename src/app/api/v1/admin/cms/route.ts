import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import {
  OfferModel,
  TeamMemberModel,
  PartnerModel,
  FaqModel,
  ReviewModel,
  BlogPostModel,
} from '@/models';
import { requireAdmin } from '../_guard';

type CmsEntity = 'offers' | 'team' | 'partners' | 'faqs' | 'reviews' | 'blog';

const MODELS: Record<CmsEntity, mongoose.Model<Record<string, any>>> = {
  offers: OfferModel,
  team: TeamMemberModel,
  partners: PartnerModel,
  faqs: FaqModel,
  reviews: ReviewModel,
  blog: BlogPostModel,
};

function normalizeCmsData(entity: CmsEntity, raw: Record<string, any>) {
  const { _id, __v, createdAt, updatedAt, ...clean } = raw || {};
  if (entity === 'reviews') {
    if (clean.reviewerName && !clean.name) clean.name = clean.reviewerName;
    if (clean.name && !clean.reviewerName) clean.reviewerName = clean.name;
    if (clean.quote && !clean.text) clean.text = clean.quote;
    if (clean.text && !clean.quote) clean.quote = clean.text;
  }
  if (entity === 'offers' && clean.imageUrl) {
    clean.image = { ...(clean.image || {}), url: clean.imageUrl };
  }
  if (entity === 'partners' && clean.logoUrl) {
    clean.logo = { ...(clean.logo || {}), url: clean.logoUrl };
  }
  if (entity === 'team' && clean.photoUrl) {
    clean.image = { ...(clean.image || {}), url: clean.photoUrl };
  }
  return clean;
}

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const entity = req.nextUrl.searchParams.get('entity') as CmsEntity | null;
  if (entity && MODELS[entity]) {
    const items = await MODELS[entity].find().sort({ sortOrder: 1, createdAt: -1 }).lean();
    return NextResponse.json({ items, [entity]: items });
  }

  const [offers, team, partners, faqs, reviews, blog] = await Promise.all([
    OfferModel.find().sort({ sortOrder: 1, createdAt: -1 }).lean(),
    TeamMemberModel.find().sort({ locale: 1, sortOrder: 1 }).lean(),
    PartnerModel.find().sort({ sortOrder: 1 }).lean(),
    FaqModel.find().sort({ locale: 1, sortOrder: 1 }).lean(),
    ReviewModel.find().sort({ createdAt: -1 }).lean(),
    BlogPostModel.find().sort({ publishedAt: -1, createdAt: -1 }).lean(),
  ]);

  return NextResponse.json({ offers, team, partners, faqs, reviews, blog });
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { entity, data } = await req.json();
    const Model = MODELS[entity as CmsEntity];
    if (!Model || !data) {
      return NextResponse.json({ error: 'Valid CMS entity and data required.' }, { status: 400 });
    }
    const item = await Model.create(normalizeCmsData(entity, data));
    return NextResponse.json({ ok: true, item });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to create CMS item.' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { entity, id, data } = await req.json();
    const Model = MODELS[entity as CmsEntity];
    if (!Model || !id || !data) {
      return NextResponse.json({ error: 'Valid CMS entity, id, and data required.' }, { status: 400 });
    }
    const item = await Model.findByIdAndUpdate(
      id,
      { $set: normalizeCmsData(entity, data) },
      { new: true }
    ).lean();
    if (!item) return NextResponse.json({ error: 'Item not found.' }, { status: 404 });
    return NextResponse.json({ ok: true, item });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to update CMS item.' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const sp = req.nextUrl.searchParams;
    let entity = sp.get('entity') as CmsEntity | null;
    let id = sp.get('id');
    if (!entity || !id) {
      const body = await req.json().catch(() => ({}));
      entity = entity || body.entity;
      id = id || body.id;
    }
    const Model = entity ? MODELS[entity] : null;
    if (!Model || !id) {
      return NextResponse.json({ error: 'Valid CMS entity and id required.' }, { status: 400 });
    }
    await Model.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to delete CMS item.' }, { status: 400 });
  }
}
