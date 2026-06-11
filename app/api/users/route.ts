import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db/index';

export async function GET(req: NextRequest) {
  const db = getDb();
  const { searchParams } = new URL(req.url);
  const role = searchParams.get('role');
  let users = db.profiles;
  if (role) users = users.filter(u => u.role === role);
  return NextResponse.json(users);
}
