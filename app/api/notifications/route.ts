import { NextRequest, NextResponse } from 'next/server';
import { getUserNotifications, markNotificationRead, markAllRead, getUnreadCount } from '@/lib/services/notificationService';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');
  if (!userId) return NextResponse.json({ error: 'userId is required' }, { status: 400 });
  const notifications = getUserNotifications(userId);
  const unread_count = getUnreadCount(userId);
  return NextResponse.json({ notifications, unread_count });
}

export async function PATCH(req: NextRequest) {
  const { notification_id, user_id, mark_all } = await req.json();
  if (mark_all && user_id) {
    markAllRead(user_id);
    return NextResponse.json({ ok: true });
  }
  if (notification_id) {
    const updated = markNotificationRead(notification_id);
    if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(updated);
  }
  return NextResponse.json({ error: 'notification_id or (mark_all + user_id) required' }, { status: 400 });
}
