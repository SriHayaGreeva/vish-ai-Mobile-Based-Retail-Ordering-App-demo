import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const STATUS_STYLES = {
  assigned: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  in_transit: 'bg-orange-100 text-orange-800',
  arrived: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  cancelled: 'bg-gray-100 text-gray-700',
};

export default function OrdersReport({ tasks }) {
  const [filter, setFilter] = useState('all');
  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 flex-wrap">
        {['all', 'delivered', 'in_transit', 'assigned', 'failed'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize ${filter === f ? 'bg-accent text-white' : 'bg-secondary text-muted-foreground'}`}>
            {f.replace(/_/g, ' ')}
          </button>
        ))}
      </div>
      {filtered.map(t => (
        <Card key={t.id} className="border-border/50">
          <CardContent className="p-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-heading font-bold text-accent text-sm">#{t.order_number || t.task_number}</span>
                <Badge className={`text-[10px] rounded-lg ${STATUS_STYLES[t.status] || 'bg-gray-100 text-gray-700'}`}>{t.status?.replace(/_/g, ' ')}</Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 truncate">{t.customer_name} · 🚚 {t.driver_name}{t.items_summary ? ` · ${t.items_summary}` : ''}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="font-bold text-accent text-sm">AED {(t.total_amount || 0).toFixed(2)}</p>
              <p className="text-[10px] text-muted-foreground">{(t.created_date || '').slice(0, 10)}</p>
            </div>
          </CardContent>
        </Card>
      ))}
      {filtered.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No orders found.</p>}
    </div>
  );
}