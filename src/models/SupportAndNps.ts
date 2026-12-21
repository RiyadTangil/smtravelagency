import mongoose, { Schema } from 'mongoose';

const SupportTicketSchema = new Schema(
  {
    ticketNumber: { type: String, required: true, unique: true, index: true },
    customerPhone: { type: String, required: true, index: true },
    customerName: { type: String, default: '' },
    bookingReference: { type: String, default: '' },
    subject: { type: String, required: true },
    status: {
      type: String,
      enum: ['open', 'answered', 'closed'],
      default: 'open',
      index: true,
    },
    messages: {
      type: [
        {
          senderRole: { type: String, enum: ['customer', 'staff'], required: true },
          senderName: { type: String, default: '' },
          body: { type: String, required: true },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

const NpsResponseSchema = new Schema(
  {
    bookingReference: { type: String, required: true, index: true },
    customerPhone: { type: String, required: true, index: true },
    tripTitle: { type: String, default: '' },
    score: { type: Number, required: true, min: 0, max: 10 },
    comment: { type: String, default: '' },
  },
  { timestamps: true }
);

export const SupportTicketModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.SupportTicket || mongoose.model('SupportTicket', SupportTicketSchema)) as unknown as mongoose.Model<Record<string, any>>;

export const NpsResponseModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.NpsResponse || mongoose.model('NpsResponse', NpsResponseSchema)) as unknown as mongoose.Model<Record<string, any>>;
