import { NextRequest, NextResponse } from 'next/server';
import { getPaymentsForShipment, createPayment, updatePaymentStatus, getPaymentSummary } from '@/lib/services/paymentService';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const payments = getPaymentsForShipment(params.id);
  const summary = getPaymentSummary(params.id);
  return NextResponse.json({ payments, summary });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  if (!body.description || body.amount == null) {
    return NextResponse.json({ error: 'description and amount are required' }, { status: 400 });
  }
  const payment = createPayment(params.id, body);
  return NextResponse.json(payment, { status: 201 });
}

export async function PATCH(req: NextRequest, _ctx: { params: { id: string } }) {
  const { payment_id, status, proof_url } = await req.json();
  if (!payment_id || !status) return NextResponse.json({ error: 'payment_id and status required' }, { status: 400 });
  const updated = updatePaymentStatus(payment_id, { status, proof_url });
  if (!updated) return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
  return NextResponse.json(updated);
}
