'use client';
import React from 'react';
import Link from 'next/link';
import { HealthBadge } from '@/components/ui/Badge';

interface Shipment {
  id: string;
  tracking_no: string;
  booking_ref: string;
  status: string;
  health_score: string;
  health_score_value: number;
  origin: string;
  destination: string;
  eta: string;
  carrier: string;
  customer_name?: string;
  tags?: string[];
}

interface ShipmentListProps {
  shipments: Shipment[];
  loading: boolean;
}

export function ShipmentList({ shipments, loading }: ShipmentListProps) {
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading shipments...</p>
        </div>
      </div>
    );
  }

  if (shipments.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-3">📦</div>
          <p className="text-slate-400 text-sm">No shipments found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <table className="w-full">
        <thead className="sticky top-0 bg-slate-900/95 backdrop-blur-sm border-b border-slate-800 z-10">
          <tr>
            {['Tracking No.', 'Customer', 'Route', 'Status', 'Health', 'ETA', 'Carrier', 'Tags'].map(h => (
              <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {shipments.map(s => (
            <tr key={s.id} className="group hover:bg-slate-800/40 transition-colors">
              <td className="px-4 py-3 whitespace-nowrap">
                <Link href={`/shipments/${s.id}`} className="font-mono text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors">
                  {s.tracking_no}
                </Link>
                <p className="text-xs text-slate-500 mt-0.5">{s.booking_ref}</p>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <p className="text-sm text-slate-200">{s.customer_name || '—'}</p>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 min-w-48">
                  <span className="truncate max-w-20" title={s.origin}>{s.origin.split(',')[0]}</span>
                  <svg className="w-3 h-3 flex-shrink-0 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                  <span className="truncate max-w-20" title={s.destination}>{s.destination.split(',')[0]}</span>
                </div>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <span className="text-xs text-slate-300 bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700">{s.status}</span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <HealthBadge score={s.health_score} value={s.health_score_value} />
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-400">
                {new Date(s.eta).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-400">{s.carrier}</td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1">
                  {(s.tags || []).map(tag => (
                    <span key={tag} className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700">{tag}</span>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
