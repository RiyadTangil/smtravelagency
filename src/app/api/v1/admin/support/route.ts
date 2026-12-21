import { NextRequest, NextResponse } from 'next/server';
import { SupportTicketModel, NpsResponseModel } from '@/models';
import { requireAdmin } from '../_guard';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const [tickets, nps] = await Promise.all([
    SupportTicketModel.find().sort({ updatedAt: -1 }).limit(150).lean(),
    NpsResponseModel.find().sort({ createdAt: -1 }).limit(150).lean(),
  ]);

  return NextResponse.json({ tickets, nps });
}

export async function POST(req: NextRequest) {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const payload = await req.json();
    const ticketNumber = String(payload.ticketNumber || '').trim();
    const replyBody = String(payload.body || '').trim();
    const nextStatus = payload.status === 'closed' ? 'closed' : 'answered';

    if (!ticketNumber) {
      return NextResponse.json({ error: 'Ticket number is required.' }, { status: 400 });
    }

    const ticket = await SupportTicketModel.findOne({ ticketNumber });
    if (!ticket) {
      return NextResponse.json({ error: 'Support ticket not found.' }, { status: 404 });
    }

    if (replyBody) {
      ticket.messages.push({
        senderRole: 'staff',
        senderName: admin.name,
        body: replyBody,
        createdAt: new Date(),
      });
    }

    ticket.status = nextStatus;
    await ticket.save();

    return NextResponse.json({ ok: true, ticket });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to reply to ticket.' },
      { status: 400 }
    );
  }
}
