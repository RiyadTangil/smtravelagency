import mongoose, { Schema } from 'mongoose';

const PackageSchema = new Schema(
  {
    locale: { type: String, required: true, index: true },
    code: { type: String, required: true },
    slug: { type: String, required: true, index: true },
    destination: { type: String },
    destinationSlug: { type: String },
    destinationLabel: { type: String },
    title: { type: String, required: true },
    summary: { type: String, default: '' },
    overview: { type: String, default: null },
    durationDays: { type: Number, required: true },
    durationNights: { type: Number, default: 0 },
    nights: { type: Number },
    regularPrice: { type: Number, default: 0 },
    listPrice: { type: Number, default: 0 },
    price: { type: Number },
    priceGrid: { type: Schema.Types.Mixed, default: null },
    priceTiers: { type: Schema.Types.Mixed, default: null },
    hotelCategories: { type: [String], default: ['3'] },
    includesAirfare: { type: Boolean, default: false },
    includesAir: { type: Boolean },
    groupTour: { type: Boolean, default: false },
    minPax: { type: Number, default: 1 },
    departureMode: { type: String, default: 'any_date' },
    roomRates: {
      singleSupplementPercent: { type: Number, default: 15 },
      twinSupplementPercent: { type: Number, default: 0 },
    },
    departures: { type: [Schema.Types.Mixed], default: [] },
    itinerary: { type: [Schema.Types.Mixed], default: [] },
    includes: { type: [String], default: [] },
    excludes: { type: [String], default: [] },
    images: { type: [Schema.Types.Mixed], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false }
);

export const PackageModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.Package || mongoose.model('Package', PackageSchema)) as unknown as mongoose.Model<Record<string, any>>;
