import { getDb, saveDb } from '../db/index';

export function getTicketsForShipment(shipmentId: string) {
  const db = getDb();
  return db.shipment_tickets.filter(t => t.shipment_id === shipmentId).map(t => {
    const assignee = db.profiles.find(u => u.id === t.assigned_to);
    const creator = db.profiles.find(u => u.id === t.created_by);
    return { ...t, assignee_name: assignee?.name || null, creator_name: creator?.name || 'Unknown' };
  });
}

export function createTicket(shipmentId: string, input: {
  title: string;
  description: string;
  priority?: string;
  assigned_to?: string;
  created_by: string;
}) {
  const db = getDb();
  const newTicket = {
    id: `tik-${Date.now()}`,
    shipment_id: shipmentId,
    title: input.title,
    description: input.description,
    status: 'Open',
    priority: input.priority || 'Medium',
    assigned_to: input.assigned_to || input.created_by,
    created_by: input.created_by,
    created_at: new Date().toISOString(),
  };
  db.shipment_tickets.push(newTicket);

  if (input.assigned_to && input.assigned_to !== input.created_by) {
    const shipment = db.shipments.find(s => s.id === shipmentId);
    db.notifications.push({
      id: `notif-${Date.now()}`,
      user_id: input.assigned_to,
      type: 'ticket_assigned',
      title: 'Ticket Assigned To You',
      content: `Issue "${input.title}" has been assigned to you in shipment ${shipment?.tracking_no || shipmentId}`,
      is_read: false,
      created_at: new Date().toISOString(),
    });
  }

  saveDb();
  return newTicket;
}

export function updateTicketStatus(ticketId: string, status: string) {
  const db = getDb();
  const ticket = db.shipment_tickets.find(t => t.id === ticketId);
  if (!ticket) return null;
  ticket.status = status;
  saveDb();
  return ticket;
}

export function convertMessageToTicket(shipmentId: string, messageContent: string, createdBy: string) {
  return createTicket(shipmentId, {
    title: messageContent.substring(0, 80),
    description: messageContent,
    priority: 'Medium',
    created_by: createdBy,
  });
}
