import { NextResponse } from 'next/server';
import {
  BookingModel,
  PaymentModel,
  PaymentRequestModel,
  TravellerDocumentModel,
  SupportTicketModel,
  InquiryModel,
  AirQuoteModel,
  HotelQuoteModel,
  ReviewModel,
} from '@/models';
import { requireAdmin } from '../_guard';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const [
    revenueAgg,
    totalBookings,
    confirmedBookings,
    unpaidBookings,
    checkingBookings,
    pendingPayments,
    pendingDocuments,
    openTickets,
    newInquiries,
    newAirQuotes,
    newHotelQuotes,
    unapprovedReviews,
    recentBookings,
    recentPayments,
  ] = await Promise.all([
    PaymentModel.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
    BookingModel.countDocuments(),
    BookingModel.countDocuments({ status: { $in: ['confirmed', 'completed'] } }),
    BookingModel.countDocuments({ status: 'unpaid' }),
    BookingModel.countDocuments({ status: 'checking' }),
    PaymentRequestModel.countDocuments({ status: 'pending' }),
    TravellerDocumentModel.countDocuments({ status: 'uploaded' }),
    SupportTicketModel.countDocuments({ status: 'open' }),
    InquiryModel.countDocuments({ status: 'new' }),
    AirQuoteModel.countDocuments({ status: 'new' }),
    HotelQuoteModel.countDocuments({ status: 'new' }),
    ReviewModel.countDocuments({ approved: false }),
    BookingModel.find().sort({ createdAt: -1 }).limit(8).lean(),
    PaymentModel.find().sort({ paidAt: -1, createdAt: -1 }).limit(6).lean(),
  ]);

  const totalRevenue = revenueAgg[0]?.total || 0;
  const newLeads = newInquiries + newAirQuotes + newHotelQuotes;

  return NextResponse.json({
    kpis: {
      totalRevenue,
      totalBookings,
      confirmedBookings,
      unpaidBookings,
      checkingBookings,
    },
    queues: {
      pendingPayments,
      pendingDocuments,
      openTickets,
      newLeads,
      newInquiries,
      newAirQuotes,
      newHotelQuotes,
      unapprovedReviews,
    },
    recentBookings,
    recentPayments,
  });
}
