'use client';
import React, { useState } from 'react';
import { useShipments } from '@/hooks/useShipments';
import { useNotifications } from '@/hooks/useNotifications';
import { StatsBar } from '@/components/Dashboard/StatsBar';
import { FilterBar } from '@/components/Dashboard/FilterBar';
import { ShipmentList } from '@/components/Dashboard/ShipmentList';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

const CURRENT_USER_ID = 'user-1';

export default function DashboardPage() {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [customerId, setCustomerId] = useState('All');
  const [showCreate, setShowCreate] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [createForm, setCreateForm] = useState({ tracking_no: '', origin: '', destination: '', customer_id: 'cust-1', template_id: 'temp-fcl', carrier: '' });
  const [creating, setCreating] = useState(false);

  const { shipments, stats, loading, refetch } = useShipments({ userId: CURRENT_USER_ID, filter, search, customerId });
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications(CURRENT_USER_ID);

  const handleCreate = async () => {
    if (!createForm.tracking_no || !createForm.origin || !createForm.destination) return;
    setCreating(true);
    await fetch('/api/shipments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...createForm, tenant_id: 'tenant-1', creator_id: CURRENT_USER_ID }),
    });
    setCreating(false);
    setShowCreate(false);
    setCreateForm({ tracking_no: '', origin: '', destination: '', customer_id: 'cust-1', template_id: 'temp-fcl', carrier: '' });
    refetch();
  };

  const customers = [
    { id: 'cust-1', company_name: 'Samsung Electronics Vietnam' },
    { id: 'cust-2', company_name: 'Nike Footwear Vietnam' },
    { id: 'cust-3', company_name: 'Panasonic Appliances VN' },
  ];

  return (
    <div className="flex flex-col h-screen bg-slate-950">
      {/* Top Nav */}
      <header className="flex items-center justify-between px-6 py-3 bg-slate-900 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
            <svg className="w-4.5 h-4.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-bold text-white leading-none">LogiSmart</h1>
            <p className="text-xs text-slate-500 leading-none mt-0.5">Logistics Operating System</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Notifications Bell */}
          <button onClick={() => setShowNotifications(true)} className="relative p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold leading-none">{unreadCount}</span>
            )}
          </button>
          <Button size="sm" onClick={() => setShowCreate(true)} icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          }>
            New Shipment
          </Button>
          {/* User avatar */}
          <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-slate-700">
            <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" alt="Alex Mercer" className="w-full h-full object-cover" />
          </div>
        </div>
      </header>

      {/* Stats */}
      <StatsBar stats={stats} />

      {/* Filter Bar */}
      <FilterBar
        activeFilter={filter} onFilterChange={setFilter}
        search={search} onSearchChange={setSearch}
        customers={customers} activeCustomer={customerId} onCustomerChange={setCustomerId}
      />

      {/* Shipment Table */}
      <ShipmentList shipments={shipments} loading={loading} />

      {/* Create Shipment Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create New Shipment" size="lg"
        footer={<><Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button><Button onClick={handleCreate} loading={creating}>Create Shipment</Button></>}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Tracking No. *</label>
              <input value={createForm.tracking_no} onChange={e => setCreateForm(p => ({ ...p, tracking_no: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 font-mono" placeholder="LOGI-2026-XXXX" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Carrier</label>
              <input value={createForm.carrier} onChange={e => setCreateForm(p => ({ ...p, carrier: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" placeholder="Maersk Line" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Origin *</label>
            <input value={createForm.origin} onChange={e => setCreateForm(p => ({ ...p, origin: e.target.value }))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" placeholder="Haiphong Port, Vietnam (VNHPH)" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Destination *</label>
            <input value={createForm.destination} onChange={e => setCreateForm(p => ({ ...p, destination: e.target.value }))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" placeholder="Port of Long Beach, USA (USLGB)" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Customer</label>
              <select value={createForm.customer_id} onChange={e => setCreateForm(p => ({ ...p, customer_id: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500">
                {customers.map(c => <option key={c.id} value={c.id}>{c.company_name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Template</label>
              <select value={createForm.template_id} onChange={e => setCreateForm(p => ({ ...p, template_id: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500">
                <option value="temp-fcl">FCL Export</option>
                <option value="temp-air">Air Export</option>
              </select>
            </div>
          </div>
        </div>
      </Modal>

      {/* Notifications Modal */}
      <Modal open={showNotifications} onClose={() => setShowNotifications(false)} title="Notifications" size="md"
        footer={<Button variant="ghost" size="sm" onClick={markAllRead}>Mark all read</Button>}>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {notifications.length === 0 && <p className="text-sm text-slate-500 text-center py-6">No notifications</p>}
          {notifications.map(n => (
            <button key={n.id} onClick={() => markRead(n.id)} className={`w-full text-left px-4 py-3 rounded-xl border transition-all ${n.is_read ? 'bg-slate-900/30 border-slate-800/50 opacity-60' : 'bg-slate-800/60 border-slate-700/50 hover:border-slate-600'}`}>
              <p className={`text-sm font-medium ${n.is_read ? 'text-slate-500' : 'text-slate-200'}`}>{n.title}</p>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.content}</p>
              <p className="text-xs text-slate-600 mt-1">{new Date(n.created_at).toLocaleString()}</p>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
