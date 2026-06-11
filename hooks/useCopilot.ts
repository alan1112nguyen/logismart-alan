'use client';
import { useState, useCallback } from 'react';

export interface CopilotMessage {
  role: 'user' | 'assistant';
  content: string;
}

export function useCopilot(shipmentId?: string) {
  const [messages, setMessages] = useState<CopilotMessage[]>([
    { role: 'assistant', content: "Hello! I'm your LogiSmart AI Copilot. Ask me anything about this shipment — documents, tasks, payments, or health score." }
  ]);
  const [loading, setLoading] = useState(false);

  const sendMessage = useCallback(async (content: string) => {
    const userMsg: CopilotMessage = { role: 'user', content };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setLoading(true);
    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, shipment_id: shipmentId }),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  }, [messages, shipmentId]);

  const reset = () => setMessages([{ role: 'assistant', content: "Hello! I'm your LogiSmart AI Copilot. How can I assist you today?" }]);

  return { messages, loading, sendMessage, reset };
}
