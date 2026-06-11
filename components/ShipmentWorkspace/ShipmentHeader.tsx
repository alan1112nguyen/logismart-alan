'use client';
import React from 'react';
import Link from 'next/link';
import { HealthBadge } from '@/components/ui/Badge';

interface ShipmentHeaderProps {
  shipment: any;
}

export function ShipmentHeader({ shipment }: ShipmentHeaderProps) {
  if (!shipment) return null;
  const etd = new Date(shipment.etd).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const eta = new Date(shipment.eta).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm px-6 py-4">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
        <Link href="/" className="hover:text-blue-400 transition-colors">Dashboard</Link>
        <span>/</span>
        <span className="text-slate-300 font-medium">{shipment.tracking_no}</span>
      </div>

      <div className="flex items-start justify-between gap-6">
        {/* Left: identity */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-white font-mono">{shipment.tracking_no}</h1>
            <HealthBadge score={shipment.health_score} value={shipment.health_score_value} />
            <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded-full border border-slate-700">{shipment.status}</span>
            {(shipment.tags || []).map((tag: string) => (
              <span key={tag} className="text-xs bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/20">{tag}</span>
            ))}
          </div>
          <p className="text-sm text-slate-400 mt-1">
            <span className="text-slate-300">{shipment.customer?.company_name || '—'}</span>
            {' · Booking: '}
            <span className="font-mono text-slate-300">{shipment.booking_ref}</span>
          </p>
        </div>

        {/* Right: route + vessel */}
        <div className="flex items-center gap-8 shrink-0">
          <div className="text-right">
            <p className="text-xs text-slate-500 uppercase tracking-wide">Origin · ETD</p>
            <p className="text-sm font-medium text-slate-200 mt-0.5">{shipment.origin.split('(')[0].trim()}</p>
            <p className="text-xs text-slate-400">{etd}</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 12h14M12 5l7 7-7 7" />
            </svg>
            <span className="text-xs text-slate-500">{shipment.carrier}</span>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">Destination · ETA</p>
            <p className="text-sm font-medium text-slate-200 mt-0.5">{shipment.destination.split('(')[0].trim()}</p>
            <p className="text-xs text-slate-400">{eta}</p>
          </div>
          <div className="pl-4 border-l border-slate-800">
            <p className="text-xs text-slate-500">Vessel / Voyage</p>
            <p className="text-sm text-slate-300 font-medium mt-0.5">{shipment.vessel}</p>
            <p className="text-xs text-slate-400">{shipment.voyage}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
