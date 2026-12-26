import React, { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Search, Filter, Clock, AlertOctagon, Loader2, Inbox } from 'lucide-react';
import { TICKET_STATUSES, PRIORITIES, TICKET_CATEGORIES,slaStatus, timeAgo } from '@/lib/supportConfig';

const STATUS_MAP = Object.fromEntries(TICKET_STATUSES.map(s => [s.id, s]));
const PRIORITY_MAP = Object.fromEntries(PRIORITIES.map(p => [p.id, p]));
const CAT_MAP = Object.fromEntries(TICKET_CATEGORIES.map(c => [c.id, c]));

export default function TicketQueue({ tickets, users, loading, selectedId, onSelect }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('sla'); // sla | priority | newest

  const agents = useMemo(() => users.filter(u => u.role === 'admin' || u.role === 'super_admin' || u.role === 'support'), [users]);

  const filtered = useMemo(() => {
    let list = tickets.filter(t => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = [t.ticket_number, t.subject, t.raised_by_name, t.raised_by_email].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    // Sort
    list = [...list];
    if (sortBy === 'sla') {
      list.sort((a, b) => {
        const sa = slaStatus(a.sla_deadline).breached ? -1 : 0;
        const sb = slaStatus(b.sla_deadline).breached ? -1 : 0;
        if (sa !== sb) return sa - sb;
        return new Date(a.sla_deadline || 0) - new Date(b.sla_deadline || 0);
      });
    } else if (sortBy === 'priority') {
      const order = { urgent: 0, high: 1, medium: 2, low: 3 };
      list.sort((a, b) => (order[a.priority] || 3) - (order[b.priority] || 3));
    } else {
      list.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    }
    return list;
  }, [tickets, statusFilter, priorityFilter, search, sortBy]);

  const hasFilters = search || statusFilter !== 'all' || priorityFilter !== 'all';

  // Count badges per status
  const statusCounts = useMemo(() => {
    const map = {};
    tickets.forEach(t => { map[t.status] = (map[t.status] || 0) + 1; });
    return map;
  }, [tickets]);

  return (
    <div className="flex flex-col h-full">
      {/* Filters */}
      <div className="p-3 border-b border-border/50 space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Ticket #, subject, customer…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 rounded-xl h-9 text-xs"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {/* Status quick-filter chips */}
          <button
            onClick={() => setStatusFilter('all')}
            className={`text-[10px] font-semibold px-2 py-1 rounded-full border transition-all ${statusFilter === 'all' ? 'bg-accent text-white border-accent' : 'border-border text-muted-foreground hover:border-accent/40'}`}
          >
            All ({tickets.length})
          </button>
          {TICKET_STATUSES.map(s => {
            const count = statusCounts[s.id] || 0;
            if (count === 0 && statusFilter !== s.id) return null;
            return (
              <button
                key={s.id}
                onClick={() => setStatusFilter(s.id)}
                className={`text-[10px] font-semibold px-2 py-1 rounded-full border transition-all ${statusFilter === s.id ? 'bg-accent text-white border-accent' : `${s.color} border-transparent hover:opacity-80`}`}
              >
                {s.label} ({count})
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className="h-8 border border-input rounded-lg px-2 text-xs bg-transparent flex-1">
            <option value="all">All Priorities</option>
            {PRIORITIES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="h-8 border border-input rounded-lg px-2 text-xs bg-transparent flex-1">
            <option value="sla">Sort: SLA</option>
            <option value="priority">Sort: Priority</option>
            <option value="newest">Sort: Newest</option>
          </select>
        </div>
        {hasFilters && (
          <button
            onClick={() => { setSearch(''); setStatusFilter('all'); setPriorityFilter('all'); }}
            className="text-[10px] text-red-500 hover:underline font-medium"
          >
            <Filter className="w-3 h-3 inline mr-1" />Clear filters
          </button>
        )}
      </div>

      {/* Ticket list */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 className="w-5 h-5 text-primary animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
            <Inbox className="w-8 h-8 mb-2 opacity-40" />
            <p className="text-xs">No tickets match your filters.</p>
          </div>
        ) : (
          filtered.map(t => {
            const isSel = t.id === selectedId;
            const sla = slaStatus(t.sla_deadline);
            const prio = PRIORITY_MAP[t.priority] || PRIORITIES[1];
            const stMeta = STATUS_MAP[t.status] || TICKET_STATUSES[0];
            const unread = (t.messages || []).filter(m => m.role === 'customer').length > 0 && !t.first_response_at;
            return (
              <button
                key={t.id}
                onClick={() => onSelect(t.id)}
                className={`w-full text-left p-3 border-b border-border/40 transition-all hover:bg-secondary/30 ${isSel ? 'bg-primary/5 border-l-4 border-l-primary' : ''}`}
              >
                <div className="flex items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className={`text-[10px] font-mono font-bold ${prio.color} px-1.5 py-0.5 rounded`}>{t.ticket_number}</span>
                      {unread && <span className="w-2 h-2 rounded-full bg-primary animate-pulse" title="Awaiting first response" />}
                      {sla.breached && <AlertOctagon className="w-3 h-3 text-red-500" />}
                    </div>
                    <p className="text-xs font-semibold text-accent truncate">{t.subject}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {t.raised_by_name || 'Unknown'} · {timeAgo(t.created_date)}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold ${stMeta.color}`}>{stMeta.label}</span>
                      {t.category && t.category !== 'general' && (
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${(CAT_MAP[t.category] || {}).color || 'bg-gray-100 text-gray-600'}`}>
                          {(CAT_MAP[t.category] || {}).label || t.category}
                        </span>
                      )}
                      {t.assigned_to_name && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 font-medium">👤 {t.assigned_to_name.split(' ')[0]}</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <Clock className={`w-3 h-3 ${sla.color} mx-auto mb-0.5`} />
                    <p className={`text-[9px] font-semibold ${sla.color}`}>{sla.label}</p>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Footer count */}
      <div className="px-3 py-2 border-t border-border/50 bg-secondary/30 text-[10px] text-muted-foreground text-center">
        {filtered.length} of {tickets.length} tickets
      </div>
    </div>
  );
}