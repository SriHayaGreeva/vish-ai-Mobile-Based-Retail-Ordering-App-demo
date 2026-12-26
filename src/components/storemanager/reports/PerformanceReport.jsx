import React, { useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { DollarSign, Package, Star, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function PerformanceReport({ tasks, reviews }) {
  const delivered = useMemo(() => tasks.filter(t => t.status === 'delivered'), [tasks]);
  const totalSales = delivered.reduce((s, t) => s + (t.total_amount || 0), 0);
  const avgOrder = delivered.length ? totalSales / delivered.length : 0;
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length : null;
  const successRate = tasks.length ? (delivered.length / tasks.length * 100) : 0;

  const last14 = useMemo(() => Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i));
    const dateStr = d.toISOString().slice(0, 10);
    const dayTasks = delivered.filter(t => (t.delivered_at || t.created_date || '').slice(0, 10) === dateStr);
    return {
      day: d.toLocaleDateString('en-AE', { day: 'numeric', month: 'short' }),
      sales: dayTasks.reduce((s, t) => s + (t.total_amount || 0), 0),
    };
  }), [delivered]);

  const kpis = [
    { label: 'Total Sales', value: `AED ${totalSales.toFixed(0)}`, icon: DollarSign, color: 'text-primary bg-primary/10' },
    { label: 'Delivered Orders', value: delivered.length, icon: Package, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Avg Order Value', value: `AED ${avgOrder.toFixed(0)}`, icon: TrendingUp, color: 'text-blue-600 bg-blue-50' },
    { label: 'Avg Driver Rating', value: avgRating !== null ? `${avgRating.toFixed(1)} ★` : '—', icon: Star, color: 'text-amber-600 bg-amber-50' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {kpis.map(k => (
          <Card key={k.label} className="border-border/50">
            <CardContent className="p-4">
              <div className={`w-8 h-8 rounded-xl ${k.color} flex items-center justify-center mb-2`}>
                <k.icon className="w-4 h-4" />
              </div>
              <p className="text-xl font-display font-bold text-accent">{k.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{k.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading font-bold text-accent text-sm">Sales — Last 14 Days</h3>
            <span className="text-xs text-muted-foreground">Delivery success: {successRate.toFixed(0)}%</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={last14}>
              <XAxis dataKey="day" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => `AED ${v.toFixed(0)}`} />
              <Bar dataKey="sales" name="Sales" fill="hsl(30,100%,50%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}