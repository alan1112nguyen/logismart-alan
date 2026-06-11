// LogiSmart AI Copilot — Context-aware logistics assistant
// Generates intelligent responses based on shipment state

import type { DatabaseState } from '../db/types';

export interface CopilotMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface CopilotContext {
  shipmentId?: string;
  db: DatabaseState;
}

// Rule-based response engine (production: replace with Gemini/OpenAI call)
export function getCopilotResponse(
  messages: CopilotMessage[],
  context: CopilotContext
): string {
  const lastUserMsg = [...messages].reverse().find(m => m.role === 'user')?.content?.toLowerCase() || '';
  const { shipmentId, db } = context;

  const shipment = shipmentId ? db.shipments.find(s => s.id === shipmentId) : null;
  const customer = shipment ? db.customers.find(c => c.id === shipment.customer_id) : null;

  // Greeting
  if (lastUserMsg.match(/^(hi|hello|hey|good morning|good afternoon)/)) {
    return `Hello! I'm your LogiSmart AI Copilot. I can help you with shipment status, document discrepancies, task management, and logistics queries.${shipment ? ` I can see you're working on shipment **${shipment.tracking_no}** for **${customer?.company_name || 'your customer'}**. How can I help?` : ' How can I assist you today?'}`;
  }

  // Health score / issues
  if (lastUserMsg.match(/health|score|issue|problem|risk|alert/)) {
    if (shipment) {
      const tasks = db.shipment_tasks.filter(t => t.shipment_id === shipmentId && t.status === 'Pending');
      const docs = db.shipment_documents.filter(d => d.shipment_id === shipmentId && d.status === 'Discrepancy');
      const approvals = db.shipment_approvals.filter(a => a.shipment_id === shipmentId && a.status === 'Pending');

      let resp = `**Health Score Analysis for ${shipment.tracking_no}** (${shipment.health_score_value}/100 — ${shipment.health_score})\n\n`;
      if (docs.length) resp += `⚠️ **${docs.length} document discrepancy(ies)** detected — needs immediate resolution.\n`;
      if (approvals.length) resp += `⏳ **${approvals.length} pending approval(s)** are blocking progress.\n`;
      if (tasks.length) resp += `📋 **${tasks.length} open task(s)** remain, including some overdue items.\n`;
      if (!docs.length && !approvals.length && !tasks.length) {
        resp += `✅ Everything looks good! No critical issues detected.`;
      }
      return resp;
    }
    return `To analyze health score issues, please open a specific shipment workspace and ask me again. I'll provide a detailed breakdown of all risk factors.`;
  }

  // Document questions
  if (lastUserMsg.match(/document|bl|si|ci|pl|certificate|invoice|packing|bill of lading|awb/)) {
    if (shipment) {
      const docs = db.shipment_documents.filter(d => d.shipment_id === shipmentId);
      if (docs.length === 0) return `No documents have been uploaded yet for shipment **${shipment.tracking_no}**. Go to the Documents tab to upload required files (SI, CI, PL, BL).`;

      const discrepancyDocs = docs.filter(d => d.status === 'Discrepancy');
      if (discrepancyDocs.length > 0) {
        return `I detected **${discrepancyDocs.length} document(s) with discrepancies**:\n\n${discrepancyDocs.map(d =>
          `• **${d.document_code}** (${d.name}): ${d.discrepancies.map((x: any) => x.message).join('; ')}`
        ).join('\n')}\n\n**Recommendation:** Request an amendment from the issuing party or verify source data before submission.`;
      }
      return `All **${docs.length} documents** for shipment **${shipment.tracking_no}** have been uploaded and verified. ✅`;
    }
    return `Document management is shipment-specific. Please open a shipment workspace and I'll analyze all documents for discrepancies and missing required files.`;
  }

  // ETA / schedule questions
  if (lastUserMsg.match(/eta|etd|arrival|depart|when|schedule|timeline|date/)) {
    if (shipment) {
      const eta = new Date(shipment.eta).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      const etd = new Date(shipment.etd).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      return `**Schedule for ${shipment.tracking_no}:**\n\n📤 **ETD:** ${etd} from ${shipment.origin}\n📥 **ETA:** ${eta} at ${shipment.destination}\n🚢 **Vessel:** ${shipment.vessel} (Voyage ${shipment.voyage})\n🏢 **Carrier:** ${shipment.carrier}\n\nCurrent status: **${shipment.status}**`;
    }
    return `Please open a specific shipment to view ETA/ETD details.`;
  }

  // Task / workflow questions
  if (lastUserMsg.match(/task|todo|action|assign|workflow|next step/)) {
    if (shipment) {
      const tasks = db.shipment_tasks.filter(t => t.shipment_id === shipmentId && t.status === 'Pending');
      if (tasks.length === 0) return `🎉 All tasks for **${shipment.tracking_no}** are completed! No pending actions.`;
      const now = new Date();
      const overdue = tasks.filter(t => t.due_date && new Date(t.due_date) < now);
      let resp = `**${tasks.length} pending task(s)** for ${shipment.tracking_no}:\n\n`;
      if (overdue.length) resp += `🚨 **${overdue.length} overdue:** ${overdue.map(t => t.title).join(', ')}\n\n`;
      resp += tasks.slice(0, 5).map(t => `• [${t.priority}] ${t.title} — Assigned to user ${t.assignee_id || 'Unassigned'}`).join('\n');
      return resp;
    }
    return `I can show you pending tasks if you open a shipment workspace.`;
  }

  // Payment questions
  if (lastUserMsg.match(/payment|invoice|charge|fee|amount|usd|vnd|due|pay/)) {
    if (shipment) {
      const payments = db.shipment_payments.filter(p => p.shipment_id === shipmentId);
      const pending = payments.filter(p => p.status === 'Pending');
      const total = payments.reduce((s, p) => s + p.amount, 0);
      const pendingTotal = pending.reduce((s, p) => s + p.amount, 0);
      return `**Payment Summary for ${shipment.tracking_no}:**\n\n💰 Total charges: **USD ${total.toLocaleString()}**\n⏳ Pending: **USD ${pendingTotal.toLocaleString()}** across ${pending.length} item(s)\n\n${pending.length > 0 ? `Pending items:\n${pending.map(p => `• ${p.description}: USD ${p.amount.toLocaleString()}`).join('\n')}` : '✅ All payments are settled.'}`;
    }
    return `Payment details are shipment-specific. Please open a shipment workspace.`;
  }

  // Default contextual response
  if (shipment) {
    return `I'm analyzing **${shipment.tracking_no}** for **${customer?.company_name}**. Could you clarify what you need help with? I can assist with:\n\n• 📄 Document review & discrepancy analysis\n• ✅ Task & approval tracking\n• 💰 Payment status\n• 🗓 ETA/ETD scheduling\n• ⚠️ Health score & risk alerts`;
  }

  return `I'm your LogiSmart AI Copilot. I can assist with:\n\n• 📄 Document discrepancy detection\n• ✅ Task & workflow management\n• 💰 Payment tracking\n• 🗓 Schedule monitoring\n• ⚠️ Shipment health alerts\n\nOpen a shipment workspace and ask me anything!`;
}
