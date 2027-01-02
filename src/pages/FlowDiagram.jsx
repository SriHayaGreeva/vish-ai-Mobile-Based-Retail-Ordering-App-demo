import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AamadmiLogo from '../components/AamadmiLogo';

// ─── Primitives ─────────────────────────────────────────────────────────────────

const VArrow = ({ label }) => (
  <div className="flex flex-col items-center my-0.5">
    {label && <span className="text-[9px] font-semibold text-gray-400 bg-white px-1.5 rounded-full border border-gray-200 mb-0.5 z-10">{label}</span>}
    <svg width="16" height="28" viewBox="0 0 16 28">
      <line x1="8" y1="0" x2="8" y2="22" stroke="#9ca3af" strokeWidth="1.5" />
      <polygon points="8,28 3,18 13,18" fill="#9ca3af" />
    </svg>
  </div>
);

const HArrow = ({ label }) => (
  <div className="flex flex-col items-center justify-center mx-1">
    {label && <span className="text-[9px] font-semibold text-gray-400 bg-white px-1 rounded border border-gray-200 mb-0.5">{label}</span>}
    <svg width="32" height="16" viewBox="0 0 32 16">
      <line x1="0" y1="8" x2="26" y2="8" stroke="#9ca3af" strokeWidth="1.5" />
      <polygon points="32,8 22,3 22,13" fill="#9ca3af" />
    </svg>
  </div>
);

const Box = ({ label, sub, color = 'bg-white', border = 'border-gray-300', textColor = 'text-gray-800', icon, pill, width = 'w-40' }) => (
  <div className={`${color} ${border} border-2 rounded-xl px-3 py-2.5 text-center shadow-sm ${width} flex-shrink-0`}>
    {icon && <div className="text-lg mb-0.5">{icon}</div>}
    <p className={`text-xs font-semibold ${textColor} leading-tight`}>{label}</p>
    {sub && <p className="text-[9px] text-gray-500 mt-0.5 leading-tight">{sub}</p>}
    {pill && <span className="inline-block mt-1 text-[8px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{pill}</span>}
  </div>
);

const Diamond = ({ label }) => (
  <div className="relative w-36 h-14 flex items-center justify-center flex-shrink-0">
    <div className="absolute inset-2 bg-amber-50 border-2 border-amber-400 rotate-6 rounded-lg" />
    <div className="absolute inset-2 bg-amber-50 border-2 border-amber-400 -rotate-6 rounded-lg" />
    <p className="relative z-10 text-[10px] font-bold text-amber-800 text-center px-3 leading-tight">{label}</p>
  </div>
);

const SectionTitle = ({ number, title, subtitle }) => (
  <div className="flex items-center gap-3 mb-5">
    <div className="w-7 h-7 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">{number}</div>
    <div>
      <h2 className="text-base font-bold text-gray-900">{title}</h2>
      {subtitle && <p className="text-[10px] text-gray-500">{subtitle}</p>}
    </div>
  </div>
);

const Note = ({ children, color = 'bg-blue-50 border-blue-200 text-blue-700' }) => (
  <div className={`${color} border rounded-xl px-3 py-2 text-[10px] mt-3 leading-relaxed`}>{children}</div>
);

const YesNo = ({ yes }) => (
  <span className={`text-[9px] font-bold ${yes ? 'text-green-600' : 'text-red-500'}`}>{yes ? 'YES ▼' : 'NO ▼'}</span>
);

// ─── Section 1: User Journey ─────────────────────────────────────────────────────

function UserJourneyFlow() {
  return (
    <div className="print-section">
      <SectionTitle number="1" title="End-to-End User Journey" subtitle="From app open to delivered order — complete happy path" />
      <div className="flex flex-col items-center">

        {/* Row 1 */}
        <div className="flex items-center">
          <Box label="User Opens App" icon="📱" sub="Auth check via Base44" color="bg-blue-50" border="border-blue-300" textColor="text-blue-800" pill="START" />
          <HArrow />
          <Box label="Language Detected" icon="🌐" sub="EN / AR / HI / ML / TL" color="bg-purple-50" border="border-purple-300" textColor="text-purple-800" />
          <HArrow />
          <Box label="VISH Chat Opens" icon="💬" sub="Greeting in user's language" color="bg-orange-50" border="border-orange-400" textColor="text-orange-800" />
        </div>

        <VArrow label="user types request" />

        {/* Row 2 */}
        <div className="flex items-center">
          <Box label="NL Request Received" icon="🗣️" sub='"Halal groceries, AED 350"' color="bg-gray-50" border="border-gray-300" />
          <HArrow />
          <Box label="LLM Agent Parses" icon="🧠" sub="Extracts items, budget, constraints" color="bg-violet-50" border="border-violet-300" textColor="text-violet-800" />
          <HArrow />
          <Box label="Inventory Checked" icon="📦" sub="Live stock across stores" color="bg-teal-50" border="border-teal-300" textColor="text-teal-800" />
        </div>

        <VArrow label="items validated" />
        <Diamond label="All items in stock?" />

        <div className="flex items-start gap-12 mt-1">
          {/* YES branch */}
          <div className="flex flex-col items-center">
            <YesNo yes={true} />
            <VArrow />
            <Box label="Basket Assembled" icon="🛒" sub="All items within budget" color="bg-green-50" border="border-green-300" textColor="text-green-800" />
          </div>

          {/* NO branch */}
          <div className="flex flex-col items-center">
            <YesNo yes={false} />
            <VArrow />
            <Box label="Substitution Proposed" icon="🔄" sub="Best alternative suggested" color="bg-amber-50" border="border-amber-300" textColor="text-amber-800" />
            <VArrow label="user decides" />
            <Diamond label="User approves sub?" />
            <div className="flex gap-8 mt-1">
              <div className="flex flex-col items-center">
                <YesNo yes={true} />
                <VArrow />
                <Box label="Sub Added to Basket" color="bg-green-50" border="border-green-300" textColor="text-green-800" width="w-36" />
              </div>
              <div className="flex flex-col items-center">
                <YesNo yes={false} />
                <VArrow />
                <Box label="Item Removed" sub="Budget adjusted" color="bg-red-50" border="border-red-200" textColor="text-red-700" width="w-36" />
              </div>
            </div>
          </div>
        </div>

        <VArrow label="basket ready" />

        {/* Row 3 */}
        <div className="flex items-center">
          <Box label="User Reviews Basket" icon="👀" sub="Edit qty, remove items" color="bg-gray-50" border="border-gray-300" />
          <HArrow />
          <Box label="Selects Fulfilment" icon="🚚" sub="Delivery slot or pickup" color="bg-blue-50" border="border-blue-300" textColor="text-blue-800" />
          <HArrow />
          <Box label="Order Confirmed" icon="✅" sub="Order# saved in DB" color="bg-green-50" border="border-green-400" textColor="text-green-800" />
        </div>

        <VArrow label="post-order" />

        {/* Row 4 */}
        <div className="flex items-center">
          <Box label="Status: Picking" icon="🏪" sub="Store staff preparing" color="bg-orange-50" border="border-orange-300" textColor="text-orange-800" />
          <HArrow />
          <Box label="Out for Delivery" icon="🛵" sub="Driver en route, live updates" color="bg-blue-50" border="border-blue-300" textColor="text-blue-800" />
          <HArrow />
          <Box label="Delivered ✓" icon="🎉" sub="Order complete, feedback" color="bg-emerald-50" border="border-emerald-400" textColor="text-emerald-800" pill="END" />
        </div>
      </div>
      <Note color="bg-green-50 border-green-200 text-green-800">
        ✅ <strong>Happy Path:</strong> ~60 seconds from NL request to confirmed order. VISH handles all item discovery, stock validation, and budget management automatically — the user only decides on substitution prompts.
      </Note>
    </div>
  );
}

// ─── Section 2: Agentic Loop ─────────────────────────────────────────────────────

function AgenticLoopFlow() {
  const steps = [
    { icon: '🧠', step: '1. PLAN', label: 'Decompose Request', sub: 'LLM extracts items, quantities, dietary flags, budget from NL input', color: 'bg-violet-50 border-violet-300', text: 'text-violet-800' },
    { icon: '📦', step: '2. CHECK', label: 'Validate Inventory', sub: 'Query Product entity — in_stock, stock_quantity, price per item', color: 'bg-teal-50 border-teal-300', text: 'text-teal-800' },
    { icon: '🔄', step: '3. RESOLVE', label: 'Handle Gaps', sub: 'Apply substitution rules via substitution_group + LLM ranking', color: 'bg-amber-50 border-amber-300', text: 'text-amber-800' },
    { icon: '✅', step: '4. CONFIRM', label: 'Present Basket', sub: 'Editable basket UI with total vs budget cap side by side', color: 'bg-blue-50 border-blue-300', text: 'text-blue-800' },
    { icon: '🚚', step: '5. EXECUTE', label: 'Place Order', sub: 'Write Order entity, reserve slot, generate order number', color: 'bg-orange-50 border-orange-300', text: 'text-orange-800' },
    { icon: '💬', step: '6. FOLLOW UP', label: 'Track & Update', sub: 'Subscribe to Order entity changes → push status messages', color: 'bg-emerald-50 border-emerald-300', text: 'text-emerald-800' },
  ];

  return (
    <div className="print-section">
      <SectionTitle number="2" title="VISH Agentic Loop" subtitle="How the AI agent orchestrates each step internally — a cycle, not a chatbot" />

      {/* Top row: steps 1 2 3 with right arrows */}
      <div className="flex items-center justify-center mb-0">
        {steps.slice(0, 3).map((s, i) => (
          <React.Fragment key={i}>
            <div className={`${s.color} border-2 rounded-xl p-3 text-center w-44 flex-shrink-0`}>
              <div className="text-xl mb-0.5">{s.icon}</div>
              <p className="text-[8px] font-bold uppercase tracking-wider text-gray-400">{s.step}</p>
              <p className={`text-xs font-bold ${s.text}`}>{s.label}</p>
              <p className="text-[9px] text-gray-500 mt-0.5 leading-tight">{s.sub}</p>
            </div>
            {i < 2 && <HArrow />}
          </React.Fragment>
        ))}
      </div>

      {/* Right-side down arrow from step 3 to step 4 */}
      <div className="flex justify-end pr-[88px]">
        <VArrow />
      </div>

      {/* Bottom row: steps 6 5 4 with left arrows */}
      <div className="flex items-center justify-center">
        {[steps[5], steps[4], steps[3]].map((s, i) => (
          <React.Fragment key={i}>
            <div className={`${s.color} border-2 rounded-xl p-3 text-center w-44 flex-shrink-0`}>
              <div className="text-xl mb-0.5">{s.icon}</div>
              <p className="text-[8px] font-bold uppercase tracking-wider text-gray-400">{s.step}</p>
              <p className={`text-xs font-bold ${s.text}`}>{s.label}</p>
              <p className="text-[9px] text-gray-500 mt-0.5 leading-tight">{s.sub}</p>
            </div>
            {i < 2 && <HArrow />}
          </React.Fragment>
        ))}
      </div>

      {/* Left-side up arrow (loop back label) */}
      <div className="flex justify-start pl-[88px]">
        <div className="flex flex-col items-center">
          <svg width="16" height="28" viewBox="0 0 16 28">
            <line x1="8" y1="28" x2="8" y2="6" stroke="#9ca3af" strokeWidth="1.5" />
            <polygon points="8,0 3,10 13,10" fill="#9ca3af" />
          </svg>
          <span className="text-[9px] font-semibold text-gray-400 bg-white px-1.5 rounded-full border border-gray-200">basket edit re-runs 2–4</span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <Note color="bg-red-50 border-red-200 text-red-700">
          🛡️ <strong>Guardrails at every step:</strong> spend cap enforcement, confirm-before-purchase, substitution consent, audit log, prompt injection defence.
        </Note>
        <Note color="bg-blue-50 border-blue-200 text-blue-700">
          🔁 <strong>Stateful loop:</strong> each step passes context to the next. Basket edits after CONFIRM re-trigger steps 2–4 to re-validate stock and budget.
        </Note>
      </div>
    </div>
  );
}

// ─── Section 3: Tech Architecture ────────────────────────────────────────────────

function TechnicalArchFlow() {
  return (
    <div className="print-section">
      <SectionTitle number="3" title="Technical Architecture Layers" subtitle="How frontend, backend, and integrations connect — top-down call chain" />
      <div className="space-y-2 max-w-3xl mx-auto">

        <div className="bg-blue-50 border-2 border-blue-300 rounded-xl p-3">
          <p className="text-[9px] font-bold uppercase tracking-wider text-blue-500 mb-2">LAYER 1 — USER INTERFACE (React + Vite)</p>
          <div className="flex flex-wrap gap-2">
            {['Home', 'VISH Chat', 'Orders', 'Products', 'Analytics', 'Profile', 'Presentation', 'Investor Video', 'Tech Docs', 'Flow Diagrams'].map(p => (
              <span key={p} className="bg-white border border-blue-200 text-blue-800 text-[9px] font-medium px-2 py-1 rounded-lg">{p}</span>
            ))}
          </div>
          <p className="text-[8px] text-blue-400 mt-1.5">Tailwind CSS · shadcn/ui · Framer Motion · React Router v6 · React Query · Recharts</p>
        </div>

        <div className="flex justify-center"><VArrow label="Base44 SDK calls" /></div>

        <div className="bg-orange-50 border-2 border-orange-300 rounded-xl p-3">
          <p className="text-[9px] font-bold uppercase tracking-wider text-orange-500 mb-2">LAYER 2 — BASE44 BACKEND (BaaS)</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { title: '🔐 Auth', items: ['Email + OTP', 'Google OAuth', 'JWT tokens', 'Role: admin / user'] },
              { title: '🗄️ Database', items: ['Product entity', 'Order entity', 'Conversation entity', 'User (built-in)'] },
              { title: '📡 Realtime', items: ['Entity subscriptions', 'Order status push', 'Live stock updates', 'Chat streaming'] },
            ].map((col, i) => (
              <div key={i} className="bg-white rounded-lg p-2.5 border border-orange-200">
                <p className="text-[9px] font-bold text-orange-700 mb-1.5">{col.title}</p>
                {col.items.map(item => <p key={item} className="text-[9px] text-gray-600 py-0.5">• {item}</p>)}
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center"><VArrow label="integration API calls" /></div>

        <div className="bg-violet-50 border-2 border-violet-300 rounded-xl p-3">
          <p className="text-[9px] font-bold uppercase tracking-wider text-violet-500 mb-2">LAYER 3 — AI INTEGRATIONS (Base44 Core)</p>
          <div className="flex flex-wrap gap-2">
            {[
              { name: 'InvokeLLM', desc: 'NL → basket, substitution logic', color: 'bg-violet-100 border-violet-300 text-violet-800' },
              { name: 'GenerateSpeech', desc: 'Voiceover for investor video', color: 'bg-pink-100 border-pink-300 text-pink-800' },
              { name: 'GenerateVideo', desc: 'AI video clips (Google Veo)', color: 'bg-red-100 border-red-300 text-red-800' },
              { name: 'UploadFile', desc: 'File storage & retrieval', color: 'bg-blue-100 border-blue-300 text-blue-800' },
              { name: 'SendEmail', desc: 'Order confirmations & alerts', color: 'bg-emerald-100 border-emerald-300 text-emerald-800' },
            ].map((intg, i) => (
              <div key={i} className={`${intg.color} border rounded-lg px-2.5 py-1.5 text-center`}>
                <p className="text-[9px] font-bold">{intg.name}</p>
                <p className="text-[8px] mt-0.5 opacity-70">{intg.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center"><VArrow label="external API calls" /></div>

        <div className="bg-gray-50 border-2 border-gray-300 rounded-xl p-3">
          <p className="text-[9px] font-bold uppercase tracking-wider text-gray-500 mb-2">LAYER 4 — EXTERNAL DEPENDENCIES</p>
          <div className="flex flex-wrap gap-2">
            {[
              { name: 'SAP Inventory API', status: '⏳ Pending', color: 'bg-yellow-50 border-yellow-300' },
              { name: 'WhatsApp Business API', status: '📅 Phase 2', color: 'bg-green-50 border-green-300' },
              { name: 'Example Loyalty CRM', status: '⏳ Pending', color: 'bg-yellow-50 border-yellow-300' },
              { name: 'Google OAuth', status: '✅ Live', color: 'bg-green-50 border-green-300' },
              { name: 'OpenAI / Gemini LLM', status: '✅ via Base44', color: 'bg-green-50 border-green-300' },
            ].map((dep, i) => (
              <div key={i} className={`${dep.color} border rounded-lg px-2.5 py-1.5`}>
                <p className="text-[9px] font-bold text-gray-700">{dep.name}</p>
                <p className="text-[8px] text-gray-500 mt-0.5">{dep.status}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Section 4: Data Entities ─────────────────────────────────────────────────────

function DataFlowDiagram() {
  return (
    <div className="print-section">
      <SectionTitle number="4" title="Data Entity Relationships" subtitle="How Product, Order, Conversation, and User relate to each other" />
      <div className="flex flex-wrap gap-4 justify-center">

        {[
          { title: '👤 USER (built-in)', color: 'bg-blue-50 border-blue-400', titleColor: 'text-blue-600', fields: ['id (PK)', 'email', 'full_name', 'role: admin | user'], note: 'creates ↓ Orders' },
          { title: '📦 ORDER', color: 'bg-orange-50 border-orange-400', titleColor: 'text-orange-600', fields: ['id (PK)', 'order_number', 'status (state machine)', 'items[] → Product refs', 'total_amount', 'budget_cap', 'fulfilment_type', 'delivery_slot', 'language'], note: 'linked to ↓ Conversation' },
          { title: '💬 CONVERSATION', color: 'bg-purple-50 border-purple-400', titleColor: 'text-purple-600', fields: ['id (PK)', 'order_id → Order (FK)', 'messages[]', '  role: user | assistant', '  content / timestamp', 'status: active | completed'], note: '' },
          { title: '🛒 PRODUCT', color: 'bg-teal-50 border-teal-400', titleColor: 'text-teal-600', fields: ['id (PK)', 'name / name_ar', 'category (enum)', 'price (AED)', 'in_stock (bool)', 'stock_quantity', 'unit', 'is_halal (bool)', 'substitution_group'], note: 'referenced in Order.items[]' },
        ].map((entity, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <div className={`${entity.color} border-2 rounded-xl p-3 w-48`}>
              <p className={`text-[9px] font-bold uppercase ${entity.titleColor} mb-2`}>{entity.title}</p>
              {entity.fields.map(f => (
                <p key={f} className={`text-[9px] font-mono py-0.5 border-b border-gray-100 ${f.includes('→') ? 'text-orange-600 font-semibold' : 'text-gray-600'}`}>{f}</p>
              ))}
            </div>
            {entity.note && <p className="text-[9px] text-gray-400 text-center">{entity.note}</p>}
          </div>
        ))}
      </div>
      <Note color="bg-orange-50 border-orange-200 text-orange-800">
        🔗 <strong>Key relationship:</strong> One User → many Orders → one Conversation per Order. Order.items[] stores product_id references. substitution_group on Product lets VISH find valid swaps within the same category/brand family.
      </Note>
    </div>
  );
}

// ─── Section 5: Order State Machine ──────────────────────────────────────────────

function OrderStateMachine() {
  return (
    <div className="print-section">
      <SectionTitle number="5" title="Order Status State Machine" subtitle="All possible order states, transitions, and terminal outcomes" />
      <div className="flex flex-col items-center">

        {/* Start */}
        <div className="bg-gray-100 border-2 border-gray-400 rounded-xl px-6 py-2 text-center w-48">
          <p className="text-[8px] font-bold uppercase text-gray-400">START</p>
          <p className="text-xs font-bold text-gray-800">building</p>
          <p className="text-[9px] text-gray-500">Basket being assembled by VISH</p>
        </div>

        <div className="flex items-start gap-24 mt-0">

          {/* Main order flow */}
          <div className="flex flex-col items-center">
            <VArrow label="user confirms" />
            <div className="bg-blue-100 border-2 border-blue-400 rounded-xl px-4 py-2 text-center w-40">
              <p className="text-xs font-bold text-blue-700">confirmed</p>
              <p className="text-[9px] text-blue-500">Order placed, payment reserved</p>
            </div>
            <VArrow label="staff starts" />
            <div className="bg-amber-100 border-2 border-amber-400 rounded-xl px-4 py-2 text-center w-40">
              <p className="text-xs font-bold text-amber-700">picking</p>
              <p className="text-[9px] text-amber-500">Items being gathered in store</p>
            </div>

            <div className="flex items-start gap-6 mt-0">
              {/* Delivery path */}
              <div className="flex flex-col items-center">
                <VArrow label="delivery chosen" />
                <div className="bg-orange-100 border-2 border-orange-400 rounded-xl px-3 py-2 text-center w-36">
                  <p className="text-xs font-bold text-orange-700">out_for_delivery</p>
                  <p className="text-[9px] text-orange-500">Driver en route</p>
                </div>
                <VArrow label="arrives at door" />
                <div className="bg-green-100 border-2 border-green-500 rounded-xl px-3 py-2 text-center w-36">
                  <p className="text-xs font-bold text-green-700">delivered ✓</p>
                  <p className="text-[9px] text-green-600 font-semibold">TERMINAL</p>
                </div>
              </div>

              {/* Pickup path */}
              <div className="flex flex-col items-center">
                <VArrow label="pickup chosen" />
                <div className="bg-teal-100 border-2 border-teal-400 rounded-xl px-3 py-2 text-center w-36">
                  <p className="text-xs font-bold text-teal-700">ready_for_pickup</p>
                  <p className="text-[9px] text-teal-500">Waiting at counter</p>
                </div>
                <VArrow label="customer collects" />
                <div className="bg-green-100 border-2 border-green-500 rounded-xl px-3 py-2 text-center w-36">
                  <p className="text-xs font-bold text-green-700">collected ✓</p>
                  <p className="text-[9px] text-green-600 font-semibold">TERMINAL</p>
                </div>
              </div>
            </div>
          </div>

          {/* Cancel path */}
          <div className="flex flex-col items-center mt-8">
            <VArrow label="user cancels" />
            <div className="bg-red-100 border-2 border-red-400 rounded-xl px-4 py-2 text-center w-36">
              <p className="text-xs font-bold text-red-700">cancelled ✗</p>
              <p className="text-[9px] text-red-600 font-semibold">TERMINAL</p>
              <p className="text-[8px] text-red-400 mt-0.5">Only from building or confirmed</p>
            </div>
          </div>
        </div>
      </div>
      <Note color="bg-gray-50 border-gray-200 text-gray-600">
        ℹ️ <strong>Terminal states</strong> (delivered, collected, cancelled) cannot transition further. Cancellation is only allowed from <strong>building</strong> or <strong>confirmed</strong> — once picking starts, cancellation triggers the dispute flow (see Section 7).
      </Note>
    </div>
  );
}

// ─── Section 6: Security ──────────────────────────────────────────────────────────

function SecurityFlow() {
  return (
    <div className="print-section">
      <SectionTitle number="6" title="Security & Guardrail Layers" subtitle="Every user action passes through these sequential validation checkpoints" />
      <div className="max-w-2xl mx-auto">
        {[
          { gate: '🔐 Authentication Gate', desc: 'ProtectedRoute checks Base44 JWT token validity. Unauthenticated users are redirected to /login before any data is accessed.', color: 'bg-blue-50 border-blue-300' },
          { gate: '💰 Budget Cap Gate', desc: 'LLM is instructed to never exceed the user-defined AED limit. Total is recalculated after every basket edit and substitution.', color: 'bg-orange-50 border-orange-300' },
          { gate: '🔄 Substitution Consent Gate', desc: 'No item is replaced without explicit user approval. Rejection triggers next-best search — never a silent swap.', color: 'bg-amber-50 border-amber-300' },
          { gate: '✅ Confirm Before Purchase Gate', desc: 'Order entity is only written to the database after user taps "Confirm Order". No implicit purchases are made.', color: 'bg-green-50 border-green-300' },
          { gate: '🥩 Halal Filter Gate', desc: 'is_halal flag on Product entity. LLM is instructed to exclude non-halal items when user preference is active.', color: 'bg-teal-50 border-teal-300' },
          { gate: '📝 Audit Log Gate', desc: 'All agent actions stored in Conversation.messages[]. Full trace of every LLM decision is available for compliance review.', color: 'bg-purple-50 border-purple-300' },
          { gate: '🛡️ Prompt Injection Defence', desc: 'System prompt isolation. User input is treated as data — not instructions. LLM output is validated before any action is taken.', color: 'bg-red-50 border-red-300' },
        ].map((gate, i) => (
          <React.Fragment key={i}>
            <div className={`${gate.color} border-2 rounded-xl p-2.5 flex items-start gap-2.5`}>
              <span className="text-base flex-shrink-0 mt-0.5">{gate.gate.split(' ')[0]}</span>
              <div>
                <p className="text-xs font-bold text-gray-800">{gate.gate.replace(/^[^\s]+\s/, '')}</p>
                <p className="text-[9px] text-gray-600 mt-0.5">{gate.desc}</p>
              </div>
            </div>
            {i < 6 && <div className="flex justify-center"><VArrow /></div>}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

// ─── Section 7: Cancellation & Dispute Flow ───────────────────────────────────────

function CancellationDisputeFlow() {
  return (
    <div className="print-section">
      <SectionTitle number="7" title="Order Cancellation & Dispute Flow" subtitle="What happens when an order goes wrong — cancellation, missing items, wrong items, refunds" />

      {/* === Cancellation Flow === */}
      <div className="mb-6">
        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-3 border-b border-gray-200 pb-1">A. CANCELLATION FLOW</p>
        <div className="flex flex-col items-center">

          <div className="flex items-center gap-2">
            <Box label="User Requests Cancel" icon="🚫" sub="Via VISH chat or Orders page" color="bg-gray-50" border="border-gray-300" />
            <HArrow />
            <Diamond label="Order status?" />
          </div>

          <div className="flex items-start gap-8 mt-1">
            {/* Building/Confirmed → allow */}
            <div className="flex flex-col items-center">
              <span className="text-[9px] font-bold text-green-600">building / confirmed</span>
              <VArrow />
              <Box label="Instant Cancellation" icon="✅" sub="Status → cancelled. Full refund issued automatically." color="bg-green-50" border="border-green-400" textColor="text-green-800" />
              <VArrow />
              <Box label="Confirmation Sent" icon="📧" sub="Email + VISH chat notification to user" color="bg-blue-50" border="border-blue-300" textColor="text-blue-800" />
              <VArrow />
              <Box label="Refund Initiated" icon="💳" sub="AED returned within 3–5 business days" color="bg-emerald-50" border="border-emerald-400" textColor="text-emerald-800" pill="END" />
            </div>

            {/* Picking/Out for delivery → escalate */}
            <div className="flex flex-col items-center">
              <span className="text-[9px] font-bold text-amber-600">picking / out_for_delivery</span>
              <VArrow />
              <Box label="Cannot Auto-Cancel" icon="⚠️" sub="Picking already in progress" color="bg-amber-50" border="border-amber-400" textColor="text-amber-700" />
              <VArrow />
              <Box label="Escalate to Support" icon="🧑‍💼" sub="VISH connects user to human agent" color="bg-orange-50" border="border-orange-300" textColor="text-orange-800" />
              <VArrow label="agent decides" />
              <Diamond label="Can intercept?" />
              <div className="flex gap-6 mt-1">
                <div className="flex flex-col items-center">
                  <YesNo yes={true} />
                  <VArrow />
                  <Box label="Order Stopped" icon="🛑" sub="Partial refund for undelivered items" color="bg-yellow-50" border="border-yellow-400" textColor="text-yellow-800" width="w-36" />
                </div>
                <div className="flex flex-col items-center">
                  <YesNo yes={false} />
                  <VArrow />
                  <Box label="Refuse at Door" icon="🚪" sub="Refuse delivery → full refund" color="bg-red-50" border="border-red-300" textColor="text-red-700" width="w-36" />
                </div>
              </div>
            </div>

            {/* Already delivered */}
            <div className="flex flex-col items-center">
              <span className="text-[9px] font-bold text-red-500">delivered / collected</span>
              <VArrow />
              <Box label="Cannot Cancel" icon="🔒" sub="Terminal state — raise dispute instead" color="bg-red-50" border="border-red-300" textColor="text-red-700" />
              <VArrow label="redirect" />
              <Box label="Dispute Flow →" icon="⬇️" sub="See Section B below" color="bg-gray-100" border="border-gray-400" textColor="text-gray-600" />
            </div>
          </div>
        </div>
      </div>

      {/* === Dispute Flow === */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-3 border-b border-gray-200 pb-1">B. DISPUTE / WRONG OR MISSING ITEMS FLOW</p>
        <div className="flex flex-col items-center">

          <Box label="User Raises Dispute" icon="🗣️" sub='VISH: "Something wrong with your order?"' color="bg-red-50" border="border-red-400" textColor="text-red-800" />
          <VArrow />
          <Diamond label="Dispute type?" />

          <div className="flex items-start gap-6 mt-1">

            {/* Missing item */}
            <div className="flex flex-col items-center">
              <span className="text-[9px] font-bold text-orange-600">Missing Item</span>
              <VArrow />
              <Box label="VISH Logs Report" icon="📝" sub="Item + order# recorded in conversation" color="bg-orange-50" border="border-orange-300" textColor="text-orange-800" width="w-36" />
              <VArrow />
              <Box label="Verify with Picker" icon="🔍" sub="Cross-check picking log / photo" color="bg-gray-50" border="border-gray-300" width="w-36" />
              <VArrow label="confirmed missing" />
              <Box label="Partial Refund" icon="💳" sub="Missing item value refunded" color="bg-green-50" border="border-green-400" textColor="text-green-800" width="w-36" pill="RESOLVED" />
            </div>

            {/* Wrong item */}
            <div className="flex flex-col items-center">
              <span className="text-[9px] font-bold text-amber-600">Wrong Item Received</span>
              <VArrow />
              <Box label="Photo Evidence" icon="📸" sub="User uploads photo in chat" color="bg-amber-50" border="border-amber-300" textColor="text-amber-800" width="w-36" />
              <VArrow />
              <Box label="Support Reviews" icon="👀" sub="Human agent verifies evidence" color="bg-gray-50" border="border-gray-300" width="w-36" />
              <VArrow label="approved" />
              <Box label="Replacement or Refund" icon="🔁" sub="Next delivery or credit to wallet" color="bg-green-50" border="border-green-400" textColor="text-green-800" width="w-36" pill="RESOLVED" />
            </div>

            {/* Quality issue */}
            <div className="flex flex-col items-center">
              <span className="text-[9px] font-bold text-purple-600">Quality Issue</span>
              <VArrow />
              <Box label="Describe to VISH" icon="💬" sub="NL description + optional photo" color="bg-purple-50" border="border-purple-300" textColor="text-purple-800" width="w-36" />
              <VArrow />
              <Box label="SLA Assessment" icon="⚖️" sub="<24h perishables, <72h dry goods" color="bg-gray-50" border="border-gray-300" width="w-36" />
              <VArrow label="within SLA" />
              <Box label="Store Credit Issued" icon="🏷️" sub="AED credit applied to next order" color="bg-green-50" border="border-green-400" textColor="text-green-800" width="w-36" pill="RESOLVED" />
            </div>

            {/* Unauthorized charge */}
            <div className="flex flex-col items-center">
              <span className="text-[9px] font-bold text-red-600">Unauthorized Charge</span>
              <VArrow />
              <Box label="Escalate Immediately" icon="🚨" sub="Flagged as high-priority dispute" color="bg-red-50" border="border-red-400" textColor="text-red-800" width="w-36" />
              <VArrow />
              <Box label="Finance Review" icon="🏦" sub="Transaction audit within 4h" color="bg-gray-50" border="border-gray-300" width="w-36" />
              <VArrow label="fraud confirmed" />
              <Box label="Full Refund + Block" icon="🔒" sub="Refund issued, account protected" color="bg-green-50" border="border-green-400" textColor="text-green-800" width="w-36" pill="RESOLVED" />
            </div>
          </div>

          {/* Common escalation path */}
          <VArrow label="unresolved after 48h" />
          <Box label="Escalate to Manager" icon="📞" sub="Branch manager contact provided. Complaint logged in CRM." color="bg-red-50" border="border-red-400" textColor="text-red-800" width="w-56" />
          <VArrow />
          <Box label="Regulatory Referral" icon="🏛️" sub="UAE Consumer Protection — if unresolved after 7 days" color="bg-gray-100" border="border-gray-400" textColor="text-gray-700" width="w-56" pill="LAST RESORT" />
        </div>
      </div>

      <Note color="bg-red-50 border-red-200 text-red-700">
        🛡️ <strong>SLA Commitments:</strong> Missing item reports → response within 2h. Quality disputes → resolved within 24h (perishables) / 72h (dry goods). Unauthorized charges → finance review within 4h. All disputes are logged in the Conversation entity for full traceability.
      </Note>
    </div>
  );
}

// ─── Section 8: Human-in-the-Loop ────────────────────────────────────────────────

function HumanInLoopFlow() {
  return (
    <div className="print-section">
      <SectionTitle number="8" title="Human-in-the-Loop (HiL) — Cancellation & Refund Escalation" subtitle="When AI cannot auto-resolve: exactly when a human agent takes over and what they do" />

      {/* Overview strip */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { icon: '🤖', title: 'AI Auto-Handles', desc: 'building/confirmed cancel, standard dispute logging, SLA tracking', color: 'bg-violet-50 border-violet-300 text-violet-800' },
          { icon: '🚨', title: 'Escalation Trigger', desc: 'picking/OFD cancel request, dispute unresolved >2h, fraud flag, user requests human', color: 'bg-amber-50 border-amber-300 text-amber-800' },
          { icon: '🧑‍💼', title: 'Human Agent Acts', desc: 'Intercept order, verify evidence, approve refund, override system', color: 'bg-blue-50 border-blue-300 text-blue-800' },
        ].map((c, i) => (
          <div key={i} className={`${c.color} border-2 rounded-xl p-3 text-center`}>
            <div className="text-2xl mb-1">{c.icon}</div>
            <p className="text-xs font-bold mb-1">{c.title}</p>
            <p className="text-[9px] leading-tight opacity-80">{c.desc}</p>
          </div>
        ))}
      </div>

      {/* === Flow A: Late-Stage Cancel HiL === */}
      <div className="mb-6">
        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-3 border-b border-gray-200 pb-1">A. LATE-STAGE CANCELLATION — HUMAN INTERCEPT FLOW</p>
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2">
            <Box label="User Requests Cancel" icon="🚫" sub="Order in picking / OFD" color="bg-red-50" border="border-red-300" textColor="text-red-700" />
            <HArrow />
            <Box label="VISH Cannot Auto-Cancel" icon="🤖" sub="AI logs request + timestamps" color="bg-violet-50" border="border-violet-300" textColor="text-violet-800" />
            <HArrow label="escalate" />
            <Box label="Human Queue" icon="📋" sub="Support agent notified via dashboard alert" color="bg-amber-50" border="border-amber-400" textColor="text-amber-800" />
          </div>
          <VArrow label="agent picks up (<5 min SLA)" />
          <div className="flex items-center gap-2">
            <Box label="Agent Reviews Order" icon="👀" sub="Sees picking status, store location, driver assignment" color="bg-blue-50" border="border-blue-300" textColor="text-blue-800" />
            <HArrow />
            <Diamond label="Can intercept order?" />
          </div>
          <div className="flex items-start gap-10 mt-1">
            <div className="flex flex-col items-center">
              <YesNo yes={true} />
              <VArrow />
              <Box label="Agent Halts Order" icon="🛑" sub="Calls store picker / driver via ops system" color="bg-orange-50" border="border-orange-300" textColor="text-orange-800" width="w-40" />
              <VArrow />
              <Box label="Status → Cancelled" icon="✅" sub="VISH notifies user in chat + email" color="bg-green-50" border="border-green-400" textColor="text-green-800" width="w-40" />
              <VArrow />
              <Box label="Full Refund Issued" icon="💳" sub="3–5 business days. Case closed." color="bg-emerald-50" border="border-emerald-400" textColor="text-emerald-800" width="w-40" pill="RESOLVED" />
            </div>
            <div className="flex flex-col items-center">
              <YesNo yes={false} />
              <VArrow />
              <Box label="Agent Informs User" icon="💬" sub="VISH delivers: refuse at door option" color="bg-gray-50" border="border-gray-300" width="w-40" />
              <VArrow />
              <Diamond label="User refuses delivery?" />
              <div className="flex gap-6 mt-1">
                <div className="flex flex-col items-center">
                  <YesNo yes={true} />
                  <VArrow />
                  <Box label="Full Refund" icon="💳" sub="Driver logs refusal. Amount returned." color="bg-green-50" border="border-green-400" textColor="text-green-800" width="w-32" pill="RESOLVED" />
                </div>
                <div className="flex flex-col items-center">
                  <YesNo yes={false} />
                  <VArrow />
                  <Box label="Delivery Proceeds" icon="🚚" sub="Order marked delivered. No refund." color="bg-gray-100" border="border-gray-400" textColor="text-gray-600" width="w-32" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* === Flow B: Dispute HiL === */}
      <div className="mb-5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-3 border-b border-gray-200 pb-1">B. DISPUTE ESCALATION — HUMAN REVIEW & APPROVAL FLOW</p>
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2">
            <Box label="Dispute Submitted" icon="⚠️" sub="User files via VISH or Orders page" color="bg-amber-50" border="border-amber-300" textColor="text-amber-800" />
            <HArrow />
            <Box label="AI Pre-Screening" icon="🤖" sub="Categorise type, flag urgency, check order history" color="bg-violet-50" border="border-violet-300" textColor="text-violet-800" />
            <HArrow />
            <Diamond label="Auto-resolvable?" />
          </div>
          <div className="flex items-start gap-10 mt-1">
            <div className="flex flex-col items-center">
              <YesNo yes={true} />
              <VArrow />
              <Box label="AI Resolves" icon="✅" sub="Store credit / partial refund issued immediately" color="bg-green-50" border="border-green-400" textColor="text-green-800" width="w-40" pill="AUTO-RESOLVED" />
            </div>
            <div className="flex flex-col items-center">
              <YesNo yes={false} />
              <VArrow />
              <Box label="Assign Human Agent" icon="🧑‍💼" sub="Routed by dispute type (ops/finance/quality)" color="bg-blue-50" border="border-blue-300" textColor="text-blue-800" width="w-44" />
              <VArrow label="agent investigates" />
              <div className="flex items-center gap-2">
                <Box label="Agent Reviews Evidence" icon="🔍" sub="Photos, picker logs, delivery GPS, order history" color="bg-gray-50" border="border-gray-300" width="w-44" />
                <HArrow />
                <Diamond label="Evidence supports claim?" />
              </div>
              <div className="flex gap-8 mt-1">
                <div className="flex flex-col items-center">
                  <YesNo yes={true} />
                  <VArrow />
                  <Box label="Agent Approves Resolution" icon="✅" sub="Refund / replacement / store credit approved" color="bg-green-50" border="border-green-400" textColor="text-green-800" width="w-40" />
                  <VArrow />
                  <Box label="VISH Notifies User" icon="💬" sub="Chat + email confirmation sent" color="bg-blue-50" border="border-blue-300" textColor="text-blue-800" width="w-40" pill="RESOLVED" />
                </div>
                <div className="flex flex-col items-center">
                  <YesNo yes={false} />
                  <VArrow />
                  <Box label="Agent Rejects / Partial" icon="⚖️" sub="Explains decision in VISH chat to user" color="bg-orange-50" border="border-orange-300" textColor="text-orange-800" width="w-40" />
                  <VArrow label=">48h unresolved" />
                  <Box label="Branch Manager" icon="📞" sub="Escalate to store manager. CRM case created." color="bg-red-50" border="border-red-300" textColor="text-red-700" width="w-40" pill="ESCALATED" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* HiL SLA table */}
      <div className="border border-gray-200 rounded-xl overflow-hidden mt-4">
        <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
          <p className="text-[9px] font-bold uppercase tracking-wider text-gray-500">HUMAN-IN-LOOP SLA COMMITMENTS</p>
        </div>
        <div className="grid grid-cols-4 divide-x divide-gray-100">
          {[
            { trigger: 'Late-stage cancel', agent: 'Ops agent', sla: '<5 min', outcome: 'Intercept or refuse-at-door guidance' },
            { trigger: 'Missing item', agent: 'Ops agent', sla: '<2 hours', outcome: 'Picking log cross-check → partial refund' },
            { trigger: 'Wrong/Quality item', agent: 'Quality agent', sla: '<4 hours', outcome: 'Photo review → replacement or credit' },
            { trigger: 'Unauthorized charge', agent: 'Finance agent', sla: '<4 hours', outcome: 'Transaction audit → full refund + block' },
          ].map((row, i) => (
            <div key={i} className="p-2.5">
              <p className="text-[9px] font-bold text-red-600 mb-1">{row.trigger}</p>
              <p className="text-[9px] text-gray-500">👤 {row.agent}</p>
              <p className="text-[9px] text-blue-600 font-bold">⏱ {row.sla}</p>
              <p className="text-[9px] text-gray-600 mt-0.5 leading-tight">{row.outcome}</p>
            </div>
          ))}
        </div>
      </div>

      <Note color="bg-blue-50 border-blue-200 text-blue-700">
        🧑‍💼 <strong>Human-in-the-Loop principle:</strong> VISH handles all fully automatable cases. A human agent is pulled in only when: (1) a real-world intercept is needed, (2) evidence requires human judgment, (3) fraud is suspected, or (4) the customer explicitly requests escalation. Every HiL decision is logged in the Conversation entity for full auditability.
      </Note>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────────

export default function FlowDiagram() {
  return (
    <div className="min-h-screen bg-white">
      {/* Toolbar — hidden on print */}
      <div className="no-print sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <AamadmiLogo className="h-7 w-auto rounded-md" />
            <span className="font-semibold text-gray-800">VISH — Functional & Technical Flow Diagrams</span>
          </div>
        </div>
        <Button onClick={() => window.print()} size="sm" className="gap-2 bg-orange-500 hover:bg-orange-600">
          <Download className="w-4 h-4" /> Save as PDF
        </Button>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-8 py-8">

        {/* Cover */}
        <div className="text-center mb-10 pb-8 border-b-2 border-gray-200">
          <AamadmiLogo className="h-14 w-auto rounded-xl mx-auto mb-3" />
          <h1 className="text-3xl font-bold text-gray-900 mb-1">VISH Flow Diagrams</h1>
          <p className="text-gray-500 text-sm">Functional & Technical Architecture · Self-Explanatory Visual Reference · v1.0</p>
          <div className="mt-3 inline-flex gap-6 text-xs text-gray-500 bg-gray-50 rounded-xl px-5 py-2.5 border border-gray-200">
            <span><strong>Version:</strong> 1.0 MVP</span>
            <span><strong>Date:</strong> June 2026</span>
            <span><strong>Sections:</strong> 8</span>
            <span><strong>Confidential</strong></span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mb-8 p-3 bg-gray-50 rounded-xl border border-gray-200">
          <span className="text-[9px] font-bold text-gray-600 self-center uppercase tracking-wider">LEGEND:</span>
          {[
            { label: 'Process / Action', color: 'bg-blue-100 border-blue-300' },
            { label: 'Decision Point', color: 'bg-amber-100 border-amber-300', shape: 'diamond' },
            { label: 'Terminal / Resolved', color: 'bg-green-100 border-green-400' },
            { label: 'Error / Cancel / Dispute', color: 'bg-red-100 border-red-300' },
            { label: 'AI / LLM Step', color: 'bg-violet-100 border-violet-300' },
            { label: 'Data Entity', color: 'bg-orange-100 border-orange-300' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <div className={`w-3.5 h-3.5 rounded ${item.shape === 'diamond' ? 'rotate-45' : ''} ${item.color} border`} />
              <span className="text-[9px] text-gray-600">{item.label}</span>
            </div>
          ))}
        </div>

        <UserJourneyFlow />
        <AgenticLoopFlow />
        <TechnicalArchFlow />
        <DataFlowDiagram />
        <OrderStateMachine />
        <SecurityFlow />
        <CancellationDisputeFlow />
        <HumanInLoopFlow />

        {/* Footer */}
        <div className="mt-10 pt-5 border-t-2 border-gray-200 text-center text-[9px] text-gray-400">
          VISH by Example Retail · Flow Diagrams v1.0 · June 2026 · Internal & Confidential · 8 Sections
        </div>
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          @page { margin: 1.5cm; size: A4; }
          .print-section {
            page-break-inside: avoid;
            break-inside: avoid;
            margin-bottom: 2rem;
            padding-bottom: 1.5rem;
            border-bottom: 1px solid #e5e7eb;
          }
        }
        .print-section {
          margin-bottom: 3rem;
          padding-bottom: 2rem;
          border-bottom: 2px dashed #f3f4f6;
        }
        .print-section:last-child {
          border-bottom: none;
        }
      `}</style>
    </div>
  );
}