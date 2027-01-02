import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AamadmiLogo from '../components/AamadmiLogo';

const Section = ({ title, children }) => (
  <div className="mb-10">
    <h2 className="text-2xl font-bold text-accent border-b-2 border-primary/30 pb-2 mb-4">{title}</h2>
    {children}
  </div>
);

const Sub = ({ title, children }) => (
  <div className="mb-6">
    <h3 className="text-lg font-semibold text-accent/80 mb-2">{title}</h3>
    {children}
  </div>
);

const Table = ({ headers, rows }) => (
  <div className="overflow-x-auto mb-4">
    <table className="w-full text-sm border-collapse border border-border">
      <thead>
        <tr className="bg-primary/10">
          {headers.map((h, i) => <th key={i} className="border border-border px-3 py-2 text-left font-semibold text-accent">{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-secondary/20'}>
            {row.map((cell, j) => <td key={j} className="border border-border px-3 py-2">{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Bullet = ({ items }) => (
  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground mb-4">
    {items.map((item, i) => <li key={i}>{item}</li>)}
  </ul>
);

export default function Documentation() {
  const docRef = useRef(null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      <div className="no-print sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-border px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <AamadmiLogo className="h-7 w-auto rounded-md" />
            <span className="font-semibold text-accent">VISH — Technical & Functional Document</span>
          </div>
        </div>
        <Button onClick={handlePrint} className="gap-2" size="sm">
          <Download className="w-4 h-4" />
          Save as PDF
        </Button>
      </div>

      {/* Document */}
      <div ref={docRef} className="max-w-4xl mx-auto px-8 py-12 font-body">

        {/* Cover */}
        <div className="text-center mb-16 pb-10 border-b-2 border-border">
          <AamadmiLogo className="h-20 w-auto rounded-2xl mx-auto mb-6 shadow-xl shadow-primary/30" />
          <h1 className="text-5xl font-display font-bold text-accent mb-3">VISH</h1>
          <p className="text-xl text-muted-foreground mb-1">Agentic AI Personal Shopping Assistant</p>
          <p className="text-base text-muted-foreground">Example Retail · UAE Supermarket & Hypermarket Chain</p>
          <div className="mt-6 inline-flex gap-6 text-sm text-muted-foreground bg-secondary/40 rounded-2xl px-6 py-3">
            <span><strong>Version:</strong> 1.0 MVP</span>
            <span><strong>Date:</strong> June 2026</span>
            <span><strong>Status:</strong> Pre-Launch</span>
          </div>
        </div>

        <Section title="1. Executive Summary">
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            VISH (Virtual Intelligent Shopping Helper) is an agentic AI-powered personal shopping assistant built for
            Example Retail, a UAE-based supermarket and hypermarket chain operating across all 7 emirates.
            The product enables customers to describe their grocery needs in natural language — in their preferred
            language — and receive a fully built, budget-aware, halal-compliant basket with live inventory validation,
            substitution consent, and seamless fulfilment orchestration.
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The MVP targets the existing Example Retail loyalty base and is architected on the Base44 platform
            (React + Vite frontend, Base44 BaaS backend) with LLM integration via the Core AI integrations package.
          </p>
        </Section>

        <Section title="2. Business Context & Problem Statement">
          <Sub title="2.1 Market Context">
            <Bullet items={[
              'UAE online grocery market projected to reach $3.5B by 2027 (CAGR ~18%)',
              '70%+ of UAE residents are non-native English speakers',
              'Average manual basket-building session: 20+ minutes',
              'Out-of-stock surprises discovered post-payment drive refunds and churn',
              'Substitution without consent is a leading complaint category',
            ]} />
          </Sub>
          <Sub title="2.2 Problem Areas">
            <Table
              headers={['Problem', 'Impact', 'Affected Users']}
              rows={[
                ['Manual basket building (20+ mins)', 'High friction, cart abandonment', 'All shoppers'],
                ['English-only app interface', 'Exclusion of 70% of user base', 'Non-English speakers'],
                ['No substitution consent flow', 'Wrong items → refunds → churn', 'All shoppers'],
                ['Out-of-stocks discovered at door', 'Trust erosion, support overhead', 'Delivery customers'],
                ['No budget cap enforcement', 'Overspend, basket abandonment', 'Budget-conscious shoppers'],
              ]}
            />
          </Sub>
        </Section>

        <Section title="3. Product Overview">
          <Sub title="3.1 Core Value Proposition">
            <p className="text-sm text-muted-foreground mb-3">
              VISH transforms a 20-minute chore into a 60-second conversation. Users describe what they need;
              VISH handles discovery, stock validation, budget management, substitution negotiation, and order placement.
            </p>
          </Sub>
          <Sub title="3.2 MVP Feature Set">
            <Table
              headers={['Feature', 'Description', 'Priority']}
              rows={[
                ['Conversational Basket Builder', 'NL input → structured cart via LLM agent', 'P0'],
                ['Live Stock Validation', 'Real-time inventory check before confirmation', 'P0'],
                ['Budget Cap Enforcement', 'AED spend limit respected during basket assembly', 'P0'],
                ['Substitution Consent Flow', 'User approves/rejects out-of-stock replacements', 'P0'],
                ['Delivery Slot Selection', 'Integrated slot picker with store availability', 'P0'],
                ['Multilingual Support', 'EN, AR, HI, ML, TL — auto-detected', 'P0'],
                ['Order Tracking', 'Real-time status updates post-confirmation', 'P1'],
                ['Order History', 'Past orders with item-level detail', 'P1'],
                ['Analytics Dashboard', 'AARRR metrics, basket value trends', 'P1'],
                ['Product Catalogue Browse', 'Search, filter, category browsing', 'P1'],
              ]}
            />
          </Sub>
          <Sub title="3.3 Out of Scope (MVP)">
            <Bullet items={[
              'Voice interface / speech-to-text input',
              'Full recipe-to-cart automation',
              'B2B / caterer ordering mode',
              'Retail media / sponsored placement engine',
              'Loyalty points redemption integration',
            ]} />
          </Sub>
        </Section>

        <Section title="4. User Personas">
          <Table
            headers={['Persona', 'Profile', 'Language', 'Key Pain', 'VISH Win']}
            rows={[
              ['Reema', 'UAE national, mother of 3, time-poor', 'Arabic & English', '20-min weekly shop', 'One-sentence basket in Arabic'],
              ['Arjun', 'Indian expat, bachelor, urban', 'Hindi & English', 'Unfamiliar product catalogue', 'Recipe-to-cart in Hindi'],
              ['Fatima', 'Caregiver, shops for elderly parents', 'Arabic', 'Substitution anxiety', 'Consent flow + alerts'],
              ['Maria', 'Filipino expat, budget-conscious', 'Tagalog & English', 'Overspending risk', 'AED budget cap enforced by VISH'],
            ]}
          />
        </Section>

        <Section title="5. Functional Flow">
          <Sub title="5.1 Happy Path — Assisted Basket Flow">
            <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground mb-4">
              <li><strong>User opens VISH chat</strong> — language auto-detected from device locale</li>
              <li><strong>User submits request</strong> — e.g. "Weekly groceries for family of 4, halal, under AED 350"</li>
              <li><strong>LLM Agent decomposes request</strong> — extracts categories, quantities, constraints</li>
              <li><strong>Inventory API called</strong> — live stock check across nearest stores</li>
              <li><strong>Basket assembled</strong> — items matched, budget cap applied, total calculated</li>
              <li><strong>Substitution check</strong> — out-of-stock items flagged, alternatives proposed</li>
              <li><strong>User reviews basket</strong> — approves/rejects substitutions, edits quantities</li>
              <li><strong>User selects fulfilment</strong> — delivery slot or pickup time chosen</li>
              <li><strong>Order confirmed</strong> — order number generated, confirmation sent</li>
              <li><strong>Post-order tracking</strong> — status updates: picking → out for delivery → delivered</li>
            </ol>
          </Sub>
          <Sub title="5.2 Substitution Consent Flow">
            <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground mb-4">
              <li>VISH detects out-of-stock item during inventory validation</li>
              <li>LLM selects best substitute based on category, brand preference, price range</li>
              <li>Substitution card presented to user with original vs. substitute comparison</li>
              <li>User accepts or rejects; rejection triggers next-best alternative search</li>
              <li>All substitution decisions logged in order record</li>
            </ol>
          </Sub>
          <Sub title="5.3 Agentic Loop Architecture">
            <Table
              headers={['Step', 'Agent Action', 'Tool Called']}
              rows={[
                ['1. Plan', 'Decompose NL request into candidate items', 'InvokeLLM'],
                ['2. Check', 'Validate stock for each candidate item', 'Inventory API / Entity read'],
                ['3. Resolve', 'Apply substitution rules for gaps', 'InvokeLLM + Product entity'],
                ['4. Confirm', 'Present editable basket within budget', 'UI render'],
                ['5. Execute', 'Place order, reserve fulfilment slot', 'Order entity write'],
                ['6. Follow up', 'Status updates, human handoff if needed', 'Order entity subscribe'],
              ]}
            />
          </Sub>
        </Section>

        <Section title="6. Technical Architecture">
          <Sub title="6.1 Technology Stack">
            <Table
              headers={['Layer', 'Technology', 'Notes']}
              rows={[
                ['Frontend', 'React 18 + Vite', 'SPA, responsive (mobile + desktop)'],
                ['Styling', 'Tailwind CSS + shadcn/ui', 'Design token system in index.css'],
                ['Routing', 'React Router DOM v6', 'Protected routes via ProtectedRoute'],
                ['State Management', 'React Query (@tanstack/react-query)', 'Server state caching'],
                ['Animations', 'Framer Motion', 'Page transitions, component entrance'],
                ['Backend (BaaS)', 'Base44 Platform', 'Auth, DB, file storage, integrations'],
                ['AI / LLM', 'Base44 Core — InvokeLLM', 'GPT-4o-mini default, configurable'],
                ['Speech (TTS)', 'Base44 Core — GenerateSpeech', 'Voiceover generation'],
                ['Video Generation', 'Base44 Core — GenerateVideo', 'Google Veo 3.x'],
                ['Charts', 'Recharts', 'Analytics dashboard'],
                ['PDF Export', 'jsPDF + html2canvas', 'Presentation download'],
              ]}
            />
          </Sub>
          <Sub title="6.2 Data Entities">
            <Table
              headers={['Entity', 'Key Fields', 'Purpose']}
              rows={[
                ['Product', 'name, name_ar, category, price, in_stock, stock_quantity, unit, is_halal, brand, substitution_group', 'Product catalogue with stock state'],
                ['Order', 'order_number, status, items[], total_amount, budget_cap, fulfilment_type, delivery_slot, language, original_request', 'Order lifecycle management'],
                ['Conversation', 'messages[], order_id, status', 'Chat history and context persistence'],
                ['User (built-in)', 'id, email, full_name, role', 'Authentication & profile'],
              ]}
            />
          </Sub>
          <Sub title="6.3 Order Status State Machine">
            <Table
              headers={['Status', 'Meaning', 'Next States']}
              rows={[
                ['building', 'Basket being assembled', 'confirmed, cancelled'],
                ['confirmed', 'Order placed by user', 'picking'],
                ['picking', 'Store staff picking items', 'out_for_delivery, ready_for_pickup'],
                ['out_for_delivery', 'Driver en route', 'delivered'],
                ['delivered', 'Order received by customer', '— (terminal)'],
                ['ready_for_pickup', 'Ready at store counter', 'collected'],
                ['collected', 'Customer collected', '— (terminal)'],
                ['cancelled', 'Order cancelled', '— (terminal)'],
              ]}
            />
          </Sub>
          <Sub title="6.4 Authentication">
            <Bullet items={[
              'Platform-managed auth (Base44 AuthProvider)',
              'Email + password with OTP verification',
              'Google OAuth single sign-on',
              'JWT session tokens with automatic refresh',
              'Role-based access: admin (full access) / user (shopper)',
              'Protected routes enforced via ProtectedRoute component',
            ]} />
          </Sub>
        </Section>

        <Section title="7. Page & Component Structure">
          <Table
            headers={['Route', 'Page', 'Description']}
            rows={[
              ['/', 'Home', 'Landing page — hero, features, how it works, personas, CTAs'],
              ['/chat', 'Chat', 'Main VISH conversational interface'],
              ['/orders', 'Orders', 'Order history and real-time tracking'],
              ['/products', 'Products', 'Product catalogue with search & filters'],
              ['/analytics', 'Analytics', 'Business metrics dashboard'],
              ['/profile', 'Profile', 'User preferences, language, dietary settings'],
              ['/presentation', 'Presentation', '10-slide management pitch deck'],
              ['/video', 'ProductVideo', 'AI-generated investor video with voiceovers'],
              ['/login', 'Login', 'Email/password + Google OAuth'],
              ['/register', 'Register', 'Email registration + OTP verification'],
            ]}
          />
        </Section>

        <Section title="8. Multilingual Support">
          <Sub title="8.1 Supported Languages">
            <Table
              headers={['Code', 'Language', 'Script', 'Target Persona']}
              rows={[
                ['en', 'English', 'Latin', 'Expats, professionals'],
                ['ar', 'Arabic', 'RTL Arabic', 'UAE nationals, GCC residents'],
                ['hi', 'Hindi', 'Devanagari', 'Indian expat community'],
                ['ml', 'Malayalam', 'Malayalam script', 'Kerala expat community'],
                ['tl', 'Tagalog', 'Latin', 'Filipino expat community'],
              ]}
            />
          </Sub>
          <Bullet items={[
            'Language stored on Order entity for context persistence',
            'LLM prompt engineered to respond in detected user language',
            'Product names stored in both English (name) and Arabic (name_ar)',
            'RTL layout support for Arabic via Tailwind CSS',
          ]} />
        </Section>

        <Section title="9. Success Metrics (AARRR)">
          <Table
            headers={['Stage', 'KPI', 'MVP Target']}
            rows={[
              ['Acquisition', '% of loyalty base who try VISH', '15% by Month 3'],
              ['Activation', 'Complete first assisted basket', '≥ 60%'],
              ['Retention', 'Return within 7 days', '≥ 50%'],
              ['Revenue', 'Avg. order value vs. manual', '+12% uplift'],
              ['Referral', '"Share basket" invites sent', '20% of active users'],
            ]}
          />
          <p className="text-sm text-muted-foreground mt-2">
            <strong>North Star Metric:</strong> Weekly Active VISH-Assisted Baskets
          </p>
        </Section>

        <Section title="10. Go-to-Market Plan">
          <Table
            headers={['Phase', 'Timeline', 'Scope', 'Channel']}
            rows={[
              ['Closed Beta', 'Weeks 1–4', 'Top 5,000 loyalty members, Dubai only', 'Direct invite via loyalty app'],
              ['Emirate Pilot', 'Weeks 5–10', 'Full Dubai rollout + WhatsApp channel', 'In-store QR + push notifications'],
              ['General Availability', 'Weeks 11–24', 'All 7 emirates, all 5 languages', 'Multilingual social + referral program'],
            ]}
          />
        </Section>

        <Section title="11. Security & Guardrails">
          <Bullet items={[
            'Spend cap enforcement — LLM instructed never to exceed user-set AED budget',
            'Confirm before purchase — no order placed without explicit user confirmation',
            'Substitution consent — no item substituted without user approval',
            'Audit log — every agent action recorded in Conversation entity',
            'Prompt injection defence — system prompt isolation, user input sanitisation',
            'Role-based data access — users can only read/write their own orders',
            'Halal filter — is_halal flag enforced when user preference set',
          ]} />
        </Section>

        <Section title="12. Assumptions & Dependencies">
          <Table
            headers={['Item', 'Type', 'Owner', 'Status']}
            rows={[
              ['SAP inventory API', 'External dependency', 'Example Retail IT', 'Pending access'],
              ['Loyalty member data export', 'Data dependency', 'Example Retail CRM', 'Pending'],
              ['WhatsApp Business API', 'Integration', 'Meta', 'Planned Phase 2'],
              ['Base44 Builder+ plan', 'Platform', 'VISH team', 'Required for connectors'],
              ['LLM API credits', 'Cost', 'Base44 platform', 'Budgeted per query'],
            ]}
          />
        </Section>

        {/* Footer */}
        <div className="mt-16 pt-8 border-t-2 border-border text-center text-xs text-muted-foreground">
          <p>VISH by Example Retail · Technical & Functional Document v1.0 · June 2026</p>
          <p className="mt-1">Confidential — Internal Use Only</p>
        </div>
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          @page { margin: 1.5cm; size: A4; }
        }
      `}</style>
    </div>
  );
}