import mongoose, { Schema } from 'mongoose';

const TeamMemberSchema = new Schema(
  {
    locale: { type: String, required: true, index: true },
    code: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, required: true },
    bio: { type: String, default: null },
    photoUrl: { type: String },
    image: { type: Schema.Types.Mixed },
    featured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false }
);

const PartnerSchema = new Schema(
  {
    key: { type: String, required: true },
    name: { type: String, required: true },
    fullName: { type: String, default: '' },
    url: { type: String, default: '' },
    logoUrl: { type: String, default: '' },
    logo: { type: Schema.Types.Mixed, default: null },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false }
);

export const TeamMemberModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.TeamMember || mongoose.model('TeamMember', TeamMemberSchema)) as unknown as mongoose.Model<Record<string, any>>;

export const PartnerModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.Partner || mongoose.model('Partner', PartnerSchema)) as unknown as mongoose.Model<Record<string, any>>;
