import mongoose, { Schema } from 'mongoose';

const CustomerSchema = new Schema(
  {
    phone: { type: String, required: true, unique: true, index: true },
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    messageLanguage: { type: String, enum: ['bn', 'en'], default: 'bn' },
    whatsappOptIn: { type: Boolean, default: true },
    otpCode: { type: String, default: null },
    otpExpiresAt: { type: Date, default: null },
    pendingContact: {
      kind: { type: String, enum: ['phone', 'email', null], default: null },
      value: { type: String, default: null },
      code: { type: String, default: null },
      expiresAt: { type: Date, default: null },
    },
    sessionToken: { type: String, default: null },
  },
  { timestamps: true }
);

export const CustomerModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.Customer || mongoose.model('Customer', CustomerSchema)) as unknown as mongoose.Model<Record<string, any>>;
