import mongoose, { Schema } from 'mongoose';

const TourPageSchema = new Schema(
  {
    locale: { type: String, required: true, index: true },
    slug: { type: String, required: true, index: true },
    packageSlug: { type: String, required: true },
    intro: { type: String, default: '' },
    heroImage: { type: Schema.Types.Mixed, default: null },
    dayPhotos: { type: [Schema.Types.Mixed], default: [] },
    memories: { type: [Schema.Types.Mixed], default: [] },
    reviews: { type: [Schema.Types.Mixed], default: [] },
    vlogs: { type: [Schema.Types.Mixed], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false }
);

export const TourPageModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.TourPage || mongoose.model('TourPage', TourPageSchema)) as unknown as mongoose.Model<Record<string, any>>;
