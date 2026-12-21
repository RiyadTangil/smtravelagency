import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { BookingModel, PaymentModel } from '@/models';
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

  const payments = await PaymentModel.find({ bookingReference: reference })
    .sort({ paidAt: 1 })
    .lean();

  const due = Math.max(0, (booking.totalAmount || 0) - (booking.paidAmount || 0));
  const invNum = booking.invoiceNumber || `INV-${booking.reference}`;

  const pdfBytes = await buildBrandedPdf({
    docType: 'Official Invoice',
    title: `Invoice ${invNum}`,
    subtitle: `Booking Reference: ${booking.reference} | Status: ${String(booking.status).toUpperCase()}`,
    metaRows: [
      ['Lead Traveller', `${booking.leadName} (${booking.leadPhone})`],
      ['Package', booking.packageTitle],
      ['Travel Date', booking.travelDate],
      ['Travellers & Room', `${booking.travellersCount} Pax | ${String(booking.roomType).toUpperCase()} room`],
      ['Subtotal', `BDT ${Number(booking.subtotalAmount || 0).toLocaleString('en-IN')}`],
      ['Discount', `BDT ${Number(booking.discountAmount || 0).toLocaleString('en-IN')}`],
      ['Total Amount', `BDT ${Number(booking.totalAmount || 0).toLocaleString('en-IN')}`],
      ['Total Paid', `BDT ${Number(booking.paidAmount || 0).toLocaleString('en-IN')}`],
      ['Balance Due', `BDT ${due.toLocaleString('en-IN')}`],
    ],
    sections: [
      {
        heading: 'Payment History',
        lines:
          payments.length > 0
            ? payments.map(
                (p: any) =>
                  `${new Date(p.paidAt).toISOString().slice(0, 10)} | ${String(p.method).toUpperCase()} | BDT ${Number(
                    p.amount
                  ).toLocaleString('en-IN')} | Ref: ${p.transactionId || p.receiptNumber}`
              )
            : ['No verified payments recorded yet.'],
      },
      {
        heading: 'Cancellation & Booking Terms',
        lines: [
          '1. Cancel more than 21 days before departure for a refund minus non-refundable air ticket & hotel charges.',
          '2. Passports must have at least 6 months validity beyond the return date.',
          '3. Carry a printed or digital copy of this invoice and your issued e-tickets on departure day.',
        ],
      },
    ],
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="bhabaghure-invoice-${reference}.pdf"`,
    },
  });
}
