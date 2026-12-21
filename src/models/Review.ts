import mongoose, { Schema } from 'mongoose';

const ReviewSchema = new Schema(
  {
    locale: { type: String, default: 'all', index: true },
    id: { type: String },
    reviewerName: { type: String },
    name: { type: String },
    location: { type: String, default: '' },
    tripLabel: { type: String, default: '' },
    trip: { type: String, default: '' },
    packageSlug: { type: String, default: '' },
    rating: { type: Number, default: 5 },
    quote: { type: String },
    text: { type: String },
    verified: { type: Boolean, default: false },
    photos: { type: [Schema.Types.Mixed], default: [] },
    featured: { type: Boolean, default: true },
    approved: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false }
);

export const ReviewModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.Review || mongoose.model('Review', ReviewSchema)) as unknown as mongoose.Model<Record<string, any>>;
