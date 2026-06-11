'use client';
import React from 'react';

type BadgeVariant = 'green' | 'yellow' | 'red' | 'blue' | 'purple' | 'slate' | 'orange';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
}

const variants: Record<BadgeVariant, string> = {
  green: 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30',
  yellow: 'bg-yellow-500/15 text-yellow-400 ring-1 ring-yellow-500/30',
  red: 'bg-red-500/15 text-red-400 ring-1 ring-red-500/30',
  blue: 'bg-blue-500/15 text-blue-400 ring-1 ring-blue-500/30',
  purple: 'bg-purple-500/15 text-purple-400 ring-1 ring-purple-500/30',
  slate: 'bg-slate-500/15 text-slate-400 ring-1 ring-slate-500/30',
  orange: 'bg-orange-500/15 text-orange-400 ring-1 ring-orange-500/30',
};

const dotColors: Record<BadgeVariant, string> = {
  green: 'bg-emerald-400',
  yellow: 'bg-yellow-400',
  red: 'bg-red-400',
  blue: 'bg-blue-400',
  purple: 'bg-purple-400',
  slate: 'bg-slate-400',
  orange: 'bg-orange-400',
};

export function Badge({ variant = 'slate', children, className = '', dot = false }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]}`} />}
      {children}
    </span>
  );
}

export function HealthBadge({ score, value }: { score: string; value: number }) {
  const variant = score === 'Green' ? 'green' : score === 'Yellow' ? 'yellow' : 'red';
  return (
    <Badge variant={variant} dot>
      {score} · {value}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const variant = priority === 'High' ? 'red' : priority === 'Medium' ? 'yellow' : 'slate';
  return <Badge variant={variant}>{priority}</Badge>;
}

export function StatusBadge({ status }: { status: string }) {
  const statusMap: Record<string, BadgeVariant> = {
    'Completed': 'green', 'Approved': 'green', 'Paid': 'green', 'Closed': 'green', 'Verified': 'green',
    'Pending': 'yellow', 'In Progress': 'blue',
    'Open': 'orange', 'Discrepancy': 'red', 'Rejected': 'red', 'Overdue': 'red',
  };
  return <Badge variant={statusMap[status] || 'slate'}>{status}</Badge>;
}
