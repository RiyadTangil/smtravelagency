import mongoose, { Schema } from 'mongoose';

const DepartureSchema = new Schema(
  {
    locale: { type: String, default: 'all', index: true },
    id: { type: String, index: true },
    packageSlug: { type: String, required: true, index: true },
    title: { type: String, required: true },
    destinationLabel: { type: String, default: '' },
    startDate: { type: String, required: true },
    endDate: { type: String, default: '' },
    durationDays: { type: Number, default: 7 },
    nights: { type: Number, default: 6 },
    seatsTotal: { type: Number, default: 20 },
    seatsLeft: { type: Number, default: 20 },
    price: { type: Number, required: true },
    guaranteed: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false }
);

export const DepartureModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.Departure || mongoose.model('Departure', DepartureSchema)) as unknown as mongoose.Model<Record<string, any>>;
