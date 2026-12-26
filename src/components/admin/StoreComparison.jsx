import React, { useState, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Store, DollarSign, ShoppingBag, Gift, Users, Scale } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const STORE_COLORS = ['hsl(30,100%,50%)', 'hsl(26,60%,22%)'];

export default function StoreComparison() {
  const [stores, setStores] = useState([]);
  const [orders, setOrders] = useState([]);
  const [deliveryTasks, setDeliveryTasks] = useState([]);
  const [loyaltyTx, setLoyaltyTx] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.entities.Store.list(),
      base44.entities.Order.list('-created_date', 500),
      base44.entities.DeliveryTask.list('-created_date', 500),
      base44.entities.LoyaltyTransaction.list('-created_date', 500),
    ]).then(([s, o, dt, lt]) => {
      setStores(s.filter(st => st.is_active !== false));
      setOrders(o);
      setDeliveryTasks(dt);
      setLoyaltyTx(lt);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const storeStats = useMemo(() => stores.map(store => {
    // Orders attributed to a store via store_location (name or code) or via delivery tasks
    const taskOrderIds = new Set(deliveryTasks.filter(t => t.store_id === store.id).map(t => t.order_id));
    const storeOrders = orders.filter(o =>
      o.store_location === store.name || o.store_location === store.code || taskOrderIds.has(o.id)
    );
    const completed = storeOrders.filter(o => o.status !== 'cancelled');
    const sales = completed.reduce((s, o) => s + (o.total_amount || 0), 0);
    const tx = loyaltyTx.filter(t => t.store_id === store.id);
    const earned = tx.filter(t => t.type === 'earn').reduce((s, t) => s + (t.points || 0), 0);
    const redeemed = tx.filter(t => t.type === 'redeem').reduce((s, t) => s + Math.abs(t.points || 0), 0);
    const members = new Set(tx.map(t => t.customer_id)).size;
    return {
      store,
      sales,
      orderCount: storeOrders.length,
      avgOrder: completed.length ? sales / completed.length : 0,
      delivered: storeOrders.filter(o => ['delivered', 'collected'].includes(o.status)).length,
      pointsEarned: earned,
      pointsRedeemed: redeemed,
      loyaltyTxCount: tx.length,
      loyaltyMembers: members,
    };
  }), [stores, orders, deliveryTasks, loyaltyTx]);

  const chartData = useMemo(() => [
    { metric: 'Sales (AED)', ...Object.fromEntries(storeStats.map(s => [s.store.name, Math.round(s.sales)])) },
    { metric: 'Orders', ...Object.fromEntries(storeStats.map(s => [s.store.name, s.orderCount])) },
    { metric: 'Coins Earned', ...Object.fromEntries(storeStats.map(s => [s.store.name, s.pointsEarned])) },
    { metric: 'Coins Redeemed', ...Object.fromEntries(storeStats.map(s => [s.store.name, s.pointsRedeemed])) },
  ], [storeStats]);

  if (loading) return (
    <div className="flex justify-center py-10">
      <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  const rows = [
    { label: 'Total Sales', icon: DollarSign, fmt: s => `AED ${s.sales.toFixed(0)}` },
    { label: 'Total Orders', icon: ShoppingBag, fmt: s => s.orderCount },
    { label: 'Avg Order Value', icon: DollarSign, fmt: s => `AED ${s.avgOrder.toFixed(0)}` },
    { label: 'Delivered / Collected', icon: ShoppingBag, fmt: s => s.delivered },
    { label: 'VISH Coins Earned', icon: Gift, fmt: s => s.pointsEarned.toLocaleString() },
    { label: 'VISH Coins Redeemed', icon: Gift, fmt: s => s.pointsRedeemed.toLocaleString() },
    { label: 'Loyalty Transactions', icon: Gift, fmt: s => s.loyaltyTxCount },
    { label: 'Active Loyalty Members', icon: Users, fmt: s => s.loyaltyMembers },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Scale className="w-4 h-4 text-primary" />
        <h2 className="font-heading font-bold text-accent">Store Comparison</h2>
        <p className="text-xs text-muted-foreground">Sales performance & loyalty engagement side by side</p>
      </div>

      {/* Store headers */}
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${storeStats.length}, 1fr)` }}>
        {storeStats.map((s, i) => (
          <Card key={s.store.id} className="border-border/50" style={{ borderTopColor: STORE_COLORS[i % STORE_COLORS.length], borderTopWidth: 3 }}>
            <CardContent className="p-4 text-center">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-2">
                <Store className="w-4 h-4 text-primary" />
              </div>
              <p className="font-heading font-bold text-accent text-sm">{s.store.name}</p>
              <p className="text-[10px] text-muted-foreground">{s.store.code} · {s.store.emirate}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Comparison table */}
      <Card className="border-border/50">
        <CardContent className="p-4">
          <div className="divide-y divide-border/50">
            {rows.map(row => {
              const values = storeStats.map(row.fmt);
              return (
                <div key={row.label} className="py-2.5 grid items-center gap-2" style={{ gridTemplateColumns: `1.4fr repeat(${storeStats.length}, 1fr)` }}>
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <row.icon className="w-3.5 h-3.5 text-primary/70" />
                    {row.label}
                  </div>
                  {values.map((v, i) => (
                    <p key={i} className="text-sm font-bold text-accent text-center">{v}</p>
                  ))}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Side-by-side bar chart */}
      <Card className="border-border/50">
        <CardContent className="p-4">
          <h3 className="font-heading font-bold text-accent text-sm mb-3">Metric Comparison</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData}>
              <XAxis dataKey="metric" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              {storeStats.map((s, i) => (
                <Bar key={s.store.id} dataKey={s.store.name} fill={STORE_COLORS[i % STORE_COLORS.length]} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}