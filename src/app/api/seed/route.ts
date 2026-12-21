import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeeded } from '@/lib/site-data';
import {
  PackageModel,
  VisaModel,
  TeamMemberModel,
  ReviewModel,
  CouponModel,
  BookingModel,
  InquiryModel,
} from '@/models';

async function runSeed() {
  const conn = await connectToDatabase();
  if (!conn) {
    return NextResponse.json(
      { ok: false, message: 'MongoDB is not reachable on MONGODB_URI; using built-in snapshot fallback.' },
      { status: 200 }
    );
  }

  await ensureSeeded();

  const [packages, visas, team, reviews, coupons, bookings, inquiries] = await Promise.all([
    PackageModel.countDocuments(),
    VisaModel.countDocuments(),
    TeamMemberModel.countDocuments(),
    ReviewModel.countDocuments(),
    CouponModel.countDocuments(),
    BookingModel.countDocuments(),
    InquiryModel.countDocuments(),
  ]);

  return NextResponse.json({
    ok: true,
    database: 'connected & seeded',
    counts: { packages, visas, team, reviews, coupons, bookings, inquiries },
  });
}

export async function POST() {
  return runSeed();
}

export async function GET() {
  return runSeed();
}
