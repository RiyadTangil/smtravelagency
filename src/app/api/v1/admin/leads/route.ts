import { NextRequest, NextResponse } from 'next/server';
import {
  InquiryModel,
  AirQuoteModel,
  HotelQuoteModel,
  NewsletterSubscriberModel,
} from '@/models';
import { requireAdmin } from '../_guard';

const STATUSES = ['new', 'contacted', 'quoted', 'closed'];

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const [inquiries, airQuotes, hotelQuotes, subscribers] = await Promise.all([
    InquiryModel.find().sort({ createdAt: -1 }).limit(150).lean(),
    AirQuoteModel.find().sort({ createdAt: -1 }).limit(150).lean(),
    HotelQuoteModel.find().sort({ createdAt: -1 }).limit(150).lean(),
    NewsletterSubscriberModel.find().sort({ createdAt: -1 }).limit(200).lean(),
  ]);

  return NextResponse.json({ inquiries, airQuotes, hotelQuotes, subscribers });
}

export async function PATCH(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { kind, id, status, active } = body;
    if (!id || !kind) {
      return NextResponse.json({ error: 'Lead kind and id are required.' }, { status: 400 });
    }

    if (kind === 'subscribers') {
      const item = await NewsletterSubscriberModel.findByIdAndUpdate(
        id,
        { $set: { active: Boolean(active) } },
        { new: true }
      ).lean();
      if (!item) return NextResponse.json({ error: 'Subscriber not found.' }, { status: 404 });
      return NextResponse.json({ ok: true, item });
    }

    if (!STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Invalid status value.' }, { status: 400 });
    }

    const modelMap: Record<string, any> = {
      inquiries: InquiryModel,
      airQuotes: AirQuoteModel,
      hotelQuotes: HotelQuoteModel,
    };
    const Model = modelMap[kind];
    if (!Model) {
      return NextResponse.json({ error: 'Unknown lead category.' }, { status: 400 });
    }

    const item = await Model.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true }
    ).lean();
    if (!item) return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });

    return NextResponse.json({ ok: true, item });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to update lead.' },
      { status: 400 }
    );
  }
}
