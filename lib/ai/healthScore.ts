// LogiSmart AI — Health Score Calculator
// Pure function: no external I/O, fully testable

import type { DatabaseState } from '../db/types';

export interface HealthScoreResult {
  score: 'Green' | 'Yellow' | 'Red';
  value: number;
  reasons: string[];
}

export function calculateHealthScore(shipmentId: string, db: DatabaseState): HealthScoreResult {
  const shipment = db.shipments.find(s => s.id === shipmentId);
  if (!shipment) return { score: 'Green', value: 100, reasons: [] };

  let scoreValue = 100;
  const reasons: string[] = [];

  // — 1. Required Documents check —
  const template = db.shipment_templates.find(t => t.id === shipment.template_id);
  if (template) {
    const requiredCodes = db.required_document_types
      .filter(r => r.shipment_type === template.name || r.shipment_type === template.name.replace(' Template', ''))
      .map(r => r.document_code);
    const uploadedCodes = db.shipment_documents
      .filter(d => d.shipment_id === shipmentId && d.status !== 'Rejected')
      .map(d => d.document_code);
    for (const code of requiredCodes) {
      if (!uploadedCodes.includes(code)) {
        scoreValue -= 10;
        reasons.push(`Missing required document: ${code}`);
      }
    }
  }

  // — 2. Document discrepancies —
  const docs = db.shipment_documents.filter(d => d.shipment_id === shipmentId);
  for (const doc of docs) {
    if (doc.status === 'Discrepancy') {
      scoreValue -= 15;
      reasons.push(`Document discrepancy detected: ${doc.document_code} (${doc.name})`);
    }
  }

  // — 3. Pending approvals —
  const pendingApprovals = db.shipment_approvals.filter(a => a.shipment_id === shipmentId && a.status === 'Pending');
  for (const a of pendingApprovals) {
    scoreValue -= 5;
    reasons.push(`Pending approval: "${a.title}"`);
  }

  // — 4. Overdue tasks —
  const now = new Date();
  const pendingTasks = db.shipment_tasks.filter(t => t.shipment_id === shipmentId && t.status === 'Pending');
  for (const t of pendingTasks) {
    if (t.due_date && new Date(t.due_date) < now) {
      scoreValue -= 10;
      reasons.push(`Overdue task: "${t.title}"`);
    }
  }

  // — 5. Outstanding payments —
  const pendingPayments = db.shipment_payments.filter(p => p.shipment_id === shipmentId && p.status === 'Pending');
  for (const p of pendingPayments) {
    scoreValue -= 5;
    reasons.push(`Outstanding payment: "${p.description}"`);
  }

  // — 6. Open tickets —
  const openTickets = db.shipment_tickets.filter(t => t.shipment_id === shipmentId && t.status === 'Open');
  for (const t of openTickets) {
    scoreValue -= 5;
    reasons.push(`Open issue ticket: "${t.title}"`);
  }

  scoreValue = Math.max(0, Math.min(100, scoreValue));
  const score: 'Green' | 'Yellow' | 'Red' =
    scoreValue >= 90 ? 'Green' : scoreValue >= 70 ? 'Yellow' : 'Red';

  return { score, value: scoreValue, reasons };
}
