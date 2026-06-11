'use client';
import React, { useState } from 'react';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface Payment {
  id: string;
  description: string;
  amount: number;
  payment_type: string;
  status: string;
  due_date: string;
  proof_url?: string | null;
}

interface PaymentSummary {
  total: number;
  paid: number;
  pending: number;
  count_pending: number;
}

interface PaymentsPanelProps {
  shipmentId: string;
  payments: Payment[];
  summary?: PaymentSummary;
  onRefresh: () => void;
}

export function PaymentsPanel({ shipmentId, payments, summary, onRefresh }: PaymentsPanelProps) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ description: '', amount: '', payment_type: 'Receivable', due_date: '' });
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!form.description || !form.amount) return;
    setSaving(true);
    await fetch(`/api/shipments/${shipmentId}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, amount: parseFloat(form.amount), currency: 'USD', creator_id: 'user-1' }),
    });
    setSaving(false);
    setShowModal(false);
    setForm({ description: '', amount: '', payment_type: 'Receivable', due_date: '' });
    onRefresh();
  };

  const handleMarkPaid = async (paymentId: string) => {
    await fetch(`/api/shipments/${shipmentId}/payments`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payment_id: paymentId, status: 'Paid' }),
    });
    onRefresh();
  };

  return (
    <div className="flex flex-col h-full p-4 gap-4">
      {/* Summary */}
      {summary && (
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Total', value: summary.total, color: 'text-slate-200' },
            { label: 'Paid', value: summary.paid, color: 'text-emerald-400' },
            { label: 'Pending', value: summary.pending, color: 'text-yellow-400' },
          ].map(s => (
            <div key={s.label} className="bg-slate-800/40 border border-slate-700/50 rounded-xl px-3 py-2 text-center">
              <p className={`text-base font-bold ${s.color}`}>USD {s.value.toLocaleString()}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-200">{payments.length} item(s)</h3>
        <Button size="sm" onClick={() => setShowModal(true)} icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>
          Add Payment
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {payments.length === 0 && <p className="text-sm text-slate-600 text-center py-8">No payments yet</p>}
        {payments.map(p => (
          <div key={p.id} className="px-4 py-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-200">{p.description}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs font-medium ${p.payment_type === 'Receivable' ? 'text-emerald-400' : 'text-blue-400'}`}>
                    {p.payment_type === 'Receivable' ? '↓ Receivable' : '↑ Payable'}
                  </span>
                  <span className="text-xs text-slate-500">Due {new Date(p.due_date).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-base font-bold text-slate-100">USD {p.amount.toLocaleString()}</span>
                <StatusBadge status={p.status} />
              </div>
            </div>
            {p.status === 'Pending' && (
              <Button size="sm" variant="outline" className="mt-2" onClick={() => handleMarkPaid(p.id)}>Mark as Paid</Button>
            )}
          </div>
        ))}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Add Payment Item"
        footer={<><Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button><Button onClick={handleCreate} loading={saving}>Add Payment</Button></>}>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Description *</label>
            <input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" placeholder="e.g. Ocean Freight Charges" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Amount (USD) *</label>
              <input type="number" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" placeholder="0.00" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Type</label>
              <select value={form.payment_type} onChange={e => setForm(p => ({ ...p, payment_type: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500">
                <option>Receivable</option>
                <option>Payable</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Due Date</label>
            <input type="date" value={form.due_date} onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
