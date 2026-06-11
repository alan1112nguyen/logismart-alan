import { getDb, saveDb } from '../db/index';
import { notifyApprovalRequested } from '../events/approvalRequested';

export function getApprovalsForShipment(shipmentId: string) {
  const db = getDb();
  return db.shipment_approvals.filter(a => a.shipment_id === shipmentId).map(a => {
    const requester = db.profiles.find(u => u.id === a.requester_id);
    const approver = db.profiles.find(u => u.id === a.approver_id);
    return { ...a, requester_name: requester?.name, approver_name: approver?.name || null };
  });
}

export function createApproval(shipmentId: string, input: {
  title: string;
  requester_id: string;
  approver_id?: string;
  description?: string;
}) {
  const db = getDb();
  const newApproval = {
    id: `app-${Date.now()}`,
    shipment_id: shipmentId,
    title: input.title,
    status: 'Pending',
    requester_id: input.requester_id,
    approver_id: input.approver_id || null,
    comments: null,
    created_at: new Date().toISOString(),
  };
  db.shipment_approvals.push(newApproval);

  if (input.approver_id) {
    const shipment = db.shipments.find(s => s.id === shipmentId);
    const requester = db.profiles.find(u => u.id === input.requester_id);
    notifyApprovalRequested({
      approverId: input.approver_id,
      title: input.title,
      requesterName: requester?.name || 'Someone',
      shipmentTrackingNo: shipment?.tracking_no || shipmentId,
    });
  }

  saveDb();
  return newApproval;
}

export function decideApproval(approvalId: string, input: {
  action: 'approve' | 'reject';
  approver_id: string;
  comments?: string;
}) {
  const db = getDb();
  const approval = db.shipment_approvals.find(a => a.id === approvalId);
  if (!approval) return null;

  approval.status = input.action === 'approve' ? 'Approved' : 'Rejected';
  approval.approver_id = input.approver_id;
  approval.comments = input.comments || null;

  const approver = db.profiles.find(u => u.id === input.approver_id);
  db.notifications.push({
    id: `notif-${Date.now()}`,
    user_id: approval.requester_id,
    type: 'approval_decision',
    title: `Approval ${approval.status}`,
    content: `${approver?.name || 'Someone'} ${approval.status.toLowerCase()} your request: "${approval.title}"`,
    is_read: false,
    created_at: new Date().toISOString(),
  });

  saveDb();
  return approval;
}
