import { NextRequest, NextResponse } from 'next/server';
import { getDb, saveDb } from '@/lib/db/index';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const db = getDb();
  const messages = db.shipment_chats
    .filter(m => m.shipment_id === params.id)
    .map(m => {
      const author = db.profiles.find(u => u.id === m.sender_id);
      return { ...m, author_name: author?.name || 'Unknown', author_avatar: author?.avatar_url || null };
    });
  return NextResponse.json(messages);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const db = getDb();
  const { sender_id, content } = await req.json();
  if (!sender_id || !content) return NextResponse.json({ error: 'sender_id and content required' }, { status: 400 });

  const newMsg = {
    id: `ch-${Date.now()}`,
    shipment_id: params.id,
    sender_id,
    content,
    converted_to_type: null,
    converted_item_id: null,
    created_at: new Date().toISOString(),
  };
  db.shipment_chats.push(newMsg);

  // Notify other participants
  const shipment = db.shipments.find(s => s.id === params.id);
  const sender = db.profiles.find(u => u.id === sender_id);
  const participants = db.shipment_participants.filter(p => p.shipment_id === params.id && p.user_id !== sender_id);
  participants.forEach(p => {
    db.notifications.push({
      id: `notif-${Date.now()}-${p.user_id}`,
      user_id: p.user_id,
      type: 'new_message',
      title: `New message — ${shipment?.tracking_no}`,
      content: `${sender?.name || 'Someone'}: ${content.substring(0, 120)}`,
      is_read: false,
      created_at: new Date().toISOString(),
    });
  });

  saveDb();
  const author = db.profiles.find(u => u.id === sender_id);
  return NextResponse.json({ ...newMsg, author_name: author?.name, author_avatar: author?.avatar_url });
}
