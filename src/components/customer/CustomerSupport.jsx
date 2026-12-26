import React, { useState, useEffect } from 'react';
import { LifeBuoy, Plus, Send, Mail, ChevronRight, ArrowLeft, Clock, Package } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { base44 } from '@/api/base44Client';
import { TICKET_CATEGORIES, TICKET_STATUSES, PRIORITIES, findMeta, timeAgo } from '@/lib/supportConfig';

const SUPPORT_EMAIL = 'ecomsupport@vish.com';

export default function CustomerSupport({ user }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [reply, setReply] = useState('');
  const [form, setForm] = useState({
    subject: '', category: 'general', priority: 'medium', description: '', related_order_number: '',
  });

  const loadTickets = async () => {
    if (!user) return;
    try {
      const t = await base44.entities.SupportTicket.filter({ raised_by_id: user.id }, '-created_date', 50);
      setTickets(t);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { loadTickets(); }, [user]);

  // Realtime updates
  useEffect(() => {
    const unsub = base44.entities.SupportTicket.subscribe(() => { loadTickets(); });
    return unsub;
  }, [user]);

  const handleSubmit = async () => {
    if (!form.subject || !form.description) return;
    setSubmitting(true);
    try {
      await base44.functions.invoke('createSupportTicket', {
        subject: form.subject,
        description: form.description,
        category: form.category,
        priority: form.priority,
        related_order_number: form.related_order_number || null,
        channel: 'app',
      });
      setForm({ subject: '', category: 'general', priority: 'medium', description: '', related_order_number: '' });
      setShowForm(false);
      loadTickets();
    } catch (e) { console.error(e); }
    setSubmitting(false);
  };

  const handleReply = async () => {
    if (!reply.trim() || !selectedTicket) return;
    try {
      const messages = [...(selectedTicket.messages || []), {
        role: 'customer',
        author_id: user.id,
        author_name: user.full_name,
        content: reply.trim(),
        timestamp: new Date().toISOString(),
      }];
      await base44.entities.SupportTicket.update(selectedTicket.id, { messages });
      setSelectedTicket({ ...selectedTicket, messages });
      setReply('');
      loadTickets();
    } catch (e) { console.error(e); }
  };

  // ── Ticket detail view ──
  if (selectedTicket) {
    const statusMeta = findMeta(TICKET_STATUSES, selectedTicket.status);
    const catMeta = findMeta(TICKET_CATEGORIES, selectedTicket.category);
    const prioMeta = findMeta(PRIORITIES, selectedTicket.priority);
    return (
      <div className="p-4 space-y-4 pb-8">
        <button onClick={() => setSelectedTicket(null)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-accent">
          <ArrowLeft className="w-4 h-4" /> Back to tickets
        </button>

        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-muted-foreground font-mono">{selectedTicket.ticket_number}</p>
                <h2 className="font-heading font-bold text-accent text-base">{selectedTicket.subject}</h2>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${statusMeta.color}`}>
                {statusMeta.label}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${catMeta.color}`}>{catMeta.label}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${prioMeta.color}`}>{prioMeta.label} priority</span>
              {selectedTicket.related_order_number && (
                <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-slate-100 text-slate-600 flex items-center gap-0.5">
                  <Package className="w-2.5 h-2.5" /> {selectedTicket.related_order_number}
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{selectedTicket.description}</p>
            <p className="text-[10px] text-muted-foreground">Opened {timeAgo(selectedTicket.created_date)}</p>
          </CardContent>
        </Card>

        {/* Conversation */}
        <div className="space-y-2">
          <h3 className="font-heading font-semibold text-sm text-accent">Conversation</h3>
          {(selectedTicket.messages || []).map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'customer' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-3 py-2 ${msg.role === 'customer' ? 'bg-primary text-white' : 'bg-secondary text-accent'}`}>
                <p className="text-[10px] font-semibold opacity-70 mb-0.5">{msg.author_name || msg.role}</p>
                <p className="text-sm">{msg.content}</p>
                <p className="text-[9px] opacity-50 mt-0.5">{timeAgo(msg.timestamp)}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Reply box */}
        {!['resolved', 'closed', 'cancelled'].includes(selectedTicket.status) && (
          <div className="flex gap-2">
            <Input
              value={reply}
              onChange={e => setReply(e.target.value)}
              placeholder="Type a reply…"
              className="rounded-xl"
              onKeyDown={e => { if (e.key === 'Enter') handleReply(); }}
            />
            <Button onClick={handleReply} size="icon" className="rounded-xl flex-shrink-0">
              <Send className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    );
  }

  // ── New ticket form ──
  if (showForm) {
    return (
      <div className="p-4 space-y-4 pb-8">
        <button onClick={() => setShowForm(false)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-accent">
          <ArrowLeft className="w-4 h-4" /> Back to tickets
        </button>
        <h1 className="font-display font-bold text-xl text-accent">Raise a Support Ticket</h1>

        <Card>
          <CardContent className="p-4 space-y-3">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Subject *</label>
              <Input
                value={form.subject}
                onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                placeholder="Brief summary of your issue"
                className="rounded-xl"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Category</label>
              <div className="flex flex-wrap gap-1.5">
                {TICKET_CATEGORIES.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setForm(f => ({ ...f, category: c.id }))}
                    className={`text-xs px-2.5 py-1.5 rounded-lg border-2 font-medium transition-all ${form.category === c.id ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Priority</label>
              <div className="flex gap-1.5">
                {PRIORITIES.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setForm(f => ({ ...f, priority: p.id }))}
                    className={`text-xs px-3 py-1.5 rounded-lg border-2 font-medium transition-all ${form.priority === p.id ? p.ring + ' bg-white' : 'border-border text-muted-foreground hover:border-primary/30'}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Related Order Number (optional)</label>
              <Input
                value={form.related_order_number}
                onChange={e => setForm(f => ({ ...f, related_order_number: e.target.value }))}
                placeholder="e.g. BM-123456"
                className="rounded-xl"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Description *</label>
              <textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Describe your issue in detail…"
                rows={4}
                className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={submitting || !form.subject || !form.description}
              className="w-full rounded-xl"
            >
              {submitting ? 'Submitting…' : <><Send className="w-4 h-4 mr-2" /> Submit Ticket</>}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Ticket list ──
  return (
    <div className="p-4 space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-bold text-xl text-accent">Support</h1>
        <Button onClick={() => setShowForm(true)} size="sm" className="rounded-xl">
          <Plus className="w-4 h-4 mr-1" /> New Ticket
        </Button>
      </div>

      {/* Support email card */}
      <Card className="bg-gradient-to-r from-accent to-accent/90 border-0 text-white">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-white/60">Email us anytime</p>
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-sm font-semibold truncate block hover:underline">
                {SUPPORT_EMAIL}
              </a>
            </div>
          </div>
          <p className="text-[10px] text-white/60 mt-2">Our support team responds within SLA based on priority.</p>
        </CardContent>
      </Card>

      {/* Tickets */}
      <div>
        <h3 className="font-heading font-semibold text-sm text-accent mb-2">My Tickets</h3>
        {loading ? (
          <div className="text-center py-8 text-sm text-muted-foreground">Loading…</div>
        ) : tickets.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mx-auto mb-3">
                <LifeBuoy className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-accent">No tickets yet</p>
              <p className="text-xs text-muted-foreground mt-1">Need help? Raise a ticket and our team will assist you.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {tickets.map(t => {
              const statusMeta = findMeta(TICKET_STATUSES, t.status);
              const catMeta = findMeta(TICKET_CATEGORIES, t.category);
              return (
                <button
                  key={t.id}
                  onClick={() => setSelectedTicket(t)}
                  className="w-full text-left"
                >
                  <Card className="hover:border-primary/30 transition-colors">
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] text-muted-foreground font-mono">{t.ticket_number}</p>
                          <p className="text-sm font-medium text-accent truncate">{t.subject}</p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${catMeta.color}`}>{catMeta.label}</span>
                            <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                              <Clock className="w-2.5 h-2.5" /> {timeAgo(t.created_date)}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold ${statusMeta.color}`}>
                            {statusMeta.label}
                          </span>
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}