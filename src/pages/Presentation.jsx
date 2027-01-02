import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, X as XIcon, Clock,
  TrendingUp, Users, ShoppingBasket, Globe, Shield,
  DollarSign, CheckCircle, AlertTriangle, ArrowRight,
  Download, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import AamadmiLogo from '../components/AamadmiLogo';

// ─── Slide data ────────────────────────────────────────────────────────────────

const slides = [
  {
    id: 1,
    type: 'cover',
    tag: 'Product Pitch · June 2026',
    title: 'Meet VISH',
    subtitle: 'Agentic AI Personal Shopping Assistant',
    body: 'Example Retail · UAE Supermarket & Hypermarket Chain',
    note: '~2 min',
  },
  {
    id: 2,
    type: 'problem',
    tag: 'Slide 2 · The Problem',
    title: 'Online grocery is broken for UAE shoppers',
    note: '~2 min',
    points: [
      { icon: Clock, color: 'text-rose-500', label: '20+ minutes', sub: 'to build a weekly basket manually' },
      { icon: AlertTriangle, color: 'text-amber-500', label: 'Surprise out-of-stocks', sub: 'discovered at the door, not before payment' },
      { icon: Globe, color: 'text-blue-500', label: 'English-only apps', sub: 'in a market where 70%+ are non-native speakers' },
      { icon: Shield, color: 'text-violet-500', label: 'No consent on substitutions', sub: 'wrong items arrive, leading to refunds & churn' },
    ],
    quote: '"I just want to say what I need and have it arrive — no surprises."  — Reema, Dubai (user interview)',
  },
  {
    id: 3,
    type: 'solution',
    tag: 'Slide 3 · Our Solution',
    title: 'VISH: one sentence → a perfect basket',
    note: '~2 min',
    demo: [
      { user: true, msg: 'Weekly groceries for a family of 4, halal, under AED 350' },
      { user: false, msg: 'Building your basket… checking stock across 3 stores near you 🛒 — VISH is on it!' },
      { user: false, msg: '✅ 22 items found  ·  1 substitution needs your approval  ·  Total: AED 312' },
      { user: true, msg: 'Approve sub & deliver Thursday 6–8pm' },
      { user: false, msg: 'Done! Order #BM-284731 confirmed. I\'ll update you every step. 🎉' },
    ],
  },
  {
    id: 4,
    type: 'personas',
    tag: 'Slide 4 · Who We\'re Building For',
    title: 'Three core personas, one VISH assistant',
    note: '~2 min',
    personas: [
      { name: 'Reema', title: 'Time-Poor Mum', flag: '🇦🇪', lang: 'Arabic & English', pain: 'No time to browse', win: 'One-line weekly shop with VISH' },
      { name: 'Arjun', title: 'Expat Bachelor', flag: '🇮🇳', lang: 'Hindi & English', pain: 'Unfamiliar catalogue', win: 'Recipe-to-cart in Hindi via VISH' },
      { name: 'Fatima', title: 'Caregiver Shopper', flag: '🇦🇪', lang: 'Arabic', pain: 'Orders for elderly parents', win: 'VISH consent & alerts' },
    ],
  },
  {
    id: 5,
    type: 'features',
    tag: 'Slide 5 · MVP Feature Set',
    title: 'What ships in the MVP',
    note: '~2 min',
    must: [
      'Conversational basket builder (NL → cart)',
      'Live stock check before confirmation',
      'Budget cap enforcement (AED)',
      'Guardrailed substitution with user consent',
      'Delivery slot selection & order tracking',
      '5 languages: EN, AR, HI, ML, TL',
    ],
    wont: [
      'Voice interface',
      'Full recipe-to-cart',
      'B2B / caterer mode',
      'Retail media engine',
    ],
  },
  {
    id: 6,
    type: 'agentic',
    tag: 'Slide 6 · How the AI Works',
    title: 'VISH agentic loop — not a chatbot',
    note: '~2 min',
    steps: [
      { icon: '🧠', label: 'Plan', desc: 'Decompose request into candidate basket' },
      { icon: '📦', label: 'Check', desc: 'Call inventory API — live stock across stores' },
      { icon: '🔄', label: 'Resolve', desc: 'Apply user substitution rules for gaps' },
      { icon: '✅', label: 'Confirm', desc: 'Present editable basket within budget cap' },
      { icon: '🚚', label: 'Execute', desc: 'Place order & reserve fulfilment slot' },
      { icon: '💬', label: 'Follow up', desc: 'Proactive updates + human handoff if needed' },
    ],
    guardrails: ['Spend caps', 'Confirm before purchase', 'Audit log of every action', 'Prompt-injection defence'],
  },
  {
    id: 7,
    type: 'metrics',
    tag: 'Slide 7 · Success Metrics',
    title: 'How we measure success',
    note: '~2 min',
    northStar: { label: 'North Star', value: 'Weekly Active VISH-Assisted Baskets', icon: '⭐' },
    aarrr: [
      { stage: 'Acquisition', kpi: '% loyalty base who try Hala', target: '15% in Month 3' },
      { stage: 'Activation', kpi: 'Complete first assisted basket', target: '≥60%' },
      { stage: 'Retention', kpi: 'Return within 7 days', target: '≥50%' },
      { stage: 'Revenue', kpi: 'Avg. order value vs manual', target: '+12% uplift' },
      { stage: 'Referral', kpi: '"Share basket" invites sent', target: '20% of users' },
    ],
  },
  {
    id: 8,
    type: 'gtm',
    tag: 'Slide 8 · Go-to-Market',
    title: 'Launch strategy: low CAC, high trust',
    note: '~2 min',
    phases: [
      { phase: 'Week 1–4', title: 'Closed Beta', desc: 'Top 5,000 loyalty members · Dubai only', color: 'bg-primary/10 border-primary/30 text-primary' },
      { phase: 'Week 5–10', title: 'Emirate Pilot', desc: 'Full Dubai rollout + WhatsApp channel', color: 'bg-blue-50 border-blue-200 text-blue-700' },
      { phase: 'Week 11–24', title: 'General Availability', desc: 'All 7 emirates · all 5 languages', color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
    ],
    tactics: ['In-store QR codes → try Hala on the spot', 'Ramadan launch — peak grocery season', 'Referral: share basket → both earn loyalty points', 'Multilingual creator reels (IG/TikTok)'],
  },
  {
    id: 9,
    type: 'business',
    tag: 'Slide 9 · Business Model & ROI',
    title: 'Revenue impact for Example Retail',
    note: '~2 min',
    revenues: [
      { icon: ShoppingBasket, label: 'Basket GMV uplift', value: '+12%', sub: 'vs manual app orders' },
      { icon: TrendingUp, label: 'Hala+ subscription', value: 'AED 19/mo', sub: 'Priority slots + meal planning' },
      { icon: DollarSign, label: 'Support cost reduction', value: '–35%', sub: 'Deflection via in-chat resolution' },
      { icon: Users, label: 'Churn reduction', value: '–18%', sub: 'Substitution consent → fewer refunds' },
    ],
    unit: 'Unit of sale: 1 fulfilled assisted basket. Secondary: monthly Hala+ subscriber.',
  },
  {
    id: 10,
    type: 'close',
    tag: 'Slide 10 · Ask & Next Steps',
    title: 'What we need to move forward',
    note: '~2 min',
    asks: [
      { icon: '✅', label: 'Approve MVP scope & budget', sub: 'Engineering + LLM infrastructure' },
      { icon: '🔗', label: 'SAP inventory API access', sub: 'Required for live stock check' },
      { icon: '👥', label: '5,000 beta users from loyalty base', sub: 'Dubai segment, opt-in' },
      { icon: '📅', label: 'Ramadan launch window', sub: 'Target: 8 weeks from go-ahead' },
    ],
    closing: '"Get exactly the groceries you need — told in your own words, in your own language — without the cart-building chore." — VISH Product Vision',
  },
];

// ─── Slide renderers ────────────────────────────────────────────────────────────

function SlideCover({ slide }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-12">
      <div className="absolute inset-0 bg-gradient-to-br from-accent via-accent to-accent/90" />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/20 rounded-full blur-3xl -translate-y-1/3 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3" />
      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 bg-white/10 text-white/70 border border-white/20 px-4 py-1.5 rounded-full text-sm mb-8">
          {slide.tag}
        </div>
        <AamadmiLogo className="h-24 w-auto rounded-2xl mx-auto mb-8 shadow-2xl shadow-primary/40" />
        <h1 className="text-6xl md:text-8xl font-display font-bold text-white mb-4">{slide.title}</h1>
        <p className="text-2xl text-white/80 font-light mb-3">{slide.subtitle}</p>
        <p className="text-white/50 text-base">{slide.body}</p>
      </div>
    </div>
  );
}

function SlideProblem({ slide }) {
  return (
    <div className="flex flex-col justify-center h-full px-16">
      <Tag>{slide.tag}</Tag>
      <h2 className="text-4xl md:text-5xl font-display font-bold text-accent mb-10 leading-tight max-w-2xl">{slide.title}</h2>
      <div className="grid grid-cols-2 gap-5 mb-8">
        {slide.points.map((p, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }}
            className="flex items-start gap-4 bg-secondary/40 rounded-2xl p-5 border border-border/50">
            <p.icon className={`w-8 h-8 mt-0.5 flex-shrink-0 ${p.color}`} />
            <div>
              <p className="font-heading font-bold text-accent text-lg">{p.label}</p>
              <p className="text-muted-foreground text-sm mt-0.5">{p.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>
      <blockquote className="border-l-4 border-primary pl-5 italic text-muted-foreground text-base">
        {slide.quote}
      </blockquote>
    </div>
  );
}

function SlideSolution({ slide }) {
  return (
    <div className="flex flex-col justify-center h-full px-16">
      <Tag>{slide.tag}</Tag>
      <h2 className="text-4xl md:text-5xl font-display font-bold text-accent mb-8">{slide.title}</h2>
      <div className="bg-accent rounded-3xl p-6 max-w-2xl space-y-3">
        {slide.demo.map((msg, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.2 }}
            className={cn("rounded-2xl px-5 py-3 text-sm max-w-[85%]", msg.user
              ? "bg-primary text-white ml-auto rounded-tr-md"
              : "bg-white/10 text-white/90 rounded-tl-md"
            )}>
            {msg.msg}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function SlidePersonas({ slide }) {
  return (
    <div className="flex flex-col justify-center h-full px-16">
      <Tag>{slide.tag}</Tag>
      <h2 className="text-4xl md:text-5xl font-display font-bold text-accent mb-10">{slide.title}</h2>
      <div className="grid grid-cols-3 gap-6">
        {slide.personas.map((p, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }}
            className="bg-card border border-border/50 rounded-2xl p-6">
            <div className="text-4xl mb-3">{p.flag}</div>
            <h3 className="font-heading font-bold text-xl text-accent">{p.name}</h3>
            <p className="text-sm text-muted-foreground mb-4">{p.title}</p>
            <div className="space-y-3">
              <div className="bg-rose-50 rounded-xl p-3 text-xs">
                <p className="font-semibold text-rose-700 mb-0.5">Pain</p>
                <p className="text-rose-600">{p.pain}</p>
              </div>
              <div className="bg-emerald-50 rounded-xl p-3 text-xs">
                <p className="font-semibold text-emerald-700 mb-0.5">Hala Win</p>
                <p className="text-emerald-600">{p.win}</p>
              </div>
              <div className="bg-secondary rounded-xl px-3 py-2 text-xs text-muted-foreground">{p.lang}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function SlideFeatures({ slide }) {
  return (
    <div className="flex flex-col justify-center h-full px-16">
      <Tag>{slide.tag}</Tag>
      <h2 className="text-4xl md:text-5xl font-display font-bold text-accent mb-10">{slide.title}</h2>
      <div className="grid grid-cols-2 gap-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-4">Must Have (MVP)</p>
          <ul className="space-y-3">
            {slide.must.map((f, i) => (
              <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="flex items-start gap-3 text-sm">
                <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>{f}</span>
              </motion.li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">Won't Ship in MVP</p>
          <ul className="space-y-3">
            {slide.wont.map((f, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                <XIcon className="w-5 h-5 text-border flex-shrink-0 mt-0.5" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}



function SlideAgentic({ slide }) {
  return (
    <div className="flex flex-col justify-center h-full px-16">
      <Tag>{slide.tag}</Tag>
      <h2 className="text-4xl font-display font-bold text-accent mb-8">{slide.title}</h2>
      <div className="flex items-center gap-2 mb-8 flex-wrap">
        {slide.steps.map((s, i) => (
          <React.Fragment key={i}>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
              className="bg-card border border-border/50 rounded-2xl p-4 text-center w-36">
              <div className="text-3xl mb-2">{s.icon}</div>
              <p className="font-heading font-bold text-sm text-accent">{s.label}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-tight">{s.desc}</p>
            </motion.div>
            {i < slide.steps.length - 1 && (
              <ArrowRight className="w-4 h-4 text-muted-foreground/40 flex-shrink-0" />
            )}
          </React.Fragment>
        ))}
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Guardrails</p>
        <div className="flex flex-wrap gap-2">
          {slide.guardrails.map((g, i) => (
            <span key={i} className="bg-primary/10 text-primary text-sm font-medium px-4 py-1.5 rounded-full">{g}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function SlideMetrics({ slide }) {
  return (
    <div className="flex flex-col justify-center h-full px-16">
      <Tag>{slide.tag}</Tag>
      <h2 className="text-4xl font-display font-bold text-accent mb-6">{slide.title}</h2>
      <div className="bg-gradient-to-r from-primary to-amber-500 rounded-2xl p-5 flex items-center gap-4 mb-8">
        <span className="text-3xl">{slide.northStar.icon}</span>
        <div>
          <p className="text-white/70 text-xs font-bold uppercase tracking-wider">{slide.northStar.label}</p>
          <p className="text-white font-display font-bold text-2xl">{slide.northStar.value}</p>
        </div>
      </div>
      <div className="space-y-3">
        {slide.aarrr.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
            className="flex items-center gap-4 bg-secondary/40 rounded-xl px-5 py-3">
            <span className="font-heading font-bold text-sm text-accent w-24">{m.stage}</span>
            <span className="text-sm text-muted-foreground flex-1">{m.kpi}</span>
            <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">{m.target}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function SlideGTM({ slide }) {
  return (
    <div className="flex flex-col justify-center h-full px-16">
      <Tag>{slide.tag}</Tag>
      <h2 className="text-4xl font-display font-bold text-accent mb-8">{slide.title}</h2>
      <div className="grid grid-cols-3 gap-5 mb-8">
        {slide.phases.map((p, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }}
            className={`rounded-2xl border p-5 ${p.color}`}>
            <p className="text-xs font-bold uppercase tracking-wider opacity-70 mb-1">{p.phase}</p>
            <p className="font-heading font-bold text-lg mb-1">{p.title}</p>
            <p className="text-sm opacity-80">{p.desc}</p>
          </motion.div>
        ))}
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Key Tactics</p>
        <div className="grid grid-cols-2 gap-3">
          {slide.tactics.map((t, i) => (
            <div key={i} className="flex items-start gap-2 text-sm">
              <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <span>{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SlideBusiness({ slide }) {
  return (
    <div className="flex flex-col justify-center h-full px-16">
      <Tag>{slide.tag}</Tag>
      <h2 className="text-4xl font-display font-bold text-accent mb-8">{slide.title}</h2>
      <div className="grid grid-cols-2 gap-5 mb-8">
        {slide.revenues.map((r, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-card border border-border/50 rounded-2xl p-6 flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
              <r.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-accent">{r.value}</p>
              <p className="font-medium text-sm text-accent/80">{r.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{r.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>
      <p className="text-sm text-muted-foreground italic">{slide.unit}</p>
    </div>
  );
}

function SlideClose({ slide }) {
  return (
    <div className="flex flex-col justify-center h-full px-16">
      <Tag>{slide.tag}</Tag>
      <h2 className="text-4xl font-display font-bold text-accent mb-8">{slide.title}</h2>
      <div className="grid grid-cols-2 gap-5 mb-10">
        {slide.asks.map((a, i) => (
          <motion.div key={i} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.12 }}
            className="bg-card border border-border/50 rounded-2xl p-5 flex items-start gap-4">
            <span className="text-3xl">{a.icon}</span>
            <div>
              <p className="font-heading font-semibold text-accent">{a.label}</p>
              <p className="text-sm text-muted-foreground mt-0.5">{a.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="bg-accent rounded-2xl p-6 text-center">
        <p className="text-white/80 italic text-lg">"{slide.closing}"</p>
        <p className="text-white/50 text-sm mt-3">— VISH Product Vision · Example Retail</p>
      </div>
    </div>
  );
}

function Tag({ children }) {
  return (
    <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-semibold mb-5 uppercase tracking-wider">
      {children}
    </div>
  );
}

function renderSlide(slide) {
  switch (slide.type) {
    case 'cover': return <SlideCover slide={slide} />;
    case 'problem': return <SlideProblem slide={slide} />;
    case 'solution': return <SlideSolution slide={slide} />;
    case 'personas': return <SlidePersonas slide={slide} />;
    case 'features': return <SlideFeatures slide={slide} />;
    case 'agentic': return <SlideAgentic slide={slide} />;
    case 'metrics': return <SlideMetrics slide={slide} />;
    case 'gtm': return <SlideGTM slide={slide} />;
    case 'business': return <SlideBusiness slide={slide} />;
    case 'close': return <SlideClose slide={slide} />;
    default: return null;
  }
}

// ─── Main component ─────────────────────────────────────────────────────────────

export default function Presentation() {
  const [current, setCurrent] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const slideRef = useRef(null);

  const prev = useCallback(() => setCurrent(c => Math.max(0, c - 1)), []);
  const next = useCallback(() => setCurrent(c => Math.min(slides.length - 1, c + 1)), []);

  const downloadPDF = async () => {
    if (!slideRef.current) return;
    setDownloading(true);
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [1200, 675] });
    const savedSlide = current;

    for (let i = 0; i < slides.length; i++) {
      setCurrent(i);
      await new Promise(r => setTimeout(r, 600)); // let slide render
      const canvas = await html2canvas(slideRef.current, { scale: 1.5, useCORS: true, backgroundColor: null });
      const imgData = canvas.toDataURL('image/jpeg', 0.92);
      if (i > 0) pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, 0, 1200, 675);
    }

    pdf.save('VISH-Presentation.pdf');
    setCurrent(savedSlide);
    setDownloading(false);
  };

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prev();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [next, prev]);

  useEffect(() => {
    setElapsed(0);
    const id = setInterval(() => setElapsed(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [current]);

  const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const secs = String(elapsed % 60).padStart(2, '0');
  const slide = slides[current];

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4">
      {/* Top bar */}
      <div className="w-full max-w-6xl flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-white font-display font-bold text-sm">H</span>
          </div>
          <span className="text-white/60 text-sm font-medium">VISH · Management Presentation</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 bg-white/5 rounded-full px-3 py-1.5">
            <Clock className="w-3.5 h-3.5 text-white/40" />
            <span className="text-white/60 text-xs font-mono">{mins}:{secs}</span>
          </div>
          <span className="text-white/40 text-sm">{current + 1} / {slides.length}</span>
          <Button
            onClick={downloadPDF}
            disabled={downloading}
            size="sm"
            className="rounded-xl h-8 px-3 bg-white/10 hover:bg-white/20 text-white border-0"
          >
            {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span className="text-xs ml-1">{downloading ? 'Exporting…' : 'PDF'}</span>
          </Button>
          <Link to="/">
            <Button variant="ghost" size="icon" className="text-white/40 hover:text-white hover:bg-white/10 rounded-xl">
              <XIcon className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Slide */}
      <div ref={slideRef} className="w-full max-w-6xl aspect-[16/9] bg-background rounded-3xl overflow-hidden shadow-2xl relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            {renderSlide(slide)}
          </motion.div>
        </AnimatePresence>

        {/* Slide timer hint */}
        <div className="absolute bottom-5 right-6 flex items-center gap-1.5 bg-secondary/60 backdrop-blur rounded-full px-3 py-1">
          <Clock className="w-3 h-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">{slide.note}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="w-full max-w-6xl flex items-center justify-between mt-5">
        {/* Progress dots */}
        <div className="flex gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={cn("rounded-full transition-all duration-200",
                i === current ? "bg-primary w-6 h-2" : "bg-white/20 w-2 h-2 hover:bg-white/40"
              )}
            />
          ))}
        </div>

        {/* Nav */}
        <div className="flex gap-3">
          <Button onClick={prev} disabled={current === 0} variant="outline"
            className="rounded-xl bg-white/5 border-white/10 text-white hover:bg-white/10 disabled:opacity-30">
            <ChevronLeft className="w-4 h-4 mr-1" /> Prev
          </Button>
          <Button onClick={next} disabled={current === slides.length - 1}
            className="rounded-xl shadow-lg shadow-primary/30">
            Next <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>

      <p className="text-white/20 text-xs mt-4">Use ← → arrow keys to navigate</p>
    </div>
  );
}