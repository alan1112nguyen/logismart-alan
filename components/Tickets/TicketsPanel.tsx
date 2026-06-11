'use client';
import React, { useState } from 'react';
import { PriorityBadge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface Ticket {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  assignee_name?: string;
  creator_name?: string;
  created_at: string;
}

interface TicketsPanelProps {
  shipmentId: string;
  tickets: Ticket[];
  onRefresh: () => void;
}

export function TicketsPanel({ shipmentId, tickets, onRefresh }: TicketsPanelProps) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', priority: 'Medium' });
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!form.title.trim() || !form.description.trim()) return;
    setSaving(true);
    await fetch(`/api/shipments/${shipmentId}/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, created_by: 'user-1' }),
    });
    setSaving(false);
    setShowModal(false);
    setForm({ title: '', description: '', priority: 'Medium' });
    onRefresh();
  };

  const handleClose = async (ticketId: string) => {
    await fetch(`/api/shipments/${shipmentId}/tickets`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticket_id: ticketId, status: 'Resolved' }),
    });
    onRefresh();
  };

  return (
    <div className="flex flex-col h-full p-4 gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">Issue Tickets</h3>
          <p className="text-xs text-slate-500">{tickets.filter(t => t.status === 'Open').length} open</p>
        </div>
        <Button size="sm" onClick={() => setShowModal(true)} icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>
          New Ticket
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {tickets.length === 0 && <p className="text-sm text-slate-600 text-center py-8">No tickets yet</p>}
        {tickets.map(t => (
          <div key={t.id} className={`px-4 py-3 rounded-xl border transition-all ${t.status === 'Open' ? 'bg-slate-800/40 border-orange-500/20' : 'bg-slate-900/30 border-slate-800/50 opacity-60'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-200 font-medium">{t.title}</p>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{t.description}</p>
                <p className="text-xs text-slate-500 mt-1">Opened by {t.creator_name || '—'} · {new Date(t.created_at).toLocaleDateString()}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <StatusBadge status={t.status} />
                <PriorityBadge priority={t.priority} />
              </div>
            </div>
            {t.status === 'Open' && (
              <Button size="sm" variant="outline" className="mt-2" onClick={() => handleClose(t.id)}>Mark Resolved</Button>
            )}
          </div>
        ))}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Create Issue Ticket"
        footer={<><Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button><Button onClick={handleCreate} loading={saving}>Create Ticket</Button></>}>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Title *</label>
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" placeholder="e.g. BL consignee name incorrect" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Description *</label>
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={4}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 resize-none" placeholder="Describe the issue in detail..." />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Priority</label>
            <select value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500">
              {['Low', 'Medium', 'High'].map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}
