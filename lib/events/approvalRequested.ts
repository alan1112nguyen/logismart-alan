import { createNotification } from '../services/notificationService';

export function notifyApprovalRequested(input: {
  approverId: string;
  title: string;
  requesterName: string;
  shipmentTrackingNo: string;
}) {
  createNotification({
    user_id: input.approverId,
    type: 'approval_requested',
    title: 'Approval Requested',
    content: `${input.requesterName} requires your approval: "${input.title}" in shipment ${input.shipmentTrackingNo}`,
  });
}
