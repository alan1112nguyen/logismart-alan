import { getDb, saveDb } from '../db/index';
import { notifyPaymentRequested } from '../events/paymentRequested';

export function getPaymentsForShipment(shipmentId: string) {
  const db = getDb();
  return db.shipment_payments.filter(p => p.shipment_id === shipmentId);
}

export function createPayment(shipmentId: string, input: {
  description: string;
  amount: number;
  currency?: string;
  payment_type?: string;
  due_date?: string;
  payer_customer_id?: string;
  creator_id?: string;
}) {
  const db = getDb();
  const newPayment = {
    id: `pay-${Date.now()}`,
    shipment_id: shipmentId,
    description: input.description,
    amount: input.amount,
    payment_type: input.payment_type || 'Receivable',
    status: 'Pending',
    due_date: input.due_date || new Date(Date.now() + 7 * 86400000).toISOString(),
    proof_url: null,
    created_at: new Date().toISOString(),
  };
  db.shipment_payments.push(newPayment);

  const shipment = db.shipments.find(s => s.id === shipmentId);
  if (input.payer_customer_id) {
    notifyPaymentRequested({
      payerCustomerId: input.payer_customer_id,
      amount: input.amount,
      currency: input.currency || 'USD',
      description: input.description,
      shipmentTrackingNo: shipment?.tracking_no || shipmentId,
    });
  }

  saveDb();
  return newPayment;
}

export function updatePaymentStatus(paymentId: string, input: { status: string; proof_url?: string; transaction_ref?: string }) {
  const db = getDb();
  const payment = db.shipment_payments.find(p => p.id === paymentId);
  if (!payment) return null;
  payment.status = input.status;
  if (input.proof_url) payment.proof_url = input.proof_url;
  saveDb();
  return payment;
}

export function getPaymentSummary(shipmentId: string) {
  const payments = getPaymentsForShipment(shipmentId);
  return {
    total: payments.reduce((s, p) => s + p.amount, 0),
    paid: payments.filter(p => p.status === 'Paid').reduce((s, p) => s + p.amount, 0),
    pending: payments.filter(p => p.status === 'Pending').reduce((s, p) => s + p.amount, 0),
    count_pending: payments.filter(p => p.status === 'Pending').length,
  };
}
