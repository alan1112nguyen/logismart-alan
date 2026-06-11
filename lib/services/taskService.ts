import { getDb, saveDb } from '../db/index';
import { notifyTaskAssigned } from '../events/taskAssigned';

export function getTasksForShipment(shipmentId: string) {
  const db = getDb();
  return db.shipment_tasks.filter(t => t.shipment_id === shipmentId).map(t => {
    const assignee = db.profiles.find(u => u.id === t.assignee_id);
    return { ...t, assignee_name: assignee?.name || null };
  });
}

export function createTask(shipmentId: string, input: {
  title: string;
  assignee_id?: string;
  due_date?: string;
  priority?: string;
  creator_id?: string;
}) {
  const db = getDb();
  const newTask = {
    id: `task-${Date.now()}`,
    shipment_id: shipmentId,
    title: input.title,
    assignee_id: input.assignee_id || null,
    status: 'Pending',
    priority: input.priority || 'Medium',
    due_date: input.due_date || new Date(Date.now() + 3 * 86400000).toISOString(),
    created_at: new Date().toISOString(),
  };
  db.shipment_tasks.push(newTask);

  if (input.assignee_id && input.assignee_id !== input.creator_id) {
    const shipment = db.shipments.find(s => s.id === shipmentId);
    notifyTaskAssigned({ taskTitle: input.title, assigneeId: input.assignee_id, shipmentTrackingNo: shipment?.tracking_no || shipmentId });
  }

  saveDb();
  return newTask;
}

export function updateTask(taskId: string, updates: { status?: string; priority?: string; assignee_id?: string }) {
  const db = getDb();
  const task = db.shipment_tasks.find(t => t.id === taskId);
  if (!task) return null;
  Object.assign(task, updates);
  saveDb();
  return task;
}
