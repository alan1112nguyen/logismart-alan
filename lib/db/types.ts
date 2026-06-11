// LogiSmart — TypeScript type definitions
// All database entity interfaces

export interface Tenant {
  id: string;
  company_name: string;
  subscription_plan: string;
  status: string;
  created_at: string;
}

export interface Profile {
  id: string;
  tenant_id: string | null;
  customer_id: string | null;
  email: string;
  name: string;
  role: string;
  avatar_url: string;
  created_at: string;
}

export interface Customer {
  id: string;
  tenant_id: string;
  company_name: string;
  customer_type: string;
  avg_doc_correction_rate: number;
  avg_approval_delay_hours: number;
  avg_shipment_cycle_days: number;
  created_at: string;
}

export interface ShipmentTemplate {
  id: string;
  name: string;
  description: string;
  prefilled_tasks: { title: string; priority: string; durationDays: number }[];
  prefilled_milestones: string[];
  prefilled_documents: string[];
  prefilled_approvals: { title: string }[];
}

export interface TemplateWorkflow {
  id: string;
  template_id: string;
  stage_name: string;
  sequence_number: number;
  required_actions: string[];
}

export interface Shipment {
  id: string;
  tenant_id: string;
  customer_id: string;
  template_id: string | null;
  tracking_no: string;
  booking_ref: string;
  status: string;
  health_score: string;
  health_score_value: number;
  origin: string;
  destination: string;
  etd: string;
  eta: string;
  carrier: string;
  vessel: string;
  voyage: string;
  created_at: string;
}

export interface ShipmentParticipant {
  id: string;
  shipment_id: string;
  user_id: string;
  role: string;
}

export interface ShipmentTag {
  id: string;
  shipment_id: string;
  tag_name: string;
}

export interface SavedFilter {
  id: string;
  user_id: string;
  filter_name: string;
  filter_criteria: Record<string, string>;
}

export interface ShipmentMilestone {
  id: string;
  shipment_id: string;
  name: string;
  status: string;
  completed_at: string | null;
  sequence_number: number;
  updated_at: string;
}

export interface ShipmentDocument {
  id: string;
  shipment_id: string;
  parent_id: string | null;
  name: string;
  document_code: string;
  version: number;
  file_url: string;
  status: string;
  extracted_data: Record<string, string | number>;
  discrepancies: { field: string; severity: string; message: string }[];
  created_by: string;
  created_at: string;
}

export interface ShipmentTask {
  id: string;
  shipment_id: string;
  title: string;
  assignee_id: string | null;
  status: string;
  priority: string;
  due_date: string;
  created_at: string;
}

export interface ShipmentApproval {
  id: string;
  shipment_id: string;
  title: string;
  status: string;
  requester_id: string;
  approver_id: string | null;
  comments: string | null;
  created_at: string;
}

export interface ShipmentPayment {
  id: string;
  shipment_id: string;
  description: string;
  amount: number;
  payment_type: string;
  status: string;
  due_date: string;
  proof_url: string | null;
  created_at: string;
}

export interface ShipmentTicket {
  id: string;
  shipment_id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  assigned_to: string;
  created_by: string;
  created_at: string;
}

export interface ShipmentChat {
  id: string;
  shipment_id: string;
  sender_id: string;
  content: string;
  converted_to_type: string | null;
  converted_item_id: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface AuditLog {
  id: string;
  entity_type: string;
  entity_id: string;
  action: string;
  old_value: unknown;
  new_value: unknown;
  performed_by: string;
  created_at: string;
}

export interface RequiredDocumentType {
  id: string;
  shipment_type: string;
  document_code: string;
  is_required: boolean;
}

export interface DatabaseState {
  tenants: Tenant[];
  customers: Customer[];
  profiles: Profile[];
  required_document_types: RequiredDocumentType[];
  shipment_templates: ShipmentTemplate[];
  template_workflows: TemplateWorkflow[];
  shipments: Shipment[];
  shipment_participants: ShipmentParticipant[];
  shipment_tags: ShipmentTag[];
  saved_filters: SavedFilter[];
  shipment_milestones: ShipmentMilestone[];
  shipment_documents: ShipmentDocument[];
  shipment_document_versions: unknown[];
  shipment_tasks: ShipmentTask[];
  shipment_approvals: ShipmentApproval[];
  shipment_payments: ShipmentPayment[];
  shipment_tickets: ShipmentTicket[];
  shipment_chats: ShipmentChat[];
  notifications: Notification[];
  audit_logs: AuditLog[];
  container_tracking: unknown[];
  edi_messages: unknown[];
}
