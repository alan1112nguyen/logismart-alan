import { createNotification } from '../services/notificationService';

export function notifyTaskAssigned(input: {
  taskTitle: string;
  assigneeId: string;
  shipmentTrackingNo: string;
}) {
  createNotification({
    user_id: input.assigneeId,
    type: 'task_assigned',
    title: 'Task Assigned To You',
    content: `Task "${input.taskTitle}" has been assigned to you in shipment ${input.shipmentTrackingNo}`,
  });
}
