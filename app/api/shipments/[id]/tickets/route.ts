import { NextRequest, NextResponse } from 'next/server';
import { getTicketsForShipment, createTicket, updateTicketStatus, convertMessageToTicket } from '@/lib/services/ticketService';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  return NextResponse.json(getTicketsForShipment(params.id));
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  if (body.from_message) {
    const ticket = convertMessageToTicket(params.id, body.content, body.created_by || 'user-1');
    return NextResponse.json(ticket, { status: 201 });
  }
  if (!body.title || !body.description) {
    return NextResponse.json({ error: 'title and description are required' }, { status: 400 });
  }
  const ticket = createTicket(params.id, { ...body, created_by: body.created_by || 'user-1' });
  return NextResponse.json(ticket, { status: 201 });
}

export async function PATCH(req: NextRequest, _ctx: { params: { id: string } }) {
  const { ticket_id, status } = await req.json();
  if (!ticket_id || !status) return NextResponse.json({ error: 'ticket_id and status required' }, { status: 400 });
  const updated = updateTicketStatus(ticket_id, status);
  if (!updated) return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
  return NextResponse.json(updated);
}
