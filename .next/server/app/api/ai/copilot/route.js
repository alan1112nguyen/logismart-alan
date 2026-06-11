"use strict";(()=>{var e={};e.id=86,e.ids=[86],e.modules={399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},2048:e=>{e.exports=require("fs")},5315:e=>{e.exports=require("path")},5201:(e,t,n)=>{n.r(t),n.d(t,{originalPathname:()=>h,patchFetch:()=>g,requestAsyncStorage:()=>p,routeModule:()=>d,serverHooks:()=>m,staticGenerationAsyncStorage:()=>u});var i={};n.r(i),n.d(i,{POST:()=>c});var a=n(9303),s=n(8716),r=n(670),o=n(7070),l=n(7395);async function c(e){let{messages:t,shipment_id:n}=await e.json();if(!t||!Array.isArray(t))return o.NextResponse.json({error:"messages array is required"},{status:400});let i=function(e,t){let n=[...e].reverse().find(e=>"user"===e.role)?.content?.toLowerCase()||"",{shipmentId:i,db:a}=t,s=i?a.shipments.find(e=>e.id===i):null,r=s?a.customers.find(e=>e.id===s.customer_id):null;if(n.match(/^(hi|hello|hey|good morning|good afternoon)/))return`Hello! I'm your LogiSmart AI Copilot. I can help you with shipment status, document discrepancies, task management, and logistics queries.${s?` I can see you're working on shipment **${s.tracking_no}** for **${r?.company_name||"your customer"}**. How can I help?`:" How can I assist you today?"}`;if(n.match(/health|score|issue|problem|risk|alert/)){if(s){let e=a.shipment_tasks.filter(e=>e.shipment_id===i&&"Pending"===e.status),t=a.shipment_documents.filter(e=>e.shipment_id===i&&"Discrepancy"===e.status),n=a.shipment_approvals.filter(e=>e.shipment_id===i&&"Pending"===e.status),r=`**Health Score Analysis for ${s.tracking_no}** (${s.health_score_value}/100 — ${s.health_score})

`;return t.length&&(r+=`⚠️ **${t.length} document discrepancy(ies)** detected — needs immediate resolution.
`),n.length&&(r+=`⏳ **${n.length} pending approval(s)** are blocking progress.
`),e.length&&(r+=`📋 **${e.length} open task(s)** remain, including some overdue items.
`),t.length||n.length||e.length||(r+=`✅ Everything looks good! No critical issues detected.`),r}return"To analyze health score issues, please open a specific shipment workspace and ask me again. I'll provide a detailed breakdown of all risk factors."}if(n.match(/document|bl|si|ci|pl|certificate|invoice|packing|bill of lading|awb/)){if(s){let e=a.shipment_documents.filter(e=>e.shipment_id===i);if(0===e.length)return`No documents have been uploaded yet for shipment **${s.tracking_no}**. Go to the Documents tab to upload required files (SI, CI, PL, BL).`;let t=e.filter(e=>"Discrepancy"===e.status);return t.length>0?`I detected **${t.length} document(s) with discrepancies**:

${t.map(e=>`• **${e.document_code}** (${e.name}): ${e.discrepancies.map(e=>e.message).join("; ")}`).join("\n")}

**Recommendation:** Request an amendment from the issuing party or verify source data before submission.`:`All **${e.length} documents** for shipment **${s.tracking_no}** have been uploaded and verified. ✅`}return"Document management is shipment-specific. Please open a shipment workspace and I'll analyze all documents for discrepancies and missing required files."}if(n.match(/eta|etd|arrival|depart|when|schedule|timeline|date/)){if(s){let e=new Date(s.eta).toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"}),t=new Date(s.etd).toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"});return`**Schedule for ${s.tracking_no}:**

📤 **ETD:** ${t} from ${s.origin}
📥 **ETA:** ${e} at ${s.destination}
🚢 **Vessel:** ${s.vessel} (Voyage ${s.voyage})
🏢 **Carrier:** ${s.carrier}

Current status: **${s.status}**`}return"Please open a specific shipment to view ETA/ETD details."}if(n.match(/task|todo|action|assign|workflow|next step/)){if(s){let e=a.shipment_tasks.filter(e=>e.shipment_id===i&&"Pending"===e.status);if(0===e.length)return`🎉 All tasks for **${s.tracking_no}** are completed! No pending actions.`;let t=new Date,n=e.filter(e=>e.due_date&&new Date(e.due_date)<t),r=`**${e.length} pending task(s)** for ${s.tracking_no}:

`;return n.length&&(r+=`🚨 **${n.length} overdue:** ${n.map(e=>e.title).join(", ")}

`),r+=e.slice(0,5).map(e=>`• [${e.priority}] ${e.title} — Assigned to user ${e.assignee_id||"Unassigned"}`).join("\n")}return"I can show you pending tasks if you open a shipment workspace."}if(n.match(/payment|invoice|charge|fee|amount|usd|vnd|due|pay/)){if(s){let e=a.shipment_payments.filter(e=>e.shipment_id===i),t=e.filter(e=>"Pending"===e.status),n=e.reduce((e,t)=>e+t.amount,0),r=t.reduce((e,t)=>e+t.amount,0);return`**Payment Summary for ${s.tracking_no}:**

💰 Total charges: **USD ${n.toLocaleString()}**
⏳ Pending: **USD ${r.toLocaleString()}** across ${t.length} item(s)

${t.length>0?`Pending items:
${t.map(e=>`• ${e.description}: USD ${e.amount.toLocaleString()}`).join("\n")}`:"✅ All payments are settled."}`}return"Payment details are shipment-specific. Please open a shipment workspace."}return s?`I'm analyzing **${s.tracking_no}** for **${r?.company_name}**. Could you clarify what you need help with? I can assist with:

• 📄 Document review & discrepancy analysis
• ✅ Task & approval tracking
• 💰 Payment status
• 🗓 ETA/ETD scheduling
• ⚠️ Health score & risk alerts`:`I'm your LogiSmart AI Copilot. I can assist with:

• 📄 Document discrepancy detection
• ✅ Task & workflow management
• 💰 Payment tracking
• 🗓 Schedule monitoring
• ⚠️ Shipment health alerts

Open a shipment workspace and ask me anything!`}(t,{shipmentId:n,db:(0,l.z)()});return o.NextResponse.json({response:i,role:"assistant"})}let d=new a.AppRouteRouteModule({definition:{kind:s.x.APP_ROUTE,page:"/api/ai/copilot/route",pathname:"/api/ai/copilot",filename:"route",bundlePath:"app/api/ai/copilot/route"},resolvedPagePath:"C:\\Users\\HP\\.gemini\\antigravity\\scratch\\logismart\\app\\api\\ai\\copilot\\route.ts",nextConfigOutput:"",userland:i}),{requestAsyncStorage:p,staticGenerationAsyncStorage:u,serverHooks:m}=d,h="/api/ai/copilot/route";function g(){return(0,r.patchFetch)({serverHooks:m,staticGenerationAsyncStorage:u})}}};var t=require("../../../../webpack-runtime.js");t.C(e);var n=e=>t(t.s=e),i=t.X(0,[276,972,395],()=>n(5201));module.exports=i})();