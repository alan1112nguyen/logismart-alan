'use client';
import React, { useState } from 'react';
import { useShipment } from '@/hooks/useShipment';
import { ShipmentHeader } from '@/components/ShipmentWorkspace/ShipmentHeader';
import { MilestoneStepper } from '@/components/ShipmentWorkspace/MilestoneStepper';
import { ChatPanel } from '@/components/Chat/ChatPanel';
import { DocumentsPanel } from '@/components/Documents/DocumentsPanel';
import { TasksPanel } from '@/components/Tasks/TasksPanel';
import { ApprovalsPanel } from '@/components/Approvals/ApprovalsPanel';
import { PaymentsPanel } from '@/components/Payments/PaymentsPanel';
import { TicketsPanel } from '@/components/Tickets/TicketsPanel';
import { CopilotPanel } from '@/components/Copilot/CopilotPanel';

const CURRENT_USER_ID = 'user-1';

const TABS = [
  { id: 'chat', label: 'Chat', icon: '💬' },
  { id: 'documents', label: 'Documents', icon: '📄' },
  { id: 'tasks', label: 'Tasks', icon: '✅' },
  { id: 'approvals', label: 'Approvals', icon: '🔐' },
  { id: 'payments', label: 'Payments', icon: '💰' },
  { id: 'tickets', label: 'Tickets', icon: '🎫' },
];

interface PageProps {
  params: { id: string };
}

export default function ShipmentWorkspacePage({ params }: PageProps) {
  const { id } = params;
  const { shipment, loading, error, refetch, sendMessage } = useShipment(id);
  const [activeTab, setActiveTab] = useState('chat');
  const [showCopilot, setShowCopilot] = useState(true);

  const handleConvertToTicket = async (msg: any) => {
    await fetch(`/api/shipments/${id}/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ from_message: true, content: msg.content, created_by: CURRENT_USER_ID }),
    });
    refetch();
    setActiveTab('tickets');
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading shipment workspace...</p>
        </div>
      </div>
    );
  }

  if (error || !shipment) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <p className="text-5xl mb-4">🚫</p>
          <p className="text-slate-300 font-medium">Shipment not found</p>
          <p className="text-slate-500 text-sm mt-1">{error}</p>
          <a href="/" className="mt-4 inline-block text-blue-400 hover:text-blue-300 text-sm transition-colors">← Back to Dashboard</a>
        </div>
      </div>
    );
  }

  // Count pending items per tab for badges
  const tabBadges: Record<string, number> = {
    tasks: (shipment.tasks || []).filter((t: any) => t.status === 'Pending').length,
    approvals: (shipment.approvals || []).filter((a: any) => a.status === 'Pending').length,
    payments: (shipment.payments || []).filter((p: any) => p.status === 'Pending').length,
    tickets: (shipment.tickets || []).filter((t: any) => t.status === 'Open').length,
    documents: (shipment.documents || []).filter((d: any) => d.status === 'Discrepancy').length,
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 overflow-hidden">
      {/* Shipment Header */}
      <ShipmentHeader shipment={shipment} />

      {/* Milestone Progress */}
      <MilestoneStepper milestones={shipment.milestones || []} />

      {/* Main workspace split */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: tab panel */}
        <div className="flex flex-col flex-1 overflow-hidden border-r border-slate-800">
          {/* Tab bar */}
          <div className="flex items-center gap-1 px-4 pt-3 border-b border-slate-800 shrink-0 overflow-x-auto">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-xs font-medium transition-all whitespace-nowrap border-b-2 ${
                  activeTab === tab.id
                    ? 'text-blue-400 border-blue-500 bg-blue-500/5'
                    : 'text-slate-500 border-transparent hover:text-slate-300 hover:bg-slate-800/50'
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
                {tabBadges[tab.id] > 0 && (
                  <span className={`min-w-4 h-4 px-1 rounded-full text-xs font-bold flex items-center justify-center ${activeTab === tab.id ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
                    {tabBadges[tab.id]}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'chat' && (
              <ChatPanel
                shipmentId={id}
                messages={shipment.messages || []}
                onSend={async (content) => { await sendMessage(CURRENT_USER_ID, content); }}
                onConvertToTicket={handleConvertToTicket}
              />
            )}
            {activeTab === 'documents' && (
              <DocumentsPanel shipmentId={id} documents={shipment.documents || []} onRefresh={refetch} />
            )}
            {activeTab === 'tasks' && (
              <TasksPanel shipmentId={id} tasks={shipment.tasks || []} onRefresh={refetch} />
            )}
            {activeTab === 'approvals' && (
              <ApprovalsPanel shipmentId={id} approvals={shipment.approvals || []} onRefresh={refetch} />
            )}
            {activeTab === 'payments' && (
              <PaymentsPanel shipmentId={id} payments={shipment.payments || []} summary={undefined} onRefresh={refetch} />
            )}
            {activeTab === 'tickets' && (
              <TicketsPanel shipmentId={id} tickets={shipment.tickets || []} onRefresh={refetch} />
            )}
          </div>
        </div>

        {/* Right: AI Copilot */}
        {showCopilot && (
          <div className="w-80 shrink-0 flex flex-col bg-slate-900/50 border-l border-slate-800">
            <CopilotPanel shipmentId={id} />
          </div>
        )}

        {/* Copilot toggle */}
        <button
          onClick={() => setShowCopilot(p => !p)}
          className="absolute right-0 top-1/2 -translate-y-1/2 w-5 bg-slate-800 border border-slate-700 border-r-0 rounded-l-lg py-3 flex items-center justify-center hover:bg-slate-700 transition-colors z-20"
          style={{ right: showCopilot ? '320px' : '0' }}
          title={showCopilot ? 'Hide Copilot' : 'Show Copilot'}
        >
          <svg className={`w-3 h-3 text-slate-400 transition-transform ${showCopilot ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
