import mongoose, { Schema } from 'mongoose';

const BookingSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    invoiceNumber: { type: String, default: '' },
    statusToken: { type: String, required: true },
    packageSlug: { type: String, required: true },
    packageTitle: { type: String, required: true },
    travelDate: { type: String, required: true },
    travellersCount: { type: Number, required: true },
    roomType: { type: String, default: 'triple' },
    hotelCategory: { type: String, default: '3' },
    addonCodes: { type: [String], default: [] },
    couponCode: { type: String, default: null },
    discountAmount: { type: Number, default: 0 },
    subtotalAmount: { type: Number, required: true },
    serviceChargeAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    paymentMethod: { type: String, default: 'bank_transfer' },
    status: {
      type: String,
      enum: ['unpaid', 'checking', 'confirmed', 'completed', 'cancelled'],
      default: 'unpaid',
    },
    travellers: { type: [Schema.Types.Mixed], default: [] },
    leadName: { type: String, required: true },
    leadPhone: { type: String, required: true, index: true },
    leadEmail: { type: String, default: '' },
    locale: { type: String, default: 'bn' },
    readiness: {
      visaArranged: { type: Boolean, default: false },
      insuranceArranged: { type: Boolean, default: false },
      eticketsIssued: { type: Boolean, default: false },
    },
    eticketFiles: { type: [Schema.Types.Mixed], default: [] },
    adminNotes: { type: String, default: '' },
    npsSubmitted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const BookingModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.Booking || mongoose.model('Booking', BookingSchema)) as unknown as mongoose.Model<Record<string, any>>;
