// Shipment Service — business logic for shipment CRUD + health scoring
import { getDb, saveDb } from '../db/index';
import { calculateHealthScore } from '../ai/healthScore';
import type { Shipment } from '../db/types';

export interface CreateShipmentInput {
  tenant_id: string;
  customer_id: string;
  template_id?: string;
  tracking_no: string;
  origin: string;
  destination: string;
  carrier?: string;
  creator_id?: string;
}

export function listShipments(opts: {
  userId?: string;
  search?: string;
  filter?: string;
  customerId?: string;
}) {
  const db = getDb();
  const user = opts.userId ? db.profiles.find(u => u.id === opts.userId) : null;
  let shipments = [...db.shipments];

  // Tenant isolation — customers only see their own
  if (user?.customer_id) {
    shipments = shipments.filter(s => s.customer_id === user.customer_id);
  } else if (opts.customerId && opts.customerId !== 'All') {
    shipments = shipments.filter(s => s.customer_id === opts.customerId);
  }

  // Search
  if (opts.search) {
    const q = opts.search.toLowerCase();
    shipments = shipments.filter(s =>
      s.tracking_no.toLowerCase().includes(q) ||
      s.booking_ref.toLowerCase().includes(q) ||
      s.origin.toLowerCase().includes(q) ||
      s.destination.toLowerCase().includes(q)
    );
  }

  // Filters
  if (opts.filter === 'Delayed') {
    shipments = shipments.filter(s => s.health_score === 'Red');
  } else if (opts.filter === 'My Tasks' && user) {
    const ids = new Set(
      db.shipment_tasks
        .filter(t => t.assignee_id === user.id && t.status === 'Pending')
        .map(t => t.shipment_id)
    );
    shipments = shipments.filter(s => ids.has(s.id));
  }

  // Enrich with live health scores and tags
  return shipments.map(s => {
    const hs = calculateHealthScore(s.id, db);
    const customer = db.customers.find(c => c.id === s.customer_id);
    const tags = db.shipment_tags.filter(t => t.shipment_id === s.id).map(t => t.tag_name);
    return { ...s, health_score: hs.score, health_score_value: hs.value, customer_name: customer?.company_name, tags };
  });
}

export function getShipmentById(id: string) {
  const db = getDb();
  const shipment = db.shipments.find(s => s.id === id);
  if (!shipment) return null;

  const hs = calculateHealthScore(id, db);
  const customer = db.customers.find(c => c.id === shipment.customer_id);
  const template = db.shipment_templates.find(t => t.id === shipment.template_id);
  const milestones = db.shipment_milestones.filter(m => m.shipment_id === id).sort((a, b) => a.sequence_number - b.sequence_number);
  const tasks = db.shipment_tasks.filter(t => t.shipment_id === id);
  const documents = db.shipment_documents.filter(d => d.shipment_id === id);
  const messages = db.shipment_chats.filter(m => m.shipment_id === id);
  const approvals = db.shipment_approvals.filter(a => a.shipment_id === id);
  const payments = db.shipment_payments.filter(p => p.shipment_id === id);
  const participants = db.shipment_participants.filter(p => p.shipment_id === id);
  const tickets = db.shipment_tickets.filter(t => t.shipment_id === id);
  const tags = db.shipment_tags.filter(t => t.shipment_id === id).map(t => t.tag_name);

  // Enrich messages with author names
  const enrichedMessages = messages.map(m => {
    const author = db.profiles.find(u => u.id === m.sender_id);
    return { ...m, author_name: author?.name || 'Unknown', author_avatar: author?.avatar_url || null };
  });
  // Enrich tasks with assignee names
  const enrichedTasks = tasks.map(t => {
    const assignee = db.profiles.find(u => u.id === t.assignee_id);
    return { ...t, assignee_name: assignee?.name || null };
  });

  return {
    ...shipment,
    health_score: hs.score,
    health_score_value: hs.value,
    health_score_reasons: hs.reasons,
    customer,
    template,
    milestones,
    tasks: enrichedTasks,
    documents,
    messages: enrichedMessages,
    approvals,
    payments,
    participants,
    tickets,
    tags,
  };
}

export function createShipment(input: CreateShipmentInput): Shipment {
  const db = getDb();
  const newId = `shp-${Date.now()}`;
  const template = input.template_id
    ? db.shipment_templates.find(t => t.id === input.template_id)
    : null;

  const newShipment: Shipment = {
    id: newId,
    tenant_id: input.tenant_id,
    customer_id: input.customer_id,
    template_id: input.template_id || null,
    tracking_no: input.tracking_no,
    booking_ref: `BK-${Date.now().toString().slice(-6)}`,
    status: template?.prefilled_milestones?.[0] || 'Booking Confirmed',
    health_score: 'Yellow',
    health_score_value: 70,
    origin: input.origin,
    destination: input.destination,
    etd: new Date(Date.now() + 5 * 86400000).toISOString(),
    eta: new Date(Date.now() + 20 * 86400000).toISOString(),
    carrier: input.carrier || 'TBA',
    vessel: 'TBA',
    voyage: 'TBA',
    created_at: new Date().toISOString(),
  };

  db.shipments.push(newShipment);

  if (template) {
    template.prefilled_tasks?.forEach((t: any, i: number) => {
      db.shipment_tasks.push({ id: `task-${newId}-${i}`, shipment_id: newId, title: t.title, assignee_id: input.creator_id || null, status: 'Pending', priority: t.priority, due_date: new Date(Date.now() + (t.durationDays || 3) * 86400000).toISOString(), created_at: new Date().toISOString() });
    });
    template.prefilled_milestones?.forEach((name: string, i: number) => {
      db.shipment_milestones.push({ id: `ms-${newId}-${i}`, shipment_id: newId, name, status: i === 0 ? 'Completed' : 'Pending', completed_at: i === 0 ? new Date().toISOString() : null, sequence_number: i + 1, updated_at: new Date().toISOString() });
    });
    template.prefilled_approvals?.forEach((a: any, i: number) => {
      db.shipment_approvals.push({ id: `app-${newId}-${i}`, shipment_id: newId, title: a.title, status: 'Pending', requester_id: input.creator_id || 'user-1', approver_id: null, comments: null, created_at: new Date().toISOString() });
    });
  }

  db.shipment_participants.push({ id: `part-${newId}`, shipment_id: newId, user_id: input.creator_id || 'user-1', role: 'Initiator / Owner' });
  db.audit_logs.push({ id: `al-${Date.now()}`, entity_type: 'shipment', entity_id: newId, action: 'created', old_value: null, new_value: newShipment, performed_by: input.creator_id || 'user-1', created_at: new Date().toISOString() });

  saveDb();
  return newShipment;
}

export function updateShipment(id: string, updates: Partial<Shipment> & { updated_by?: string }) {
  const db = getDb();
  const idx = db.shipments.findIndex(s => s.id === id);
  if (idx === -1) return null;
  const old = { ...db.shipments[idx] };
  db.shipments[idx] = { ...db.shipments[idx], ...updates };
  db.audit_logs.push({ id: `al-${Date.now()}`, entity_type: 'shipment', entity_id: id, action: 'updated', old_value: old, new_value: db.shipments[idx], performed_by: updates.updated_by || 'user-1', created_at: new Date().toISOString() });
  saveDb();
  return db.shipments[idx];
}

export function getDashboardStats() {
  const db = getDb();
  const shipments = db.shipments;
  return {
    total: shipments.length,
    green: shipments.filter(s => s.health_score === 'Green').length,
    yellow: shipments.filter(s => s.health_score === 'Yellow').length,
    red: shipments.filter(s => s.health_score === 'Red').length,
    pendingTasks: db.shipment_tasks.filter(t => t.status === 'Pending').length,
    pendingApprovals: db.shipment_approvals.filter(a => a.status === 'Pending').length,
    pendingPayments: db.shipment_payments.filter(p => p.status === 'Pending').length,
  };
}
