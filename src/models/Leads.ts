import mongoose, { Schema } from 'mongoose';

const InquirySchema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: '' },
    packageSlug: { type: String, default: '' },
    destination: { type: String, default: '' },
    travellers: { type: Number, default: 2 },
    preferredDate: { type: String, default: '' },
    message: { type: String, default: '' },
    locale: { type: String, default: 'bn' },
    status: { type: String, default: 'new' },
  },
  { timestamps: true }
);

const AirQuoteSchema = new Schema(
  {
    fromCity: { type: String, required: true },
    toCity: { type: String, required: true },
    departOn: { type: String, required: true },
    returnOn: { type: String, default: null },
    passengers: { type: Number, default: 1 },
    cabinClass: { type: String, default: 'economy' },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: null },
    locale: { type: String, default: 'bn' },
    status: { type: String, default: 'new' },
  },
  { timestamps: true }
);

const HotelQuoteSchema = new Schema(
  {
    location: { type: String, required: true },
    checkIn: { type: String, required: true },
    checkOut: { type: String, required: true },
    hotelCategory: { type: String, default: '3' },
    guests: { type: Number, default: 2 },
    note: { type: String, default: null },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: null },
    locale: { type: String, default: 'bn' },
    status: { type: String, default: 'new' },
  },
  { timestamps: true }
);

const NewsletterSubscriberSchema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    unsubscribeToken: { type: String, index: true },
    locale: { type: String, default: 'bn' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const InquiryModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.Inquiry || mongoose.model('Inquiry', InquirySchema)) as unknown as mongoose.Model<Record<string, any>>;
export const AirQuoteModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.AirQuote || mongoose.model('AirQuote', AirQuoteSchema)) as unknown as mongoose.Model<Record<string, any>>;
export const HotelQuoteModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.HotelQuote || mongoose.model('HotelQuote', HotelQuoteSchema)) as unknown as mongoose.Model<Record<string, any>>;
export const NewsletterSubscriberModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.NewsletterSubscriber || mongoose.model('NewsletterSubscriber', NewsletterSubscriberSchema)) as unknown as mongoose.Model<Record<string, any>>;
