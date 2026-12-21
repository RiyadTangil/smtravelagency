import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { BookingModel } from '@/models';
import { buildBrandedPdf } from '@/lib/pdf-generator';
import { getAdminSession, getCustomerSession } from '@/lib/auth-cookies';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ reference: string }> }
) {
  const { reference } = await context.params;
  const token = req.nextUrl.searchParams.get('token');

  await connectToDatabase();
  const booking = await BookingModel.findOne({ reference }).lean();
  if (!booking) {
    return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
  }

  const admin = await getAdminSession();
  const customer = await getCustomerSession();
  const tokenMatch = token && booking.statusToken === token;
  const ownerMatch = customer && customer.phone === booking.leadPhone;

  if (!admin && !tokenMatch && !ownerMatch) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const travellersList =
    Array.isArray(booking.travellers) && booking.travellers.length > 0
      ? booking.travellers.map(
          (t: any, i: number) =>
            `${i + 1}. ${t.name || booking.leadName} | Phone: ${t.phone || booking.leadPhone}`
        )
      : [`1. ${booking.leadName} (${booking.leadPhone})`];

  const pdfBytes = await buildBrandedPdf({
    docType: 'E-Ticket & Voucher',
    title: `Travel Voucher - ${booking.reference}`,
    subtitle: `${booking.packageTitle} | Departure: ${booking.travelDate}`,
    metaRows: [
      ['Booking Reference', booking.reference],
      ['Ticket Status', booking.readiness?.eticketsIssued ? 'ISSUED / CONFIRMED' : 'PROVISIONAL'],
      ['Departure Date', booking.travelDate],
      ['Passengers', `${booking.travellersCount} Traveller(s)`],
      ['Room Allocation', `${String(booking.roomType).toUpperCase()} Sharing (${booking.hotelCategory}-Star)`],
    ],
    sections: [
      {
        heading: 'Passenger Manifest',
        lines: travellersList,
      },
      {
        heading: 'Boarding & Group Assembly Instructions',
        lines: [
          '1. Report at Hazrat Shahjalal International Airport (DAC) Terminal 1/2 at least 3.5 hours before departure.',
          '2. Your Bangla-speaking Bhabaghure Holidays tour coordinator will meet the group at the check-in gate.',
          '3. Emergency 24/7 Operations Desk: +880 1743 939300.',
        ],
      },
    ],
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="bhabaghure-eticket-${reference}.pdf"`,
    },
  });
}
