'use client';
import React, { useState, useRef, useEffect } from 'react';

const CURRENT_USER = { id: 'user-1', name: 'Alex Mercer' };

interface Message {
  id: string;
  sender_id: string;
  content: string;
  author_name: string;
  author_avatar?: string;
  created_at: string;
  converted_to_type?: string | null;
}

interface ChatPanelProps {
  shipmentId: string;
  messages: Message[];
  onSend: (content: string) => Promise<void>;
  onConvertToTicket?: (msg: Message) => void;
}

export function ChatPanel({ shipmentId, messages, onSend, onConvertToTicket }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setSending(true);
    setInput('');
    await onSend(text);
    setSending(false);
  };

  const formatTime = (ts: string) =>
    new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-slate-600 text-sm py-8">No messages yet. Start the conversation.</div>
        )}
        {messages.map(msg => {
          const isOwn = msg.sender_id === CURRENT_USER.id;
          return (
            <div key={msg.id} className={`flex gap-3 group ${isOwn ? 'flex-row-reverse' : ''}`}>
              <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-700 flex-shrink-0">
                {msg.author_avatar ? (
                  <img src={msg.author_avatar} alt={msg.author_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-300 font-semibold">
                    {msg.author_name?.[0] || '?'}
                  </div>
                )}
              </div>
              <div className={`max-w-[75%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                <div className={`flex items-center gap-2 ${isOwn ? 'flex-row-reverse' : ''}`}>
                  <span className="text-xs font-medium text-slate-400">{msg.author_name}</span>
                  <span className="text-xs text-slate-600">{formatTime(msg.created_at)}</span>
                </div>
                <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  isOwn ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700'
                }`}>
                  {msg.content}
                </div>
                {/* Convert action */}
                {onConvertToTicket && !isOwn && (
                  <button
                    onClick={() => onConvertToTicket(msg)}
                    className="text-xs text-slate-600 hover:text-orange-400 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    → Convert to ticket
                  </button>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-slate-800 p-3">
        <div className="flex items-end gap-2 bg-slate-800 rounded-xl border border-slate-700 px-4 py-2 focus-within:border-blue-500 transition-colors">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder="Type a message... (Enter to send)"
            rows={1}
            className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-500 resize-none focus:outline-none leading-relaxed"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || sending}
            className="h-8 w-8 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
          >
            {sending ? (
              <svg className="w-4 h-4 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
