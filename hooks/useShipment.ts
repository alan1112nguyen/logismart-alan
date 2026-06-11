'use client';
import { useState, useEffect, useCallback } from 'react';

export function useShipment(id: string) {
  const [shipment, setShipment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShipment = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/shipments/${id}`);
      if (!res.ok) throw new Error('Shipment not found');
      const data = await res.json();
      setShipment(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchShipment(); }, [fetchShipment]);

  const sendMessage = async (sender_id: string, content: string) => {
    const res = await fetch(`/api/shipments/${id}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender_id, content }),
    });
    if (res.ok) {
      const msg = await res.json();
      setShipment((prev: any) => prev ? { ...prev, messages: [...(prev.messages || []), msg] } : prev);
      return msg;
    }
    return null;
  };

  const updateStatus = async (status: string, updated_by = 'user-1') => {
    const res = await fetch(`/api/shipments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, updated_by }),
    });
    if (res.ok) await fetchShipment();
  };

  return { shipment, loading, error, refetch: fetchShipment, sendMessage, updateStatus };
}
