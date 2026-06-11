import { getDb, saveDb } from '../db/index';

export function getUserNotifications(userId: string, limit = 50) {
  const db = getDb();
  return db.notifications
    .filter(n => n.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, limit);
}

export function markNotificationRead(notificationId: string) {
  const db = getDb();
  const notif = db.notifications.find(n => n.id === notificationId);
  if (!notif) return null;
  notif.is_read = true;
  saveDb();
  return notif;
}

export function markAllRead(userId: string) {
  const db = getDb();
  db.notifications.filter(n => n.user_id === userId).forEach(n => { n.is_read = true; });
  saveDb();
}

export function createNotification(input: {
  user_id: string;
  type: string;
  title: string;
  content: string;
}) {
  const db = getDb();
  const notif = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    user_id: input.user_id,
    type: input.type,
    title: input.title,
    content: input.content,
    is_read: false,
    created_at: new Date().toISOString(),
  };
  db.notifications.push(notif);
  saveDb();
  return notif;
}

export function getUnreadCount(userId: string) {
  const db = getDb();
  return db.notifications.filter(n => n.user_id === userId && !n.is_read).length;
}
