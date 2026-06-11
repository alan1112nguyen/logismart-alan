import { createNotification } from '../services/notificationService';
import { getDb } from '../db/index';

export function notifyDocumentUploaded(input: {
  shipmentId: string;
  shipmentTrackingNo: string;
  documentCode: string;
  fileName: string;
  uploaderName: string;
  uploaderId: string;
}) {
  const db = getDb();
  const participants = db.shipment_participants.filter(
    p => p.shipment_id === input.shipmentId && p.user_id !== input.uploaderId
  );
  participants.forEach(p => {
    createNotification({
      user_id: p.user_id,
      type: 'document_uploaded',
      title: `Document uploaded — ${input.shipmentTrackingNo}`,
      content: `${input.uploaderName} uploaded ${input.documentCode} (${input.fileName})`,
    });
  });
}
