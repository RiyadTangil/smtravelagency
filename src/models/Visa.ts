import mongoose, { Schema } from 'mongoose';

const VisaSchema = new Schema(
  {
    locale: { type: String, required: true, index: true },
    slug: { type: String, required: true, index: true },
    countryKey: { type: String },
    countryCode: { type: String },
    country: { type: String },
    countryName: { type: String },
    flag: { type: String, default: null },
    visaType: { type: String, required: true },
    price: { type: Number, default: null },
    processing: { type: String, default: '' },
    processingTime: { type: String, default: '' },
    stay: { type: String, default: '' },
    requirements: { type: [Schema.Types.Mixed], default: [] },
    requirementGroups: { type: [Schema.Types.Mixed], default: [] },
    notes: { type: [String], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false }
);

export const VisaModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.Visa || mongoose.model('Visa', VisaSchema)) as unknown as mongoose.Model<Record<string, any>>;
