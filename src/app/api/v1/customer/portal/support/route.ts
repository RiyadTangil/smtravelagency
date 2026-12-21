import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getCustomerSession } from '@/lib/auth-cookies';
import { SupportTicketModel } from '@/models';

export async function POST(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectToDatabase();
  const body = await req.json();

  if (body.action === 'create') {
    const ticketNumber = `TKT-${Math.floor(10000 + Math.random() * 90000)}`;
    const ticket = await SupportTicketModel.create({
      ticketNumber,
      customerPhone: session.phone,
      customerName: session.name,
      bookingReference: body.bookingReference || '',
      subject: String(body.subject || '').trim(),
      status: 'open',
      messages: [
        {
          senderRole: 'customer',
          senderName: session.name,
          body: String(body.body || '').trim(),
        },
      ],
    });
    return NextResponse.json({ ok: true, ticket });
  }

  if (body.action === 'reply') {
    const ticket = await SupportTicketModel.findOne({
      ticketNumber: body.ticketNumber,
      customerPhone: session.phone,
    });
    if (!ticket) return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    ticket.messages.push({
      senderRole: 'customer',
      senderName: session.name,
      body: String(body.body || '').trim(),
    });
    ticket.status = 'open';
    await ticket.save();
    return NextResponse.json({ ok: true, ticket });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
