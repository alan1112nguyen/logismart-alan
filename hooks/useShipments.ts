'use client';
import { useState, useEffect, useCallback } from 'react';

export interface ShipmentSummary {
  id: string;
  tracking_no: string;
  booking_ref: string;
  status: string;
  health_score: string;
  health_score_value: number;
  origin: string;
  destination: string;
  eta: string;
  etd: string;
  carrier: string;
  customer_name?: string;
  tags?: string[];
}

export interface DashboardStats {
  total: number;
  green: number;
  yellow: number;
  red: number;
  pendingTasks: number;
  pendingApprovals: number;
  pendingPayments: number;
}

export function useShipments(opts?: { userId?: string; filter?: string; search?: string; customerId?: string }) {
  const [shipments, setShipments] = useState<ShipmentSummary[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShipments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (opts?.userId) params.set('userId', opts.userId);
      if (opts?.filter && opts.filter !== 'All') params.set('filter', opts.filter);
      if (opts?.search) params.set('search', opts.search);
      if (opts?.customerId) params.set('customerId', opts.customerId);
      const res = await fetch(`/api/shipments?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch shipments');
      const data = await res.json();
      setShipments(data.shipments || data);
      if (data.stats) setStats(data.stats);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [opts?.userId, opts?.filter, opts?.search, opts?.customerId]);

  useEffect(() => { fetchShipments(); }, [fetchShipments]);

  return { shipments, stats, loading, error, refetch: fetchShipments };
}
