'use client';
import React, { useState } from 'react';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface Approval {
  id: string;
  title: string;
  status: string;
  requester_name?: string;
  approver_name?: string;
  comments?: string | null;
  created_at: string;
}

interface ApprovalsPanelProps {
  shipmentId: string;
  approvals: Approval[];
  onRefresh: () => void;
}

export function ApprovalsPanel({ shipmentId, approvals, onRefresh }: ApprovalsPanelProps) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '' });
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    await fetch(`/api/shipments/${shipmentId}/approvals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, requester_id: 'user-1', approver_id: 'user-6' }),
    });
    setSaving(false);
    setShowModal(false);
    setForm({ title: '', description: '' });
    onRefresh();
  };

  const handleDecide = async (approvalId: string, action: 'approve' | 'reject') => {
    await fetch(`/api/shipments/${shipmentId}/approvals`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approval_id: approvalId, action, approver_id: 'user-1', comments: action === 'approve' ? 'Approved.' : 'Rejected.' }),
    });
    onRefresh();
  };

  return (
    <div className="flex flex-col h-full p-4 gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">Approvals</h3>
          <p className="text-xs text-slate-500">{approvals.filter(a => a.status === 'Pending').length} pending</p>
        </div>
        <Button size="sm" onClick={() => setShowModal(true)} icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>
          Request
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {approvals.length === 0 && <p className="text-sm text-slate-600 text-center py-8">No approvals yet</p>}
        {approvals.map(a => (
          <div key={a.id} className="px-4 py-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-200 font-medium">{a.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Requested by {a.requester_name || '—'} · {new Date(a.created_at).toLocaleDateString()}
                </p>
                {a.comments && <p className="text-xs text-slate-400 mt-1 italic">"{a.comments}"</p>}
              </div>
              <StatusBadge status={a.status} />
            </div>
            {a.status === 'Pending' && (
              <div className="flex gap-2 mt-3">
                <Button size="sm" variant="primary" onClick={() => handleDecide(a.id, 'approve')}>Approve</Button>
                <Button size="sm" variant="danger" onClick={() => handleDecide(a.id, 'reject')}>Reject</Button>
              </div>
            )}
          </div>
        ))}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Request Approval"
        footer={<><Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button><Button onClick={handleCreate} loading={saving}>Submit Request</Button></>}>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Approval Title *</label>
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" placeholder="e.g. BL Amendment Sign-off" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Description</label>
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 resize-none" placeholder="Describe what needs approval..." />
          </div>
        </div>
      </Modal>
    </div>
  );
}
