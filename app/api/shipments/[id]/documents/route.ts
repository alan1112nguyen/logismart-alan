import { NextRequest, NextResponse } from 'next/server';
import { getDocumentsForShipment, uploadDocument } from '@/lib/services/documentService';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  return NextResponse.json(getDocumentsForShipment(params.id));
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  if (!body.document_code || !body.name) {
    return NextResponse.json({ error: 'document_code and name are required' }, { status: 400 });
  }
  const doc = uploadDocument(params.id, { ...body, uploaded_by: body.uploaded_by || 'user-1' });
  return NextResponse.json(doc, { status: 201 });
}
