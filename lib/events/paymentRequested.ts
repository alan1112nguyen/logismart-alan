import { createNotification } from '../services/notificationService';
import { getDb } from '../db/index';

export function notifyPaymentRequested(input: {
  payerCustomerId: string;
  amount: number;
  currency: string;
  description: string;
  shipmentTrackingNo: string;
}) {
  const db = getDb();
  const customerUsers = db.profiles.filter(u => u.customer_id === input.payerCustomerId);
  customerUsers.forEach(user => {
    createNotification({
      user_id: user.id,
      type: 'payment_requested',
      title: 'Payment Request',
      content: `Payment of ${input.currency} ${input.amount.toLocaleString()} requested: "${input.description}" — Shipment ${input.shipmentTrackingNo}`,
    });
  });
}
