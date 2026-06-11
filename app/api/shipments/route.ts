import { NextRequest, NextResponse } from 'next/server';
import { listShipments, createShipment, getDashboardStats } from '@/lib/services/shipmentService';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const shipments = listShipments({
    userId: searchParams.get('userId') || undefined,
    search: searchParams.get('search') || undefined,
    filter: searchParams.get('filter') || undefined,
    customerId: searchParams.get('customerId') || undefined,
  });
  const stats = getDashboardStats();
  return NextResponse.json({ shipments, stats });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { tenant_id, customer_id, tracking_no, origin, destination, template_id, carrier, creator_id } = body;
  if (!tenant_id || !customer_id || !tracking_no || !origin || !destination) {
    return NextResponse.json({ error: 'Missing required fields: tenant_id, customer_id, tracking_no, origin, destination' }, { status: 400 });
  }
  const shipment = createShipment({ tenant_id, customer_id, tracking_no, origin, destination, template_id, carrier, creator_id });
  return NextResponse.json(shipment, { status: 201 });
}
