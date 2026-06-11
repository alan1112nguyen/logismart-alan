import { NextRequest, NextResponse } from 'next/server';
import { getCopilotResponse } from '@/lib/ai/copilot';
import { getDb } from '@/lib/db/index';

export async function POST(req: NextRequest) {
  const { messages, shipment_id } = await req.json();
  if (!messages || !Array.isArray(messages)) {
    return NextResponse.json({ error: 'messages array is required' }, { status: 400 });
  }
  const db = getDb();
  const response = getCopilotResponse(messages, { shipmentId: shipment_id, db });
  return NextResponse.json({ response, role: 'assistant' });
}
