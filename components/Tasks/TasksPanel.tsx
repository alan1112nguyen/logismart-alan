'use client';
import React, { useState } from 'react';
import { PriorityBadge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  assignee_name?: string;
  due_date: string;
}

interface TasksPanelProps {
  shipmentId: string;
  tasks: Task[];
  onRefresh: () => void;
}

export function TasksPanel({ shipmentId, tasks, onRefresh }: TasksPanelProps) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', priority: 'Medium', due_date: '' });
  const [saving, setSaving] = useState(false);

  const pendingTasks = tasks.filter(t => t.status === 'Pending');
  const completedTasks = tasks.filter(t => t.status === 'Completed');

  const handleCreate = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    await fetch(`/api/shipments/${shipmentId}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, creator_id: 'user-1' }),
    });
    setSaving(false);
    setShowModal(false);
    setForm({ title: '', priority: 'Medium', due_date: '' });
    onRefresh();
  };

  const toggleStatus = async (task: Task) => {
    const newStatus = task.status === 'Pending' ? 'Completed' : 'Pending';
    await fetch(`/api/shipments/${shipmentId}/tasks`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task_id: task.id, status: newStatus }),
    });
    onRefresh();
  };

  const TaskRow = ({ task }: { task: Task }) => {
    const isOverdue = task.status === 'Pending' && new Date(task.due_date) < new Date();
    return (
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
        task.status === 'Completed' ? 'bg-slate-900/30 border-slate-800/50 opacity-60' : 'bg-slate-800/40 border-slate-700/50 hover:border-slate-600'
      }`}>
        <button onClick={() => toggleStatus(task)} className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-all flex-shrink-0 ${
          task.status === 'Completed' ? 'bg-emerald-500 border-emerald-500' : 'border-slate-600 hover:border-blue-500'
        }`}>
          {task.status === 'Completed' && (
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>
        <div className="flex-1 min-w-0">
          <p className={`text-sm ${task.status === 'Completed' ? 'line-through text-slate-500' : 'text-slate-200'}`}>{task.title}</p>
          <div className="flex items-center gap-2 mt-1">
            {task.assignee_name && <span className="text-xs text-slate-500">@{task.assignee_name}</span>}
            {task.due_date && (
              <span className={`text-xs ${isOverdue ? 'text-red-400 font-medium' : 'text-slate-500'}`}>
                {isOverdue ? '⚠ ' : ''}Due {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            )}
          </div>
        </div>
        <PriorityBadge priority={task.priority} />
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full p-4 gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">Tasks</h3>
          <p className="text-xs text-slate-500">{pendingTasks.length} pending · {completedTasks.length} completed</p>
        </div>
        <Button size="sm" onClick={() => setShowModal(true)} icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>
          New Task
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {tasks.length === 0 && <p className="text-sm text-slate-600 text-center py-8">No tasks yet</p>}
        {pendingTasks.map(t => <TaskRow key={t.id} task={t} />)}
        {completedTasks.length > 0 && (
          <>
            <p className="text-xs text-slate-600 font-medium uppercase tracking-wide pt-2">Completed</p>
            {completedTasks.map(t => <TaskRow key={t.id} task={t} />)}
          </>
        )}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Create Task"
        footer={<><Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button><Button onClick={handleCreate} loading={saving}>Create Task</Button></>}>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Task Title *</label>
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" placeholder="e.g. Verify Bill of Lading" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Priority</label>
              <select value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500">
                {['Low', 'Medium', 'High'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Due Date</label>
              <input type="date" value={form.due_date} onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
