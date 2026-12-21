import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { CouponModel } from '@/models';
import { ensureSeeded } from '@/lib/site-data';

const DEFAULT_COUPONS: Record<string, { discountType: 'percent' | 'fixed'; value: number; maxDiscount: number; minBookingAmount: number }> = {
  TRAVEL10: { discountType: 'percent', value: 10, maxDiscount: 5000, minBookingAmount: 20000 },
  BHABAGHURE5: { discountType: 'percent', value: 5, maxDiscount: 3000, minBookingAmount: 10000 },
  MUSTANG2000: { discountType: 'fixed', value: 2000, maxDiscount: 2000, minBookingAmount: 50000 },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawCode = String(body.code || '').trim().toUpperCase();
    const subtotal = Number(body.subtotal || body.amount || 50000);

    if (!rawCode) {
      return NextResponse.json({ valid: false, message: 'Enter a coupon code.' }, { status: 400 });
    }

    const conn = await connectToDatabase();
    let coupon: any = null;

    if (conn) {
      await ensureSeeded();
      coupon = await CouponModel.findOne({ code: rawCode, active: true }).lean();
    }

    if (!coupon && DEFAULT_COUPONS[rawCode]) {
      coupon = { code: rawCode, ...DEFAULT_COUPONS[rawCode] };
    }

    if (!coupon) {
      return NextResponse.json(
        {
          valid: false,
          message:
            body.locale === 'en'
              ? 'Invalid or expired coupon code. Try TRAVEL10 or BHABAGHURE5.'
              : 'কুপন কোডটি সঠিক নয় বা মেয়াদ শেষ হয়েছে। (TRAVEL10 ব্যবহার করে দেখুন)',
        },
        { status: 404 }
      );
    }

    let discountAmount = 0;
    if (coupon.discountType === 'percent') {
      discountAmount = Math.round((subtotal * coupon.value) / 100);
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else {
      discountAmount = coupon.value;
    }

    return NextResponse.json({
      valid: true,
      code: rawCode,
      discountType: coupon.discountType,
      value: coupon.value,
      discountAmount,
    });
  } catch (err: any) {
    return NextResponse.json({ valid: false, message: err.message || 'Error checking coupon' }, { status: 500 });
  }
}
