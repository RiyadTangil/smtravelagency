import mongoose, { Schema } from 'mongoose';

const PaymentSchema = new Schema(
  {
    receiptNumber: { type: String, required: true, unique: true },
    bookingReference: { type: String, required: true, index: true },
    customerPhone: { type: String, required: true, index: true },
    amount: { type: Number, required: true },
    onlineCharge: { type: Number, default: 0 },
    method: {
      type: String,
      enum: [
        'cash',
        'bank_transfer',
        'cheque',
        'card_terminal',
        'bkash',
        'nagad',
        'rocket',
        'sslcommerz',
      ],
      default: 'bank_transfer',
    },
    transactionId: { type: String, default: '' },
    paidAt: { type: Date, default: Date.now },
    recordedBy: { type: String, default: 'system' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

const PaymentRequestSchema = new Schema(
  {
    bookingReference: { type: String, required: true, index: true },
    customerPhone: { type: String, default: '', index: true },
    amount: { type: Number, required: true },
    paidOn: { type: String, required: true },
    method: { type: String, default: 'bank_transfer' },
    transactionId: { type: String, default: '' },
    screenshotUrl: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    adminNote: { type: String, default: '' },
    reviewedBy: { type: String, default: '' },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const PaymentModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.Payment || mongoose.model('Payment', PaymentSchema)) as unknown as mongoose.Model<Record<string, any>>;

export const PaymentRequestModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.PaymentRequest || mongoose.model('PaymentRequest', PaymentRequestSchema)) as unknown as mongoose.Model<Record<string, any>>;
