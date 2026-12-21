export type PortalTabKey = 'trips' | 'docs' | 'payments' | 'support' | 'profile';

export interface PortalProfile {
  phone: string;
  name: string;
  email: string;
  address: string;
  messageLanguage: 'bn' | 'en';
  whatsappOptIn: boolean;
}

export interface PortalBooking {
  _id?: string;
  reference: string;
  invoiceNumber?: string;
  statusToken: string;
  packageSlug: string;
  packageTitle: string;
  travelDate: string;
  travellersCount: number;
  roomType?: string;
  hotelCategory?: string;
  totalAmount: number;
  paidAmount: number;
  status: 'unpaid' | 'checking' | 'confirmed' | 'completed' | 'cancelled';
  travellers?: Array<{ name?: string; phone?: string; email?: string }>;
  leadName: string;
  leadPhone: string;
  readiness?: {
    visaArranged?: boolean;
    insuranceArranged?: boolean;
    eticketsIssued?: boolean;
  };
  npsSubmitted?: boolean;
}

export interface PortalQuotation {
  _id?: string;
  quoteNumber: string;
  customerPhone: string;
  customerName: string;
  title: string;
  travelDate?: string;
  travellersCount: number;
  totalAmount: number;
  validUntil: string;
  noteFromUs?: string;
  status: 'sent' | 'expired' | 'accepted' | 'declined' | 'converted';
  convertedBookingRef?: string | null;
}

export interface PortalDocument {
  _id?: string;
  bookingReference: string;
  customerPhone: string;
  travellerIndex: number;
  travellerName: string;
  kind: 'passport_scan' | 'photo' | 'visa' | 'insurance' | 'eticket' | 'passport_number';
  fileUrl?: string;
  hasPassportNumber?: boolean;
  passportLast4?: string;
  passportExpiry?: string;
  status: 'missing' | 'uploaded' | 'verified' | 'rejected' | 'pending' | 'issued' | 'not_required';
  rejectionReason?: string;
}

export interface PortalPayment {
  receiptNumber: string;
  bookingReference: string;
  amount: number;
  method: string;
  paidAt: string;
}

export interface PortalPaymentRequest {
  _id?: string;
  bookingReference: string;
  amount: number;
  paidOn: string;
  method: string;
  screenshotUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
}

export interface PortalTicket {
  ticketNumber: string;
  bookingReference?: string;
  subject: string;
  status: 'open' | 'answered' | 'closed';
  messages: Array<{ senderRole: 'customer' | 'staff'; senderName?: string; body: string }>;
}

export interface PortalOverviewData {
  profile: PortalProfile;
  bookings: PortalBooking[];
  quotations: PortalQuotation[];
  documents: PortalDocument[];
  payments: PortalPayment[];
  paymentRequests: PortalPaymentRequest[];
  tickets: PortalTicket[];
}
