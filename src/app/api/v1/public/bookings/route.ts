import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { BookingModel, DepartureModel, PaymentRequestModel } from '@/models';
import { getAdminSession, getCustomerSession } from '@/lib/auth-cookies';

const memoryBookings = new Map<string, any>();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      packageSlug,
      packageTitle,
      travelDate,
      travellersCount,
      roomType,
      hotelCategory,
      addonCodes,
      couponCode,
      discountAmount,
      subtotalAmount,
      serviceChargeAmount,
      totalAmount,
      paymentMethod,
      travellers,
      leadName,
      leadPhone,
      leadEmail,
      locale,
    } = body;

    if (!packageSlug || !leadName || !leadPhone) {
      return NextResponse.json({ error: 'Missing required booking details' }, { status: 400 });
    }

    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    const reference = `BGH-${new Date().getFullYear()}-${randomDigits}`;
    const invoiceNumber = `INV-${randomDigits}`;
    const statusToken = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    const pax = Math.max(1, Number(travellersCount) || 2);

    const bookingData = {
      reference,
      invoiceNumber,
      statusToken,
      packageSlug,
      packageTitle: packageTitle || packageSlug,
      travelDate: travelDate || new Date().toISOString().slice(0, 10),
      travellersCount: pax,
      roomType: roomType || 'triple',
      hotelCategory: hotelCategory || '3',
      addonCodes: Array.isArray(addonCodes) ? addonCodes : [],
      couponCode: couponCode || null,
      discountAmount: Number(discountAmount) || 0,
      subtotalAmount: Number(subtotalAmount) || Number(totalAmount) || 0,
      serviceChargeAmount: Number(serviceChargeAmount) || 0,
      totalAmount: Number(totalAmount) || 0,
      paidAmount: 0,
      paymentMethod: paymentMethod || 'bank_transfer',
      status: 'unpaid',
      travellers: Array.isArray(travellers) ? travellers : [],
      leadName: String(leadName).trim(),
      leadPhone: String(leadPhone).trim(),
      leadEmail: leadEmail ? String(leadEmail).trim() : '',
      locale: locale === 'en' ? 'en' : 'bn',
    };

    memoryBookings.set(reference, bookingData);

    const conn = await connectToDatabase();
    if (conn) {
      await BookingModel.create(bookingData);
      // Decrement seat inventory on matching fixed departure if present
      if (travelDate) {
        await DepartureModel.updateMany(
          { packageSlug, startDate: travelDate, seatsLeft: { $gte: pax } },
          { $inc: { seatsLeft: -pax } }
        ).catch(() => {});
      }
    }

    return NextResponse.json({
      ok: true,
      reference,
      statusToken,
      booking: bookingData,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Booking creation failed' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const reference = searchParams.get('reference');
  const token = searchParams.get('token');
  const phone = searchParams.get('phone');

  const conn = await connectToDatabase();
  const customer = await getCustomerSession();
  const admin = await getAdminSession();

  if (reference) {
    const b = conn
      ? await BookingModel.findOne({ reference }).lean()
      : memoryBookings.get(reference);

    if (!b) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    const tokenValid = token && b.statusToken === token;
    const ownerValid = customer && customer.phone === b.leadPhone;
    if (!tokenValid && !ownerValid && !admin) {
      return NextResponse.json(
        { error: 'Token required', code: 'NO_TOKEN' },
        { status: 403 }
      );
    }

    const paymentRequests = conn
      ? await PaymentRequestModel.find({ bookingReference: reference })
          .sort({ createdAt: -1 })
          .lean()
      : [];

    return NextResponse.json({ booking: b, paymentRequests });
  }

  if (phone && conn) {
    if (!admin && (!customer || customer.phone !== phone)) {
      return NextResponse.json({ bookings: [] });
    }
    const list = await BookingModel.find({ leadPhone: phone }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ bookings: list });
  }

  return NextResponse.json({ bookings: [] });
}
