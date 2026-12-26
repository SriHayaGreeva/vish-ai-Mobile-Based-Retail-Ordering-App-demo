import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Phone, PhoneCall, X, Loader2, Search, Clock, PhoneOutgoing, PhoneIncoming } from 'lucide-react';
import { CALL_STATUSES, CALL_OUTCOMES, CALL_CATEGORIES, formatDuration } from '@/lib/supportConfig';

const CALL_STATUS_MAP = Object.fromEntries(CALL_STATUSES.map(s => [s.id, s]));
const OUTCOME_MAP = Object.fromEntries(CALL_OUTCOMES.map(o => [o.id, o]));
const CAT_MAP = Object.fromEntries(CALL_CATEGORIES.map(c => [c.id, c]));

export default function CallLog({ calls, loading, onRefresh }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ caller_name: '', caller_phone: '', subject: '', category: 'general', direction: 'inbound', notes: '', outcome: 'resolved', priority: 'medium' });
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    return calls.filter(c => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = [c.call_number, c.caller_name, c.caller_phone, c.subject, c.agent_name].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [calls, search, statusFilter]);

  const handleLog = async () => {
    if (!form.caller_name && !form.caller_phone) { setError('Enter at least a name or phone number.'); return; }
    setSaving(true); setError('');
    try {
      await base44.functions.invoke('logSupportCall', {
        caller_name: form.caller_name,
        caller_phone: form.caller_phone,
        subject: form.subject,
        category: form.category,
        direction: form.direction,
        notes: form.notes,
        outcome: form.outcome,
        priority: form.priority,
      });
      setForm({ caller_name: '', caller_phone: '', subject: '', category: 'general', direction: 'inbound', notes: '', outcome: 'resolved', priority: 'medium' });
      setShowForm(false);
      onRefresh();
    } catch (e) {
      setError(e.message);
    }
    setSaving(false);
  };

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search calls…" value={search} onChange={e => setSearch(e.target.value)} className="pl-9 rounded-xl h-9 text-xs" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="h-9 border border-input rounded-xl px-2 text-xs bg-transparent">
          <option value="all">All Statuses</option>
          {CALL_STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <Button onClick={() => setShowForm(s => !s)} className="rounded-xl h-9">
          <PhoneCall className="w-4 h-4 mr-1" /> Log Call
        </Button>
      </div>

      {/* Inline form */}
      {showForm && (
        <Card className="border-primary/30">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-accent text-sm">Log New Call</h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-muted-foreground font-semibold mb-0.5 block">Caller Name</label>
                <Input value={form.caller_name} onChange={e => setForm(f => ({...f, caller_name: e.target.value}))} className="rounded-lg h-8 text-xs" />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground font-semibold mb-0.5 block">Phone</label>
                <Input value={form.caller_phone} onChange={e => setForm(f => ({...f, caller_phone: e.target.value}))} className="rounded-lg h-8 text-xs" placeholder="+971…" />
              </div>
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground font-semibold mb-0.5 block">Subject</label>
              <Input value={form.subject} onChange={e => setForm(f => ({...f, subject: e.target.value}))} className="rounded-lg h-8 text-xs" placeholder="Brief summary…" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-muted-foreground font-semibold mb-0.5 block">Direction</label>
                <select value={form.direction} onChange={e => setForm(f => ({...f, direction: e.target.value}))} className="w-full h-8 border border-input rounded-lg px-2 text-xs bg-transparent">
                  <option value="inbound">Inbound</option>
                  <option value="outbound">Outbound</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground font-semibold mb-0.5 block">Category</label>
                <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))} className="w-full h-8 border border-input rounded-lg px-2 text-xs bg-transparent">
                  {CALL_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground font-semibold mb-0.5 block">Outcome</label>
                <select value={form.outcome} onChange={e => setForm(f => ({...f, outcome: e.target.value}))} className="w-full h-8 border border-input rounded-lg px-2 text-xs bg-transparent">
                  {CALL_OUTCOMES.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground font-semibold mb-0.5 block">Notes</label>
              <textarea value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} rows={2} className="w-full border border-input rounded-lg px-2 py-1 text-xs" placeholder="Call details…" />
            </div>
            {error && <p className="text-[10px] text-red-500">{error}</p>}
            <Button onClick={handleLog} disabled={saving} className="w-full rounded-xl h-9">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <PhoneCall className="w-4 h-4 mr-1" />}
              {saving ? 'Saving…' : 'Save Call Log'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Calls table */}
      {loading ? (
        <div className="flex items-center justify-center h-24"><Loader2 className="w-5 h-5 text-primary animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
          <Phone className="w-8 h-8 mb-2 opacity-40" />
          <p className="text-xs">No calls logged yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-border/50 rounded-xl">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-secondary text-accent">
                {['Call #', 'Date', 'Caller', 'Direction', 'Subject', 'Duration', 'Status', 'Outcome', 'Agent'].map(h => (
                  <th key={h} className="text-left px-3 py-2 font-semibold whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 50).map((c, i) => {
                const stMeta = CALL_STATUS_MAP[c.status] || {};
                const oMeta = OUTCOME_MAP[c.outcome] || {};
                return (
                  <tr key={c.id || i} className={`border-t border-border/40 ${i % 2 === 0 ? 'bg-white' : 'bg-secondary/20'}`}>
                    <td className="px-3 py-2 font-mono text-[10px] font-bold text-accent">{c.call_number}</td>
                    <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">{c.created_date?.slice(0, 10)}<br /><span className="text-[10px]">{c.created_date?.slice(11, 16)}</span></td>
                    <td className="px-3 py-2">
                      <p className="font-medium text-accent">{c.caller_name || '—'}</p>
                      <p className="text-[10px] text-muted-foreground">{c.caller_phone || ''}</p>
                    </td>
                    <td className="px-3 py-2">
                      {c.direction === 'outbound'
                        ? <PhoneOutgoing className="w-3.5 h-3.5 text-orange-500" />
                        : <PhoneIncoming className="w-3.5 h-3.5 text-emerald-500" />}
                    </td>
                    <td className="px-3 py-2 max-w-[160px] truncate">
                      <span className="text-accent">{c.subject || '—'}</span>
                      <span className="block text-[10px] text-muted-foreground">{(CAT_MAP[c.category] || {}).label || c.category}</span>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                      <Clock className="w-3 h-3 inline mr-1" />{formatDuration(c.duration_seconds)}
                    </td>
                    <td className="px-3 py-2">
                      <Badge className={`text-[9px] rounded-lg ${stMeta.color || 'bg-gray-100'} border-0`}>{stMeta.label || c.status}</Badge>
                    </td>
                    <td className="px-3 py-2">
                      <Badge className={`text-[9px] rounded-lg ${oMeta.color || 'bg-gray-100'} border-0`}>{oMeta.label || c.outcome}</Badge>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">{c.agent_name || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length > 50 && <p className="text-[10px] text-muted-foreground text-center py-2 border-t border-border/40">Showing 50 of {filtered.length}</p>}
        </div>
      )}
    </div>
  );
}