import mongoose, { Schema } from 'mongoose';

const TravellerDocumentSchema = new Schema(
  {
    bookingReference: { type: String, required: true, index: true },
    customerPhone: { type: String, required: true, index: true },
    travellerIndex: { type: Number, default: 0 },
    travellerName: { type: String, required: true },
    kind: {
      type: String,
      enum: ['passport_scan', 'photo', 'visa', 'insurance', 'eticket', 'passport_number'],
      required: true,
    },
    fileUrl: { type: String, default: '' },
    encryptedPassportNumber: { type: String, default: '' },
    passportLast4: { type: String, default: '' },
    passportExpiry: { type: String, default: '' },
    status: {
      type: String,
      enum: [
        'missing',
        'uploaded',
        'verified',
        'rejected',
        'pending',
        'issued',
        'not_required',
      ],
      default: 'uploaded',
      index: true,
    },
    rejectionReason: { type: String, default: '' },
    reviewedBy: { type: String, default: '' },
  },
  { timestamps: true }
);

export const TravellerDocumentModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.TravellerDocument || mongoose.model('TravellerDocument', TravellerDocumentSchema)) as unknown as mongoose.Model<Record<string, any>>;
