import mongoose, { Schema } from 'mongoose';

const FaqSchema = new Schema(
  {
    locale: { type: String, required: true, index: true },
    q: { type: String, required: true },
    a: { type: String, required: true },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const BlogPostSchema = new Schema(
  {
    locale: { type: String, required: true, index: true },
    slug: { type: String, required: true, index: true },
    title: { type: String, required: true },
    category: { type: String, default: 'Travel Guide' },
    excerpt: { type: String, default: '' },
    bodyHtml: { type: String, default: '' },
    coverUrl: { type: String, default: '' },
    readingMinutes: { type: Number, default: 4 },
    publishedAt: { type: Date, default: Date.now },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const FaqModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.Faq || mongoose.model('Faq', FaqSchema)) as unknown as mongoose.Model<Record<string, any>>;

export const BlogPostModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.BlogPost || mongoose.model('BlogPost', BlogPostSchema)) as unknown as mongoose.Model<Record<string, any>>;
