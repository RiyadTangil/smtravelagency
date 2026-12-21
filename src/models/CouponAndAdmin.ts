import mongoose, { Schema } from 'mongoose';

const CouponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    discountType: { type: String, enum: ['percent', 'fixed'], default: 'percent' },
    value: { type: Number, required: true },
    maxDiscount: { type: Number, default: null },
    minBookingAmount: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const AdminUserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: {
      type: String,
      enum: ['super_admin', 'operator', 'support'],
      default: 'super_admin',
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const SiteContentSnapshotSchema = new Schema(
  {
    locale: { type: String, required: true, unique: true },
    payload: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const CouponModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.Coupon || mongoose.model('Coupon', CouponSchema)) as unknown as mongoose.Model<Record<string, any>>;
export const AdminUserModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.AdminUser || mongoose.model('AdminUser', AdminUserSchema)) as unknown as mongoose.Model<Record<string, any>>;
export const SiteContentSnapshotModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.SiteContentSnapshot || mongoose.model('SiteContentSnapshot', SiteContentSnapshotSchema)) as unknown as mongoose.Model<Record<string, any>>;
