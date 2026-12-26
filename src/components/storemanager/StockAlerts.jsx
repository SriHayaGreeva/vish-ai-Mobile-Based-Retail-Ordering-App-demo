import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, RefreshCw, Check, CheckCheck, Loader2, TrendingDown } from 'lucide-react';

const SEVERITY = {
  out_of_stock: { label: 'Out of stock', cls: 'bg-red-100 text-red-800' },
  critical: { label: 'Critical', cls: 'bg-orange-100 text-orange-800' },
  low: { label: 'Low', cls: 'bg-amber-100 text-amber-800' },
};

export default function StockAlerts({ store }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState(null);

  const load = useCallback(() => {
    base44.entities.StockAlert.filter({ store_id: store.id }, '-created_date', 100)
      .then(a => { setAlerts(a); setLoading(false); })
      .catch(() => setLoading(false));
  }, [store.id]);

  useEffect(() => { load(); }, [load]);

  const runCheck = async () => {
    setRunning(true);
    setRunResult(null);
    const res = await base44.functions.invoke('checkLowStock', {});
    setRunResult(res.data);
    setRunning(false);
    load();
  };

  const setStatus = async (alert, status) => {
    await base44.entities.StockAlert.update(alert.id, { status });
    setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, status } : a));
  };

  const active = alerts.filter(a => a.status === 'active');
  const others = alerts.filter(a => a.status !== 'active');

  if (loading) return <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">
            Automatic check runs hourly — flags products below 10 units or with under 3 days of sales cover, and emails store managers.
          </p>
          {runResult && (
            <p className="text-[11px] text-green-700 mt-1">
              Check done: {runResult.new_alerts} new alert(s), {runResult.auto_resolved} auto-resolved.
            </p>
          )}
        </div>
        <Button size="sm" variant="outline" onClick={runCheck} disabled={running} className="rounded-xl shrink-0">
          {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />} Run Check Now
        </Button>
      </div>

      {active.map(a => (
        <Card key={a.id} className="border-amber-200 bg-amber-50/40">
          <CardContent className="p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-accent text-sm">{a.product_name}</p>
                <Badge className={`text-[10px] rounded-lg ${SEVERITY[a.severity]?.cls || ''}`}>{SEVERITY[a.severity]?.label || a.severity}</Badge>
              </div>
              <p className="text-xs text-amber-800 font-semibold mt-0.5">{a.stock_quantity} units left · {a.reason}</p>
              <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                <TrendingDown className="w-3 h-3" />
                Selling ~{a.daily_sales_rate || 0}/day{a.days_of_cover != null ? ` · ~${a.days_of_cover} days of cover` : ''}
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setStatus(a, 'acknowledged')} className="rounded-xl text-xs shrink-0">
              <Check className="w-3.5 h-3.5" /> Acknowledge
            </Button>
          </CardContent>
        </Card>
      ))}
      {active.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">No active stock alerts. 👍</p>}

      {others.length > 0 && (
        <>
          <p className="text-xs font-bold text-muted-foreground pt-2">History</p>
          {others.slice(0, 20).map(a => (
            <div key={a.id} className="flex items-center gap-2 text-xs bg-secondary/50 rounded-lg px-3 py-2">
              <span className="flex-1 truncate">{a.product_name} — {a.stock_quantity} units · {(a.created_date || '').slice(0, 16).replace('T', ' ')}</span>
              <Badge variant="outline" className="text-[10px] rounded-lg">{a.status}</Badge>
              {a.status === 'acknowledged' && (
                <button onClick={() => setStatus(a, 'resolved')} className="text-green-700 hover:text-green-800" title="Mark resolved">
                  <CheckCheck className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}