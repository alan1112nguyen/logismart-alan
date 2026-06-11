import { NextRequest, NextResponse } from 'next/server';
import { getShipmentById, updateShipment } from '@/lib/services/shipmentService';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const shipment = getShipmentById(params.id);
  if (!shipment) return NextResponse.json({ error: 'Shipment not found' }, { status: 404 });
  return NextResponse.json(shipment);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const updates = await req.json();
  const updated = updateShipment(params.id, updates);
  if (!updated) return NextResponse.json({ error: 'Shipment not found' }, { status: 404 });
  return NextResponse.json(updated);
}
