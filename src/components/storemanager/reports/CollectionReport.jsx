import React, { useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Banknote, CreditCard, Wallet } from 'lucide-react';

const METHOD_META = {
  cash: { label: 'Cash Collected', icon: Banknote, color: 'text-emerald-600 bg-emerald-50' },
  card: { label: 'Card Payments', icon: CreditCard, color: 'text-blue-600 bg-blue-50' },
  wallet: { label: 'Wallet Payments', icon: Wallet, color: 'text-violet-600 bg-violet-50' },
};

export default function CollectionReport({ tasks }) {
  const delivered = useMemo(() => tasks.filter(t => t.status === 'delivered'), [tasks]);

  const byMethod = useMemo(() => ['cash', 'card', 'wallet'].map(m => ({
    method: m,
    total: delivered.filter(t => t.payment_method === m).reduce((s, t) => s + (t.total_amount || 0), 0),
    count: delivered.filter(t => t.payment_method === m).length,
  })), [delivered]);

  const byDay = useMemo(() => {
    const map = {};
    delivered.forEach(t => {
      const day = (t.delivered_at || t.created_date || '').slice(0, 10);
      if (!day) return;
      map[day] = map[day] || { cash: 0, card: 0, wallet: 0, total: 0 };
      map[day][t.payment_method || 'card'] += t.total_amount || 0;
      map[day].total += t.total_amount || 0;
    });
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 14);
  }, [delivered]);

  const grandTotal = delivered.reduce((s, t) => s + (t.total_amount || 0), 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {byMethod.map(m => {
          const meta = METHOD_META[m.method];
          return (
            <Card key={m.method} className="border-border/50">
              <CardContent className="p-4">
                <div className={`w-8 h-8 rounded-xl ${meta.color} flex items-center justify-center mb-2`}>
                  <meta.icon className="w-4 h-4" />
                </div>
                <p className="text-lg font-display font-bold text-accent">AED {m.total.toFixed(0)}</p>
                <p className="text-xs text-muted-foreground">{meta.label}</p>
                <p className="text-[10px] text-muted-foreground">{m.count} orders</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <Card className="border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading font-bold text-accent text-sm">Daily Collection Summary</h3>
            <span className="text-xs font-bold text-primary">Total: AED {grandTotal.toFixed(0)}</span>
          </div>
          <div className="space-y-1.5">
            {byDay.map(([day, v]) => (
              <div key={day} className="flex items-center justify-between text-xs bg-secondary/50 rounded-lg px-3 py-2">
                <span className="font-medium text-accent">{day}</span>
                <div className="flex gap-3 text-muted-foreground">
                  <span>💵 {v.cash.toFixed(0)}</span>
                  <span>💳 {v.card.toFixed(0)}</span>
                  <span>👛 {v.wallet.toFixed(0)}</span>
                  <span className="font-bold text-accent">AED {v.total.toFixed(0)}</span>
                </div>
              </div>
            ))}
            {byDay.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">No collections yet.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}