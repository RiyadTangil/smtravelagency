import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getCustomerSession } from '@/lib/auth-cookies';
import {
  CustomerModel,
  BookingModel,
  QuotationModel,
  TravellerDocumentModel,
  PaymentModel,
  PaymentRequestModel,
  SupportTicketModel,
} from '@/models';

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectToDatabase();
  const phone = session.phone;

  const [profileDoc, bookings, quotations, rawDocs, payments, paymentRequests, tickets] =
    await Promise.all([
      CustomerModel.findOne({ phone }).lean(),
      BookingModel.find({ leadPhone: phone }).sort({ createdAt: -1 }).lean(),
      QuotationModel.find({ customerPhone: phone }).sort({ createdAt: -1 }).lean(),
      TravellerDocumentModel.find({ customerPhone: phone }).sort({ updatedAt: -1 }).lean(),
      PaymentModel.find({ customerPhone: phone }).sort({ paidAt: -1 }).lean(),
      PaymentRequestModel.find({ customerPhone: phone }).sort({ createdAt: -1 }).lean(),
      SupportTicketModel.find({ customerPhone: phone }).sort({ updatedAt: -1 }).lean(),
    ]);

  const documents = rawDocs.map((d: any) => {
    const { encryptedPassportNumber, ...safe } = d;
    return { ...safe, hasPassportNumber: Boolean(encryptedPassportNumber) };
  });

  return NextResponse.json({
    profile: {
      phone,
      name: profileDoc?.name || session.name,
      email: profileDoc?.email || '',
      address: profileDoc?.address || '',
      messageLanguage: profileDoc?.messageLanguage || 'bn',
      whatsappOptIn: profileDoc?.whatsappOptIn ?? true,
    },
    bookings,
    quotations,
    documents,
    payments,
    paymentRequests,
    tickets,
  });
}
