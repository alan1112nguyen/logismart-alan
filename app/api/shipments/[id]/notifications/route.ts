import { NextRequest, NextResponse } from 'next/server'
import { getDb, saveDb } from '@/lib/db'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const db = getDb()
  const user_id = req.nextUrl.searchParams.get('userId')
  let notifications = db.notifications

  if (user_id) {
    notifications = notifications.filter(n => n.user_id === user_id)
  }

  notifications = notifications.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  return NextResponse.json(notifications.slice(0, 50))
}
