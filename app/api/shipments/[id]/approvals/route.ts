import { NextRequest, NextResponse } from 'next/server';
import { getApprovalsForShipment, createApproval, decideApproval } from '@/lib/services/approvalService';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  return NextResponse.json(getApprovalsForShipment(params.id));
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  if (!body.title || !body.requester_id) {
    return NextResponse.json({ error: 'title and requester_id are required' }, { status: 400 });
  }
  const approval = createApproval(params.id, body);
  return NextResponse.json(approval, { status: 201 });
}

export async function PATCH(req: NextRequest, _ctx: { params: { id: string } }) {
  const { approval_id, action, approver_id, comments } = await req.json();
  if (!approval_id || !action || !approver_id) {
    return NextResponse.json({ error: 'approval_id, action, approver_id required' }, { status: 400 });
  }
  const updated = decideApproval(approval_id, { action, approver_id, comments });
  if (!updated) return NextResponse.json({ error: 'Approval not found' }, { status: 404 });
  return NextResponse.json(updated);
}
