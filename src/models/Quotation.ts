import mongoose, { Schema } from 'mongoose';

const QuotationSchema = new Schema(
  {
    quoteNumber: { type: String, required: true, unique: true, index: true },
    customerPhone: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, default: '' },
    packageSlug: { type: String, default: '' },
    title: { type: String, required: true },
    travelDate: { type: String, default: '' },
    travellersCount: { type: Number, default: 2 },
    roomType: { type: String, default: 'twin' },
    totalAmount: { type: Number, required: true },
    validUntil: { type: String, required: true },
    noteFromUs: { type: String, default: '' },
    items: { type: [Schema.Types.Mixed], default: [] },
    status: {
      type: String,
      enum: ['sent', 'expired', 'accepted', 'declined', 'converted'],
      default: 'sent',
    },
    convertedBookingRef: { type: String, default: null },
  },
  { timestamps: true }
);

export const QuotationModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.Quotation || mongoose.model('Quotation', QuotationSchema)) as unknown as mongoose.Model<Record<string, any>>;
