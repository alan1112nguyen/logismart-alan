'use client';
import React from 'react';

interface StatsBarProps {
  stats: {
    total: number;
    green: number;
    yellow: number;
    red: number;
    pendingTasks: number;
    pendingApprovals: number;
    pendingPayments: number;
  } | null;
}

export function StatsBar({ stats }: StatsBarProps) {
  if (!stats) return null;
  const cards = [
    { label: 'Total Shipments', value: stats.total, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
    { label: 'On Track', value: stats.green, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { label: 'Attention', value: stats.yellow, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
    { label: 'Critical', value: stats.red, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
    { label: 'Open Tasks', value: stats.pendingTasks, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
    { label: 'Pending Approvals', value: stats.pendingApprovals, color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
    { label: 'Pending Payments', value: stats.pendingPayments, color: 'text-pink-400', bg: 'bg-pink-500/10 border-pink-500/20' },
  ];

  return (
    <div className="grid grid-cols-7 gap-3 px-6 py-4 border-b border-slate-800">
      {cards.map((card) => (
        <div key={card.label} className={`rounded-xl border px-4 py-3 ${card.bg}`}>
          <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
          <p className="text-xs text-slate-400 mt-0.5 leading-tight">{card.label}</p>
        </div>
      ))}
    </div>
  );
}
