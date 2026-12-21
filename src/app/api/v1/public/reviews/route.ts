import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ReviewModel } from '@/models';

export async function POST(req: NextRequest) {
  try {
    let reviewerName = '';
    let tripLabel = '';
    let packageSlug = '';
    let rating = 5;
    let quote = '';

    const contentType = req.headers.get('content-type') || '';
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      reviewerName = String(formData.get('reviewer_name') || formData.get('name') || '').trim();
      tripLabel = String(formData.get('trip_label') || formData.get('trip') || '').trim();
      packageSlug = String(formData.get('package_slug') || formData.get('packageSlug') || '').trim();
      rating = Number(formData.get('rating') || 5);
      quote = String(formData.get('quote') || formData.get('text') || '').trim();
    } else {
      const body = await req.json();
      reviewerName = String(body.reviewerName || body.reviewer_name || body.name || '').trim();
      tripLabel = String(body.tripLabel || body.trip_label || body.trip || '').trim();
      packageSlug = String(body.packageSlug || body.package_slug || '').trim();
      rating = Number(body.rating || 5);
      quote = String(body.quote || body.text || '').trim();
    }

    if (!reviewerName || !quote || quote.length < 10) {
      return NextResponse.json({ error: 'Name and review text (min 10 chars) are required' }, { status: 400 });
    }

    const conn = await connectToDatabase();
    const reviewObj: any = {
      id: 'rev-' + Date.now(),
      reviewerName,
      name: reviewerName,
      tripLabel,
      trip: tripLabel,
      packageSlug,
      rating: Math.min(5, Math.max(1, rating)),
      quote,
      text: quote,
      verified: false,
      photos: [],
      featured: true,
      approved: true,
    };

    if (conn) {
      const doc = await ReviewModel.create(reviewObj);
      reviewObj.id = String(doc._id);
    }

    return NextResponse.json({ ok: true, data: reviewObj, review: reviewObj }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to submit review' }, { status: 500 });
  }
}

export async function GET() {
  const conn = await connectToDatabase();
  if (!conn) return NextResponse.json({ reviews: [] });
  const reviews = await ReviewModel.find({ approved: true }).sort({ createdAt: 1 }).lean();
  return NextResponse.json({ reviews });
}
