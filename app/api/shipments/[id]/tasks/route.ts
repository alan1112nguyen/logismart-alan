import { NextRequest, NextResponse } from 'next/server';
import { getTasksForShipment, createTask, updateTask } from '@/lib/services/taskService';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  return NextResponse.json(getTasksForShipment(params.id));
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  if (!body.title) return NextResponse.json({ error: 'title is required' }, { status: 400 });
  const task = createTask(params.id, body);
  return NextResponse.json(task, { status: 201 });
}

export async function PATCH(req: NextRequest, _ctx: { params: { id: string } }) {
  const { task_id, ...updates } = await req.json();
  if (!task_id) return NextResponse.json({ error: 'task_id required' }, { status: 400 });
  const updated = updateTask(task_id, updates);
  if (!updated) return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  return NextResponse.json(updated);
}
