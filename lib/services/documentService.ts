import { getDb, saveDb } from '../db/index';
import { ocrExtractDocument } from '../ai/ocr';
import { notifyDocumentUploaded } from '../events/documentUploaded';

export function getDocumentsForShipment(shipmentId: string) {
  const db = getDb();
  return db.shipment_documents.filter(d => d.shipment_id === shipmentId).map(d => {
    const uploader = db.profiles.find(u => u.id === d.created_by);
    return { ...d, uploader_name: uploader?.name || 'Unknown' };
  });
}

export function uploadDocument(shipmentId: string, input: {
  document_code: string;
  name: string;
  file_url?: string;
  file_size?: number;
  uploaded_by: string;
  run_ocr?: boolean;
}) {
  const db = getDb();
  const existing = db.shipment_documents.find(d => d.shipment_id === shipmentId && d.document_code === input.document_code);
  const existingDocs = db.shipment_documents.filter(d => d.shipment_id === shipmentId);
  const ocrResult = input.run_ocr !== false
    ? ocrExtractDocument(input.document_code, input.name, existingDocs)
    : { extracted_data: {}, discrepancies: [], confidence: 1.0 };

  const status = ocrResult.discrepancies.length > 0 ? 'Discrepancy' : 'Verified';

  if (existing) {
    existing.version = (existing.version || 1) + 1;
    existing.name = input.name;
    existing.file_url = input.file_url || existing.file_url;
    existing.created_by = input.uploaded_by;
    existing.status = status;
    existing.extracted_data = ocrResult.extracted_data;
    existing.discrepancies = ocrResult.discrepancies;
    existing.created_at = new Date().toISOString();
    saveDb();
    return existing;
  }

  const newDoc = {
    id: `doc-${Date.now()}`,
    shipment_id: shipmentId,
    parent_id: null,
    name: input.name,
    document_code: input.document_code,
    version: 1,
    file_url: input.file_url || '#',
    status,
    extracted_data: ocrResult.extracted_data,
    discrepancies: ocrResult.discrepancies,
    created_by: input.uploaded_by,
    created_at: new Date().toISOString(),
  };
  db.shipment_documents.push(newDoc);

  const shipment = db.shipments.find(s => s.id === shipmentId);
  const uploader = db.profiles.find(u => u.id === input.uploaded_by);
  notifyDocumentUploaded({
    shipmentId,
    shipmentTrackingNo: shipment?.tracking_no || shipmentId,
    documentCode: input.document_code,
    fileName: input.name,
    uploaderName: uploader?.name || 'Someone',
    uploaderId: input.uploaded_by,
  });

  saveDb();
  return { ...newDoc, ocr_confidence: ocrResult.confidence };
}
