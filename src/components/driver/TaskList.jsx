import React, { useState } from 'react';
import { Search, MapPin, Clock, Truck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const STATUS_STYLE = {
  assigned: { label: 'New', color: 'bg-blue-100 text-blue-800' },
  accepted: { label: 'Accepted', color: 'bg-indigo-100 text-indigo-800' },
  in_transit: { label: 'In Transit', color: 'bg-orange-100 text-orange-800' },
  arrived: { label: 'Arrived', color: 'bg-amber-100 text-amber-800' },
  delivered: { label: 'Delivered', color: 'bg-emerald-100 text-emerald-800' },
  failed: { label: 'Failed', color: 'bg-red-100 text-red-800' },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-600' },
};

function timeAgo(iso) {
  if (!iso) return '';
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ${m % 60}m ago`;
}

export default function TaskList({ tasks, selectedId, onSelect, filter = 'active', onFilter }) {
  const [query, setQuery] = useState('');

  const filtered = tasks.filter((t) => {
    if (filter === 'active' && ['delivered', 'failed', 'cancelled'].includes(t.status)) return false;
    if (filter === 'done' && !['delivered', 'failed'].includes(t.status)) return false;
    if (filter === 'all') return true;
    if (query) {
      const q = query.toLowerCase();
      if (!(`${t.task_number} ${t.customer_name || ''} ${t.store_name || ''} ${t.order_number || ''}`.toLowerCase().includes(q))) return false;
    }
    return true;
  }).sort((a, b) => new Date(b.assigned_at || b.created_date) - new Date(a.assigned_at || a.created_date));

  const counters = {
    active: tasks.filter((t) => !['delivered', 'failed', 'cancelled'].includes(t.status)).length,
    done: tasks.filter((t) => ['delivered', 'failed'].includes(t.status)).length,
    all: tasks.length,
  };

  return (
    <div className="flex flex-col h-full">
      {/* Search + filter chips */}
      <div className="p-3 border-b border-border/50 space-y-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, customers…"
            className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-input bg-transparent focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex gap-1">
          {[['active', 'Active', counters.active], ['done', 'History', counters.done], ['all', 'All', counters.all]].map(([val, label, count]) => (
            <button
              key={val}
              onClick={() => onFilter(val)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter === val ? 'bg-primary text-white' : 'bg-secondary/50 text-muted-foreground hover:text-accent'}`}
            >
              {label} {count > 0 && <span className="opacity-70">· {count}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground px-4 text-center">
            <Truck className="w-8 h-8 mb-2 opacity-30" />
            <p className="text-sm">{query ? 'No tasks match your search.' : 'No deliveries assigned yet.'}</p>
          </div>
        ) : (
          filtered.map((t) => {
            const st = STATUS_STYLE[t.status] || STATUS_STYLE.assigned;
            const isSelected = selectedId === t.id;
            return (
              <button
                key={t.id}
                onClick={() => onSelect(t.id)}
                className={`w-full text-left p-3 border-b border-border/50 transition-colors ${isSelected ? 'bg-primary/10 border-l-4 border-l-primary' : 'hover:bg-secondary/30'}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-accent">{t.task_number}</span>
                  <Badge className={`text-[9px] rounded-md ${st.color}`}>{st.label}</Badge>
                </div>
                <p className="text-sm font-semibold truncate">{t.customer_name || 'Customer'}</p>
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{t.customer_address || (t.customer_lat ? `${t.customer_lat}, ${t.customer_lng}` : 'Address pending')}</span>
                </div>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-[10px] text-muted-foreground">{t.store_name}</span>
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {timeAgo(t.assigned_at || t.created_date)}
                  </span>
                </div>
                {t.total_amount != null && (
                  <p className="text-xs font-semibold text-accent mt-1">AED {Number(t.total_amount).toFixed(2)} · {t.payment_method}</p>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}