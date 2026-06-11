import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db/index';

export async function GET() {
  const db = getDb();
  return NextResponse.json(db.shipment_templates);
}
