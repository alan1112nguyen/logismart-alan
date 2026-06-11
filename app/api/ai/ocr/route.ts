import { NextRequest, NextResponse } from 'next/server';
import { ocrExtractDocument } from '@/lib/ai/ocr';
import { getDb } from '@/lib/db/index';

export async function POST(req: NextRequest) {
  const { shipment_id, document_code, filename } = await req.json();
  if (!document_code || !filename) {
    return NextResponse.json({ error: 'document_code and filename are required' }, { status: 400 });
  }
  const db = getDb();
  const existingDocs = shipment_id
    ? db.shipment_documents.filter(d => d.shipment_id === shipment_id)
    : [];
  const result = ocrExtractDocument(document_code, filename, existingDocs);
  return NextResponse.json({
    document_code,
    filename,
    ...result,
    status: result.discrepancies.length > 0 ? 'Discrepancy' : 'Verified',
  });
}
