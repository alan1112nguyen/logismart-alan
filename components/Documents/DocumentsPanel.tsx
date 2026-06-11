'use client';
import React, { useState } from 'react';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface Document {
  id: string;
  document_code: string;
  name: string;
  status: string;
  version: number;
  uploaded_at?: string;
  created_at: string;
  uploader_name?: string;
  discrepancies?: { field: string; severity: string; message: string }[];
  extracted_data?: Record<string, any>;
}

interface DocumentsPanelProps {
  shipmentId: string;
  documents: Document[];
  onRefresh: () => void;
}

export function DocumentsPanel({ shipmentId, documents, onRefresh }: DocumentsPanelProps) {
  const [showUpload, setShowUpload] = useState(false);
  const [selected, setSelected] = useState<Document | null>(null);
  const [form, setForm] = useState({ document_code: 'SI', name: '', run_ocr: true });
  const [saving, setSaving] = useState(false);

  const DOC_CODES = ['SI', 'CI', 'PL', 'BL', 'CO', 'AWB', 'OTHER'];

  const handleUpload = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    await fetch(`/api/shipments/${shipmentId}/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, uploaded_by: 'user-1', file_url: `/uploads/${Date.now()}-${form.name}` }),
    });
    setSaving(false);
    setShowUpload(false);
    setForm({ document_code: 'SI', name: '', run_ocr: true });
    onRefresh();
  };

  return (
    <div className="flex flex-col h-full p-4 gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">Documents</h3>
          <p className="text-xs text-slate-500">{documents.length} file(s) · {documents.filter(d => d.status === 'Discrepancy').length} discrepancy</p>
        </div>
        <Button size="sm" onClick={() => setShowUpload(true)} icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>}>
          Upload
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {documents.length === 0 && <p className="text-sm text-slate-600 text-center py-8">No documents uploaded yet</p>}
        {documents.map(doc => (
          <button key={doc.id} onClick={() => setSelected(doc)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:border-slate-600 transition-all text-left">
            {/* Icon */}
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold ${
              doc.status === 'Verified' ? 'bg-emerald-500/15 text-emerald-400' :
              doc.status === 'Discrepancy' ? 'bg-red-500/15 text-red-400' :
              'bg-slate-700 text-slate-400'
            }`}>
              {doc.document_code}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-200 truncate">{doc.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">v{doc.version} · {doc.uploader_name || 'Unknown'} · {new Date(doc.created_at).toLocaleDateString()}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <StatusBadge status={doc.status} />
              {doc.discrepancies && doc.discrepancies.length > 0 && (
                <span className="text-xs text-red-400">⚠ {doc.discrepancies.length} issue(s)</span>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Upload Modal */}
      <Modal open={showUpload} onClose={() => setShowUpload(false)} title="Upload Document"
        footer={<><Button variant="ghost" onClick={() => setShowUpload(false)}>Cancel</Button><Button onClick={handleUpload} loading={saving}>Upload & Extract</Button></>}>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Document Type *</label>
            <select value={form.document_code} onChange={e => setForm(p => ({ ...p, document_code: e.target.value }))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500">
              {DOC_CODES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Filename *</label>
            <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" placeholder="e.g. SI_Samsung_v2.pdf" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.run_ocr} onChange={e => setForm(p => ({ ...p, run_ocr: e.target.checked }))} className="rounded" />
            <span className="text-sm text-slate-300">Run AI OCR & discrepancy check</span>
          </label>
        </div>
      </Modal>

      {/* Detail Modal */}
      {selected && (
        <Modal open={!!selected} onClose={() => setSelected(null)} title={`${selected.document_code} — ${selected.name}`} size="lg"
          footer={<Button variant="ghost" onClick={() => setSelected(null)}>Close</Button>}>
          <div className="space-y-4">
            <div className="flex gap-2 items-center">
              <StatusBadge status={selected.status} />
              <span className="text-xs text-slate-500">Version {selected.version}</span>
            </div>
            {selected.discrepancies && selected.discrepancies.length > 0 && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                <p className="text-sm font-semibold text-red-400 mb-2">⚠ Discrepancies Detected</p>
                {selected.discrepancies.map((d, i) => (
                  <div key={i} className="text-xs text-slate-300 mt-1 pl-2 border-l-2 border-red-500/40">{d.message}</div>
                ))}
              </div>
            )}
            {selected.extracted_data && Object.keys(selected.extracted_data).length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wide">Extracted Data</p>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(selected.extracted_data).map(([k, v]) => (
                    <div key={k} className="bg-slate-800 rounded-lg px-3 py-2">
                      <p className="text-xs text-slate-500 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm text-slate-200 font-medium mt-0.5">{String(v)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
