import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollText, ArrowDownToLine, ArrowUpFromLine, RefreshCw } from 'lucide-react';

const STATUS_STYLES = {
  success: 'bg-green-100 text-green-800',
  partial: 'bg-amber-100 text-amber-800',
  failed: 'bg-red-100 text-red-800',
  pending: 'bg-blue-100 text-blue-800',
};

const INTERFACE_LABELS = {
  price_update: 'Price Update',
  stock_update: 'Stock Data',
  daily_summary: 'Daily Summary',
};

export default function SapLogs({ logs, onRefresh }) {
  return (
    <Card className="border-border/50">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-primary" />
            <h3 className="font-heading font-bold text-accent text-sm">Interface Log</h3>
          </div>
          <button onClick={onRefresh} className="text-xs text-primary font-semibold flex items-center gap-1">
            <RefreshCw className="w-3 h-3" /> Refresh
          </button>
        </div>
        <div className="space-y-2">
          {logs.map(l => (
            <div key={l.id} className="bg-secondary/50 rounded-lg px-3 py-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  {l.direction === 'inbound' ? <ArrowDownToLine className="w-3 h-3 text-emerald-600" /> : <ArrowUpFromLine className="w-3 h-3 text-blue-600" />}
                  <span className="text-xs font-semibold text-accent">{INTERFACE_LABELS[l.interface] || l.interface}</span>
                  <Badge className={`text-[10px] rounded-lg ${STATUS_STYLES[l.status] || ''}`}>{l.status}</Badge>
                  {l.store_code && <Badge variant="outline" className="text-[10px] rounded-lg">{l.store_code}</Badge>}
                </div>
                <span className="text-[10px] text-muted-foreground">{(l.created_date || '').slice(0, 16).replace('T', ' ')}</span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">{l.summary}</p>
              {l.errors?.length > 0 && (
                <p className="text-[10px] text-red-600 mt-0.5">{l.errors.slice(0, 3).join(' · ')}{l.errors.length > 3 ? ` (+${l.errors.length - 3} more)` : ''}</p>
              )}
            </div>
          ))}
          {logs.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">No interface runs yet.</p>}
        </div>
      </CardContent>
    </Card>
  );
}