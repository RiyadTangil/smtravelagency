import mongoose, { Schema } from 'mongoose';

const OfferSchema = new Schema(
  {
    locale: { type: String, default: 'all', index: true },
    title: { type: String, default: '' },
    imageUrl: { type: String, required: true },
    image: { type: Schema.Types.Mixed, default: null },
    linkUrl: { type: String, default: '' },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false }
);

const MediaItemSchema = new Schema(
  {
    kind: {
      type: String,
      enum: ['tour_photo', 'reel', 'creator_video'],
      required: true,
      index: true,
    },
    locale: { type: String, default: 'all' },
    title: { type: String, default: '' },
    caption: { type: String, default: '' },
    url: { type: String, required: true },
    embedUrl: { type: String, default: '' },
    thumbnailUrl: { type: String, default: '' },
    packageSlug: { type: String, default: '' },
    month: { type: String, default: '' },
    views: { type: String, default: '' },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false }
);

export const OfferModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.Offer || mongoose.model('Offer', OfferSchema)) as unknown as mongoose.Model<Record<string, any>>;

export const MediaItemModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.MediaItem || mongoose.model('MediaItem', MediaItemSchema)) as unknown as mongoose.Model<Record<string, any>>;
