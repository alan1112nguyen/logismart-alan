// LogiSmart — Database Layer
// Re-exports from types + seed logic

export * from './types';

import fs from 'fs';
import path from 'path';
import type { DatabaseState, ShipmentMilestone, Profile, Customer, Shipment, ShipmentParticipant, ShipmentDocument, ShipmentTask, ShipmentApproval, ShipmentPayment, ShipmentTicket, ShipmentChat, Notification, AuditLog } from './types';

const DB_FILE = process.env.VERCEL
  ? path.join('/tmp', 'db.json')
  : path.join(process.cwd(), 'db.json');

let dbState: DatabaseState | null = null;

export function getDb(): DatabaseState {
  if (dbState) return dbState;

  if (fs.existsSync(DB_FILE)) {
    try {
      dbState = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as DatabaseState;
      return dbState;
    } catch {
      console.warn('DB parse failed — seeding fresh database');
    }
  }

  // ─── Seed data ───────────────────────────────────────────────
  const tenants = [
    { id: 'tenant-1', company_name: 'ABC Logistics Group', subscription_plan: 'Enterprise', status: 'Active', created_at: new Date().toISOString() },
  ];

  const customers: Customer[] = [
    { id: 'cust-1', tenant_id: 'tenant-1', company_name: 'Samsung Electronics Vietnam', customer_type: 'Shipper', avg_doc_correction_rate: 12.5, avg_approval_delay_hours: 4.2, avg_shipment_cycle_days: 14.5, created_at: new Date().toISOString() },
    { id: 'cust-2', tenant_id: 'tenant-1', company_name: 'Nike Footwear Vietnam', customer_type: 'Shipper', avg_doc_correction_rate: 8.3, avg_approval_delay_hours: 2.1, avg_shipment_cycle_days: 12.0, created_at: new Date().toISOString() },
    { id: 'cust-3', tenant_id: 'tenant-1', company_name: 'Panasonic Appliances VN', customer_type: 'Consignee', avg_doc_correction_rate: 15.0, avg_approval_delay_hours: 6.8, avg_shipment_cycle_days: 18.2, created_at: new Date().toISOString() },
  ];

  const profiles: Profile[] = [
    { id: 'user-1', tenant_id: 'tenant-1', customer_id: null, email: 'admin@abclogistics.com', name: 'Alex Mercer', role: 'Admin', avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', created_at: new Date().toISOString() },
    { id: 'user-2', tenant_id: 'tenant-1', customer_id: null, email: 'sales@abclogistics.com', name: 'David Chen', role: 'Sales', avatar_url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', created_at: new Date().toISOString() },
    { id: 'user-3', tenant_id: 'tenant-1', customer_id: null, email: 'docs@abclogistics.com', name: 'Elena Rostova', role: 'Doc', avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', created_at: new Date().toISOString() },
    { id: 'user-4', tenant_id: 'tenant-1', customer_id: null, email: 'ops@abclogistics.com', name: 'Marcus Aurelius', role: 'Ops', avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', created_at: new Date().toISOString() },
    { id: 'user-5', tenant_id: 'tenant-1', customer_id: null, email: 'finance@abclogistics.com', name: 'Sophie Dubois', role: 'Accounting', avatar_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', created_at: new Date().toISOString() },
    { id: 'user-6', tenant_id: 'tenant-1', customer_id: null, email: 'manager@abclogistics.com', name: 'Sarah Jenkins', role: 'Manager', avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', created_at: new Date().toISOString() },
    { id: 'user-7', tenant_id: null, customer_id: 'cust-1', email: 'logistics@samsung.com', name: 'Nguyen Minh Tri', role: 'Shipper', avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', created_at: new Date().toISOString() },
    { id: 'user-8', tenant_id: null, customer_id: 'cust-2', email: 'import@nike.com', name: 'Tran Thanh Hang', role: 'Shipper', avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', created_at: new Date().toISOString() },
    { id: 'user-9', tenant_id: null, customer_id: 'cust-3', email: 'purchase@panasonic.com', name: 'Takeshi Sato', role: 'Consignee', avatar_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', created_at: new Date().toISOString() },
  ];

  const required_document_types = [
    { id: 'req-fcl-si', shipment_type: 'FCL Export Template', document_code: 'SI', is_required: true },
    { id: 'req-fcl-ci', shipment_type: 'FCL Export Template', document_code: 'CI', is_required: true },
    { id: 'req-fcl-pl', shipment_type: 'FCL Export Template', document_code: 'PL', is_required: true },
    { id: 'req-fcl-bl', shipment_type: 'FCL Export Template', document_code: 'BL', is_required: true },
    { id: 'req-fcl-co', shipment_type: 'FCL Export Template', document_code: 'CO', is_required: true },
    { id: 'req-air-si', shipment_type: 'Air Export Template', document_code: 'SI', is_required: true },
    { id: 'req-air-ci', shipment_type: 'Air Export Template', document_code: 'CI', is_required: true },
    { id: 'req-air-pl', shipment_type: 'Air Export Template', document_code: 'PL', is_required: true },
  ];

  const shipment_templates = [
    {
      id: 'temp-fcl',
      name: 'FCL Export Template',
      description: 'Standard workflow for Full Container Load Ocean Exports.',
      prefilled_tasks: [
        { title: 'Review Shipping Instructions', priority: 'High', durationDays: 1 },
        { title: 'Request Carrier Booking Confirmation', priority: 'High', durationDays: 2 },
        { title: 'Prepare Customs Declaration Form', priority: 'Medium', durationDays: 3 },
        { title: 'Coordinate Container Haulage to Port', priority: 'Medium', durationDays: 4 },
        { title: 'Submit Verified Gross Mass (VGM)', priority: 'High', durationDays: 3 },
        { title: 'Verify Bill of Lading Draft', priority: 'High', durationDays: 5 },
      ],
      prefilled_milestones: ['Booking Confirmed', 'SI Submitted', 'SI Approved', 'Cargo Ready', 'Customs Cleared', 'Container Loaded', 'Vessel Departed', 'Transshipment', 'Arrived Destination', 'Delivered', 'Closed'],
      prefilled_documents: ['SI', 'CI', 'PL', 'BL', 'CO'],
      prefilled_approvals: [{ title: 'Customs Clear Sign-off' }, { title: 'Ocean Freight Payment Approval' }],
    },
    {
      id: 'temp-air',
      name: 'Air Export Template',
      description: 'Time-critical air freight export routing.',
      prefilled_tasks: [
        { title: 'Verify Hazardous Material Certificate', priority: 'High', durationDays: 1 },
        { title: 'Confirm Cargo Dimensions and Weight', priority: 'High', durationDays: 1 },
        { title: 'Submit Air Waybill details', priority: 'High', durationDays: 2 },
        { title: 'Coordinate Airport Warehouse Drop-off', priority: 'Medium', durationDays: 3 },
      ],
      prefilled_milestones: ['Booking Confirmed', 'Cargo Ready', 'Customs Cleared', 'Cargo Loaded', 'Vessel Departed', 'Arrived Destination', 'Delivered', 'Closed'],
      prefilled_documents: ['SI', 'CI', 'PL', 'AWB'],
      prefilled_approvals: [{ title: 'Air Freight Cost Approval' }],
    },
  ];

  const template_workflows = [
    { id: 'wf-1', template_id: 'temp-fcl', stage_name: 'Booking', sequence_number: 1, required_actions: ['Check Space Availability', 'Secure Booking Ref'] },
    { id: 'wf-2', template_id: 'temp-fcl', stage_name: 'Documentation', sequence_number: 2, required_actions: ['Collect SI', 'Upload CI & PL', 'Draft BL'] },
    { id: 'wf-3', template_id: 'temp-fcl', stage_name: 'Customs Clearance', sequence_number: 3, required_actions: ['Declare VNACCS', 'Obtain Green Custom Slip'] },
    { id: 'wf-4', template_id: 'temp-fcl', stage_name: 'Transit', sequence_number: 4, required_actions: ['Container Load Confirmation', 'Track Vessel Departed'] },
  ];

  const shipments: Shipment[] = [
    { id: 'shp-1', tenant_id: 'tenant-1', customer_id: 'cust-1', template_id: 'temp-fcl', tracking_no: 'LOGI-2026-9081', booking_ref: 'MSK77890123', status: 'Customs Cleared', health_score: 'Yellow', health_score_value: 80, origin: 'Haiphong Port, Vietnam (VNHPH)', destination: 'Port of Long Beach, USA (USLGB)', etd: '2026-06-18T10:00:00Z', eta: '2026-07-02T18:00:00Z', carrier: 'Maersk Line', vessel: 'Majestic Maersk', voyage: '2605E', created_at: new Date(Date.now() - 5 * 86400000).toISOString() },
    { id: 'shp-2', tenant_id: 'tenant-1', customer_id: 'cust-2', template_id: 'temp-fcl', tracking_no: 'LOGI-2026-1049', booking_ref: 'MSC44590214', status: 'Container Loaded', health_score: 'Green', health_score_value: 100, origin: 'Cat Lai Port, Ho Chi Minh, Vietnam (VNCLI)', destination: 'Hamburg Port, Germany (DEHAM)', etd: '2026-06-15T06:00:00Z', eta: '2026-07-15T12:00:00Z', carrier: 'MSC', vessel: 'MSC Irina', voyage: 'N321A', created_at: new Date(Date.now() - 3 * 86400000).toISOString() },
    { id: 'shp-3', tenant_id: 'tenant-1', customer_id: 'cust-1', template_id: 'temp-fcl', tracking_no: 'LOGI-2026-0092', booking_ref: 'ONE00289134', status: 'Booking Confirmed', health_score: 'Red', health_score_value: 45, origin: 'Vung Tau Port, Vietnam (VNVUT)', destination: 'Tokyo Port, Japan (TYO)', etd: '2026-06-25T14:00:00Z', eta: '2026-07-04T08:00:00Z', carrier: 'Ocean Network Express (ONE)', vessel: 'ONE Triumph', voyage: 'O089W', created_at: new Date(Date.now() - 12 * 3600000).toISOString() },
  ];

  const shipment_participants: ShipmentParticipant[] = [
    { id: 'part-1', shipment_id: 'shp-1', user_id: 'user-3', role: 'Documentation Coordinator' },
    { id: 'part-2', shipment_id: 'shp-1', user_id: 'user-4', role: 'Assigned Operations Operator' },
    { id: 'part-3', shipment_id: 'shp-1', user_id: 'user-5', role: 'Finance Auditor' },
    { id: 'part-4', shipment_id: 'shp-1', user_id: 'user-7', role: 'Customer Operations Specialist' },
    { id: 'part-5', shipment_id: 'shp-2', user_id: 'user-3', role: 'Documentation Coordinator' },
    { id: 'part-6', shipment_id: 'shp-2', user_id: 'user-8', role: 'Nike Supply Chain Rep' },
    { id: 'part-7', shipment_id: 'shp-3', user_id: 'user-4', role: 'Operations Lead' },
    { id: 'part-8', shipment_id: 'shp-3', user_id: 'user-7', role: 'Customer Operations Specialist' },
  ];

  const shipment_tags = [
    { id: 'tag-1', shipment_id: 'shp-1', tag_name: 'VIP' },
    { id: 'tag-2', shipment_id: 'shp-1', tag_name: 'Electronics' },
    { id: 'tag-3', shipment_id: 'shp-2', tag_name: 'Urgent' },
    { id: 'tag-4', shipment_id: 'shp-3', tag_name: 'Delayed Space' },
  ];

  const saved_filters = [
    { id: 'sf-1', user_id: 'user-1', filter_name: 'Critical / Red Health Shipments', filter_criteria: { health_score: 'Red' } },
    { id: 'sf-2', user_id: 'user-3', filter_name: 'My Pending Documentation Rooms', filter_criteria: { role: 'Documentation Coordinator', status: 'SI Submitted' } },
  ];

  // ─── Milestones ───────────────────────────────────────────────
  const milestoneNames = ['Booking Confirmed', 'SI Submitted', 'SI Approved', 'Cargo Ready', 'Customs Cleared', 'Container Loaded', 'Vessel Departed', 'Transshipment', 'Arrived Destination', 'Delivered', 'Closed'];
  const shipment_milestones: ShipmentMilestone[] = [];

  function addMilestones(shipmentId: string, currentMilestone: string) {
    let active = true;
    milestoneNames.forEach((name, idx) => {
      const isCompleted = active;
      shipment_milestones.push({ id: `ms-${shipmentId}-${idx}`, shipment_id: shipmentId, name, status: isCompleted ? 'Completed' : 'Pending', completed_at: isCompleted ? new Date(Date.now() - (10 - idx) * 86400000).toISOString() : null, sequence_number: idx + 1, updated_at: new Date().toISOString() });
      if (name === currentMilestone) active = false;
    });
  }
  addMilestones('shp-1', 'Customs Cleared');
  addMilestones('shp-2', 'Container Loaded');
  addMilestones('shp-3', 'Booking Confirmed');

  const shipment_documents: ShipmentDocument[] = [
    { id: 'doc-1', shipment_id: 'shp-1', parent_id: null, name: 'Shipping_Instructions_Samsung_v1.pdf', document_code: 'SI', version: 1, file_url: '/uploads/si-samsung-v1.pdf', status: 'Verified', extracted_data: { shipper: 'Samsung Electronics Vietnam', consignee: 'Samsung USA LLC', cargo_desc: 'Microchips & Panels', total_weight: '12,400 kg', total_cartons: 420 }, discrepancies: [], created_by: 'user-7', created_at: new Date(Date.now() - 4 * 86400000).toISOString() },
    { id: 'doc-2', shipment_id: 'shp-1', parent_id: null, name: 'Commercial_Invoice_Samsung_v1.pdf', document_code: 'CI', version: 1, file_url: '/uploads/ci-samsung-v1.pdf', status: 'Verified', extracted_data: { invoice_number: 'INV-SAM-99081', currency: 'USD', total_value: '354,200.00' }, discrepancies: [], created_by: 'user-7', created_at: new Date(Date.now() - 4 * 86400000).toISOString() },
    { id: 'doc-3', shipment_id: 'shp-1', parent_id: null, name: 'Packing_List_Samsung_v1.pdf', document_code: 'PL', version: 1, file_url: '/uploads/pl-samsung-v1.pdf', status: 'Verified', extracted_data: { net_weight: '12,400 kg', gross_weight: '12,900 kg', total_packages: '420 packages' }, discrepancies: [], created_by: 'user-7', created_at: new Date(Date.now() - 4 * 86400000).toISOString() },
    { id: 'doc-4', shipment_id: 'shp-1', parent_id: null, name: 'Bill_of_Lading_Draft_Maersk_v1.pdf', document_code: 'BL', version: 1, file_url: '/uploads/bl-maersk-v1.pdf', status: 'Discrepancy', extracted_data: { carrier: 'Maersk Line', bl_number: 'MSK77890123', shipper: 'Samsung Electronics Vietnam Ltd', gross_weight: '12,200 kg' }, discrepancies: [{ field: 'gross_weight', severity: 'High', message: 'Weight mismatch! BL shows 12,200 kg but PL shows 12,900 kg (700 kg discrepancy).' }], created_by: 'user-3', created_at: new Date(Date.now() - 86400000).toISOString() },
  ];

  const shipment_tasks: ShipmentTask[] = [
    { id: 'task-1', shipment_id: 'shp-1', title: 'Submit Shipping Instructions', assignee_id: 'user-7', status: 'Completed', priority: 'High', due_date: new Date(Date.now() - 3 * 86400000).toISOString(), created_at: new Date().toISOString() },
    { id: 'task-2', shipment_id: 'shp-1', title: 'Upload Commercial Invoice & Packing List', assignee_id: 'user-7', status: 'Completed', priority: 'High', due_date: new Date(Date.now() - 3 * 86400000).toISOString(), created_at: new Date().toISOString() },
    { id: 'task-3', shipment_id: 'shp-1', title: 'Approve Booking Draft', assignee_id: 'user-3', status: 'Completed', priority: 'High', due_date: new Date(Date.now() - 2 * 86400000).toISOString(), created_at: new Date().toISOString() },
    { id: 'task-4', shipment_id: 'shp-1', title: 'Resolve Bill of Lading weight discrepancy', assignee_id: 'user-3', status: 'Pending', priority: 'High', due_date: new Date(Date.now() + 2 * 86400000).toISOString(), created_at: new Date().toISOString() },
    { id: 'task-5', shipment_id: 'shp-1', title: 'Clear Customs Declaration Form', assignee_id: 'user-4', status: 'Completed', priority: 'Medium', due_date: new Date(Date.now() - 12 * 3600000).toISOString(), created_at: new Date().toISOString() },
    { id: 'task-6', shipment_id: 'shp-1', title: 'Approve Vendor Haulage Invoice', assignee_id: 'user-5', status: 'Pending', priority: 'Medium', due_date: new Date(Date.now() - 86400000).toISOString(), created_at: new Date().toISOString() },
  ];

  const shipment_approvals: ShipmentApproval[] = [
    { id: 'app-1', shipment_id: 'shp-1', title: 'Customs declaration VNACCS sign-off', status: 'Approved', requester_id: 'user-4', approver_id: 'user-1', comments: 'All custom duties verified. Approved to clear.', created_at: new Date(Date.now() - 86400000).toISOString() },
    { id: 'app-2', shipment_id: 'shp-1', title: 'Ocean Freight Payment Gate Release', status: 'Pending', requester_id: 'user-5', approver_id: 'user-6', comments: null, created_at: new Date(Date.now() - 12 * 3600000).toISOString() },
  ];

  const shipment_payments: ShipmentPayment[] = [
    { id: 'pm-1', shipment_id: 'shp-1', description: 'Ocean Freight Cargo charges (Standard FCL)', amount: 4800, payment_type: 'Receivable', status: 'Paid', due_date: new Date(Date.now() - 86400000).toISOString(), proof_url: '/uploads/receipt-pm-1.jpg', created_at: new Date().toISOString() },
    { id: 'pm-2', shipment_id: 'shp-1', description: 'Vessel Carrier Booking Charge (Maersk Line)', amount: 3200, payment_type: 'Payable', status: 'Pending', due_date: new Date(Date.now() + 5 * 86400000).toISOString(), proof_url: null, created_at: new Date().toISOString() },
    { id: 'pm-3', shipment_id: 'shp-1', description: 'Port Handling & Terminal THC charges', amount: 450, payment_type: 'Payable', status: 'Paid', due_date: new Date(Date.now() - 2 * 86400000).toISOString(), proof_url: '/uploads/receipt-pm-3.jpg', created_at: new Date().toISOString() },
    { id: 'pm-4', shipment_id: 'shp-1', description: 'Customs brokerage clearance service fee', amount: 250, payment_type: 'Payable', status: 'Paid', due_date: new Date(Date.now() - 12 * 3600000).toISOString(), proof_url: '/uploads/receipt-pm-4.jpg', created_at: new Date().toISOString() },
  ];

  const shipment_tickets: ShipmentTicket[] = [
    { id: 'tik-1', shipment_id: 'shp-1', title: 'BL Weight Discrepancy correction', description: 'Vessel BL shows 12,200 kg gross weight, which does not reconcile with Packing List (12,900 kg). Need client or warehouse verification.', status: 'Open', priority: 'High', assigned_to: 'user-3', created_by: 'user-3', created_at: new Date(Date.now() - 12 * 3600000).toISOString() },
  ];

  const shipment_chats: ShipmentChat[] = [
    { id: 'ch-1', shipment_id: 'shp-1', sender_id: 'user-7', content: 'Hi Team, we have submitted the Packing List and Invoice. Please review and secure the BL.', converted_to_type: null, converted_item_id: null, created_at: new Date(Date.now() - 3 * 86400000).toISOString() },
    { id: 'ch-2', shipment_id: 'shp-1', sender_id: 'user-3', content: 'Hello Tri, I have uploaded the draft BL from Maersk. However, our AI agent has highlighted a gross weight discrepancy between BL and PL.', converted_to_type: null, converted_item_id: null, created_at: new Date(Date.now() - 86400000).toISOString() },
    { id: 'ch-3', shipment_id: 'shp-1', sender_id: 'user-3', content: 'Please revise BL consignee. Check if the weight should be corrected to 12,900 kg per the Packing List.', converted_to_type: null, converted_item_id: null, created_at: new Date(Date.now() - 23 * 3600000).toISOString() },
  ];

  const notifications: Notification[] = [
    { id: 'not-1', user_id: 'user-3', type: 'task_assignment', title: 'New Task Assigned', content: 'You have been assigned to resolve the Bill of Lading weight discrepancy.', is_read: false, created_at: new Date().toISOString() },
    { id: 'not-2', user_id: 'user-6', type: 'approval_request', title: 'Approval Requested', content: 'Sophie Dubois requested payment gate release sign-off for LOGI-2026-9081.', is_read: false, created_at: new Date().toISOString() },
  ];

  const audit_logs: AuditLog[] = [
    { id: 'al-1', entity_type: 'document', entity_id: 'doc-4', action: 'created', old_value: null, new_value: { name: 'Bill_of_Lading_Draft_Maersk_v1.pdf', status: 'Discrepancy' }, performed_by: 'user-3', created_at: new Date(Date.now() - 86400000).toISOString() },
    { id: 'al-2', entity_type: 'approval', entity_id: 'app-1', action: 'status_changed', old_value: { status: 'Pending' }, new_value: { status: 'Approved' }, performed_by: 'user-1', created_at: new Date(Date.now() - 12 * 3600000).toISOString() },
  ];

  dbState = {
    tenants,
    customers,
    profiles,
    required_document_types,
    shipment_templates,
    template_workflows,
    shipments,
    shipment_participants,
    shipment_tags,
    saved_filters,
    shipment_milestones,
    shipment_documents,
    shipment_document_versions: [],
    shipment_tasks,
    shipment_approvals,
    shipment_payments,
    shipment_tickets,
    shipment_chats,
    notifications,
    audit_logs,
    container_tracking: [],
    edi_messages: [],
  };

  saveDb();
  return dbState;
}

export function saveDb(): void {
  if (!dbState) return;
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), 'utf8');
  } catch (e: unknown) {
    console.warn('Failed to write db.json (expected in Vercel read-only FS):', (e as Error).message);
  }
}
