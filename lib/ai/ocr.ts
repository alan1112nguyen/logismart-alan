// LogiSmart AI — Mock OCR Document Extraction Service
// Simulates AI-powered document parsing and cross-document discrepancy detection

import type { ShipmentDocument } from '../db/types';

interface OcrExtractionResult {
  document_code: string;
  extracted_data: Record<string, string | number>;
  discrepancies: { field: string; severity: string; message: string }[];
  confidence: number;
}

// Simulated extraction templates per document type
const EXTRACTION_TEMPLATES: Record<string, Record<string, string | number>> = {
  SI: {
    shipper: 'Auto-extracted Shipper Co.',
    consignee: 'Auto-extracted Consignee Ltd.',
    cargo_desc: 'General Cargo',
    total_weight: '5,000 kg',
    total_cartons: 100,
    port_of_loading: 'VNHPH',
    port_of_discharge: 'USLGB',
  },
  CI: {
    invoice_number: `INV-${Date.now().toString().slice(-6)}`,
    currency: 'USD',
    total_value: '125,000.00',
    incoterms: 'FOB',
    payment_terms: 'T/T 30 days',
  },
  PL: {
    net_weight: '4,800 kg',
    gross_weight: '5,200 kg',
    total_packages: '100 packages',
    total_cbm: '24.5 CBM',
  },
  BL: {
    carrier: 'Maersk Line',
    bl_number: `BL${Date.now().toString().slice(-8)}`,
    vessel: 'Majestic Maersk',
    voyage: '2605E',
    gross_weight: '5,200 kg',
    freight: 'PREPAID',
  },
  AWB: {
    awb_number: `AWB-${Date.now().toString().slice(-8)}`,
    airline: 'Vietnam Airlines Cargo',
    gross_weight: '850 kg',
    chargeable_weight: '920 kg',
    flight_number: 'VN-7820',
  },
  CO: {
    certificate_number: `CO-${Date.now().toString().slice(-6)}`,
    country_of_origin: 'Vietnam',
    exporter: 'Auto-extracted Exporter',
    tariff_code: '8471.30',
  },
};

// Cross-document discrepancy rules
function detectDiscrepancies(
  code: string,
  extracted: Record<string, string | number>,
  existingDocs: ShipmentDocument[]
): { field: string; severity: string; message: string }[] {
  const discrepancies: { field: string; severity: string; message: string }[] = [];

  if (code === 'BL') {
    // Check BL gross_weight vs PL gross_weight
    const pl = existingDocs.find(d => d.document_code === 'PL');
    if (pl && pl.extracted_data) {
      const plWeight = String(pl.extracted_data.gross_weight || '');
      const blWeight = String(extracted.gross_weight || '');
      if (plWeight && blWeight && plWeight !== blWeight) {
        discrepancies.push({
          field: 'gross_weight',
          severity: 'High',
          message: `Weight mismatch! Bill of Lading shows ${blWeight} but Packing List shows ${plWeight}. Please verify with carrier and warehouse.`,
        });
      }
    }
    // Check BL shipper vs SI shipper
    const si = existingDocs.find(d => d.document_code === 'SI');
    if (si && si.extracted_data) {
      const siShipper = String(si.extracted_data.shipper || '');
      const blShipper = String(extracted.shipper || '');
      if (siShipper && blShipper && siShipper.toLowerCase() !== blShipper.toLowerCase()) {
        discrepancies.push({
          field: 'shipper',
          severity: 'Medium',
          message: `Shipper name mismatch! SI shows "${siShipper}" but BL shows "${blShipper}".`,
        });
      }
    }
  }

  if (code === 'CI') {
    // Check CI total_packages vs PL
    const pl = existingDocs.find(d => d.document_code === 'PL');
    if (pl && pl.extracted_data && extracted.total_cartons) {
      const plPkgs = String(pl.extracted_data.total_packages || '').replace(/\D/g, '');
      const ciPkgs = String(extracted.total_cartons || '').replace(/\D/g, '');
      if (plPkgs && ciPkgs && plPkgs !== ciPkgs) {
        discrepancies.push({
          field: 'total_cartons',
          severity: 'Medium',
          message: `Carton count mismatch! Commercial Invoice shows ${ciPkgs} cartons but Packing List shows ${plPkgs} packages.`,
        });
      }
    }
  }

  return discrepancies;
}

export function ocrExtractDocument(
  document_code: string,
  filename: string,
  existingDocs: ShipmentDocument[] = []
): OcrExtractionResult {
  const template = EXTRACTION_TEMPLATES[document_code] || {};
  // Add minor variation to make it realistic
  const extracted = {
    ...template,
    source_file: filename,
    extracted_at: new Date().toISOString(),
  };

  const discrepancies = detectDiscrepancies(document_code, extracted, existingDocs);
  const confidence = discrepancies.length > 0 ? 0.72 : 0.94;

  return {
    document_code,
    extracted_data: extracted,
    discrepancies,
    confidence,
  };
}
