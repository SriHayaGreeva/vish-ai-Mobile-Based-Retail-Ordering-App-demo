import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Send, Clock, AlertOctagon, Star, UserPlus, Tag, Loader2, MessageCircle, Package } from 'lucide-react';
import { TICKET_STATUSES, PRIORITIES, TICKET_CATEGORIES, slaStatus, timeAgo } from '@/lib/supportConfig';

const STATUS_MAP = Object.fromEntries(TICKET_STATUSES.map(s => [s.id, s]));
const PRIORITY_MAP = Object.fromEntries(PRIORITIES.map(p => [p.id, p]));
const CAT_MAP = Object.fromEntries(TICKET_CATEGORIES.map(c => [c.id, c]));

export default function TicketDetail({ ticket, users, currentUser, onUpdate, onRefresh }) {
  const [reply, setReply] = useState('');
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null); // null | 'status' | 'priority' | 'assign' | 'category' | 'team'
  const [editValue, setEditValue] = useState('');

  const agents = useMemo(() => users.filter(u => u.role === 'admin' || u.role === 'super_admin'), [users]);

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8">
        <MessageCircle className="w-10 h-10 mb-3 opacity-30" />
        <p className="text-sm">Select a ticket to view details.</p>
      </div>
    );
  }

  const sla = slaStatus(ticket.sla_deadline);
  const stMeta = STATUS_MAP[ticket.status] || TICKET_STATUSES[0];
  const prio = PRIORITY_MAP[ticket.priority] || PRIORITIES[1];

  const handleReply = async () => {
    if (!reply.trim()) return;
    setSaving(true);
    try {
      const newMsg = {
        role: 'agent',
        author_id: currentUser?.id || '',
        author_name: currentUser?.full_name || 'Agent',
        content: reply.trim(),
        timestamp: new Date().toISOString(),
      };
      const updatedMessages = [...(ticket.messages || []), newMsg];
      const updates = {
        messages: updatedMessages,
        first_response_at: ticket.first_response_at || new Date().toISOString(),
        status: ticket.status === 'open' ? 'in_progress' : ticket.status,
      };
      await base44.entities.SupportTicket.update(ticket.id, updates);
      setReply('');
      onRefresh();
    } catch (e) {
      console.error(e);
    }
    setSaving(false);
  };

  const saveEdit = async (field, value) => {
    try {
      const updates = { [field]: value };
      if (field === 'status' && value === 'resolved') {
        updates.resolved_at = new Date().toISOString();
      }
      if (field === 'status' && value === 'open') {
        updates.resolved_at = null;
      }
      if (field === 'assigned_to_id') {
        const agent = agents.find(a => a.id === value);
        updates.assigned_to_name = agent?.full_name || '';
      }
      await base44.entities.SupportTicket.update(ticket.id, updates);
      onRefresh();
    } catch (e) { console.error(e); }
    setEditing(null);
  };

  const startEdit = (field, current) => {
    setEditing(field);
    setEditValue(current || '');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border/50">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-mono font-bold ${prio.color} px-2 py-0.5 rounded`}>{ticket.ticket_number}</span>
              <Badge className={`text-[10px] rounded-lg ${stMeta.color} border-0`}>{stMeta.label}</Badge>
              {sla.breached && <Badge className="text-[10px] rounded-lg bg-red-100 text-red-700 border-0"><AlertOctagon className="w-2.5 h-2.5 mr-1" />SLA Breached</Badge>}
            </div>
            <h2 className="font-heading font-bold text-accent text-sm">{ticket.subject}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Opened by <span className="font-medium text-accent">{ticket.raised_by_name || 'Unknown'}</span> ({ticket.raised_by_email || '—'}) · {timeAgo(ticket.created_date)}
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <div className={`flex items-center gap-1 text-xs font-semibold ${sla.color}`}>
              <Clock className="w-3 h-3" />{sla.label}
            </div>
            <p className="text-[10px] text-muted-foreground mt-0.5">SLA deadline</p>
          </div>
        </div>

        {/* Quick-edit metadata grid */}
        <div className="grid grid-cols-2 gap-2 mt-3">
          {/* Status */}
          <div className="bg-secondary/40 rounded-lg p-2">
            <p className="text-[9px] text-muted-foreground font-semibold mb-1">STATUS</p>
            {editing === 'status' ? (
              <select autoFocus value={editValue} onChange={e => { saveEdit('status', e.target.value); }} onBlur={() => setEditing(null)} className="w-full text-xs border border-input rounded px-1 py-0.5 bg-white">
                {TICKET_STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            ) : (
              <button onClick={() => startEdit('status', ticket.status)} className="text-xs flex items-center gap-1 hover:text-primary">
                <span className={`w-2 h-2 rounded-full ${stMeta.dot}`} />
                <span className="font-semibold">{stMeta.label}</span>
              </button>
            )}
          </div>
          {/* Priority */}
          <div className="bg-secondary/40 rounded-lg p-2">
            <p className="text-[9px] text-muted-foreground font-semibold mb-1">PRIORITY</p>
            {editing === 'priority' ? (
              <select autoFocus value={editValue} onChange={e => saveEdit('priority', e.target.value)} onBlur={() => setEditing(null)} className="w-full text-xs border border-input rounded px-1 py-0.5 bg-white">
                {PRIORITIES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            ) : (
              <button onClick={() => startEdit('priority', ticket.priority)} className={`text-xs font-semibold ${prio.color} px-2 py-0.5 rounded hover:opacity-80`}>
                {prio.label}
              </button>
            )}
          </div>
          {/* Assignee */}
          <div className="bg-secondary/40 rounded-lg p-2">
            <p className="text-[9px] text-muted-foreground font-semibold mb-1">ASSIGNED TO</p>
            {editing === 'assign' ? (
              <select autoFocus value={editValue} onChange={e => saveEdit('assigned_to_id', e.target.value)} onBlur={() => setEditing(null)} className="w-full text-xs border border-input rounded px-1 py-0.5 bg-white">
                <option value="">Unassigned</option>
                {agents.map(a => <option key={a.id} value={a.id}>{a.full_name || a.email}</option>)}
              </select>
            ) : (
              <button onClick={() => startEdit('assign', ticket.assigned_to_id || '')} className="text-xs flex items-center gap-1 hover:text-primary">
                <UserPlus className="w-3 h-3" />
                <span className="font-medium">{ticket.assigned_to_name || 'Unassigned'}</span>
              </button>
            )}
          </div>
          {/* Category */}
          <div className="bg-secondary/40 rounded-lg p-2">
            <p className="text-[9px] text-muted-foreground font-semibold mb-1">CATEGORY</p>
            {editing === 'category' ? (
              <select autoFocus value={editValue} onChange={e => saveEdit('category', e.target.value)} onBlur={() => setEditing(null)} className="w-full text-xs border border-input rounded px-1 py-0.5 bg-white">
                {TICKET_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            ) : (
              <button onClick={() => startEdit('category', ticket.category)} className="text-xs flex items-center gap-1 hover:text-primary">
                <Tag className="w-3 h-3" />
                <span className="font-medium">{(CAT_MAP[ticket.category] || {}).label || ticket.category || '—'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Related order */}
        {ticket.related_order_number && (
          <div className="flex items-center gap-1.5 mt-2 text-[10px] text-muted-foreground">
            <Package className="w-3 h-3" /> Related order: <span className="font-semibold text-accent">{ticket.related_order_number}</span>
          </div>
        )}

        {/* Rating */}
        {ticket.rating != null && (
          <div className="flex items-center gap-1 mt-2 text-[10px]">
            {[1,2,3,4,5].map(n => (
              <Star key={n} className={`w-3 h-3 ${n <= ticket.rating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30'}`} />
            ))}
            <span className="text-muted-foreground ml-1">{ticket.feedback || ''}</span>
          </div>
        )}
      </div>

      {/* Conversation thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {(ticket.messages || []).map((m, i) => {
          const isAgent = m.role === 'agent';
          const isSystem = m.role === 'system';
          if (isSystem) {
            return (
              <div key={i} className="text-center text-[10px] text-muted-foreground py-1">
                {m.content}
              </div>
            );
          }
          return (
            <div key={i} className={`flex ${isAgent ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl px-3 py-2 ${isAgent ? 'bg-primary text-white' : 'bg-secondary text-accent'}`}>
                <p className={`text-[10px] font-semibold mb-0.5 ${isAgent ? 'text-white/70' : 'text-muted-foreground'}`}>
                  {isAgent ? 'Agent' : m.author_name || 'Customer'}
                </p>
                <p className="text-xs whitespace-pre-wrap">{m.content}</p>
                <p className={`text-[9px] mt-1 ${isAgent ? 'text-white/50' : 'text-muted-foreground'}`}>{timeAgo(m.timestamp)}</p>
              </div>
            </div>
          );
        })}
        {/* Description as first message if no messages */}
        {(ticket.messages || []).length === 0 && (
          <div className="flex justify-start">
            <div className="max-w-[75%] rounded-2xl bg-secondary text-accent px-3 py-2">
              <p className="text-xs whitespace-pre-wrap">{ticket.description}</p>
            </div>
          </div>
        )}
      </div>

      {/* Reply box */}
      {ticket.status !== 'closed' && ticket.status !== 'cancelled' && (
        <div className="p-3 border-t border-border/50">
          <div className="flex gap-2">
            <Input
              placeholder="Type your reply…"
              value={reply}
              onChange={e => setReply(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleReply()}
              className="rounded-xl h-9 text-xs"
            />
            <Button size="icon" onClick={handleReply} disabled={saving || !reply.trim()} className="rounded-xl h-9 w-9 shrink-0">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}