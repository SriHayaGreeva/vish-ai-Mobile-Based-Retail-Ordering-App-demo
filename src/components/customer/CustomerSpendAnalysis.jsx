import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, AlertTriangle, DollarSign, Calendar, ShoppingBag } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const PALETTE = ['#ff6b00', '#1a3a1a', '#fbbf24', '#6366f1', '#10b981'];
const PARTNER_COLORS = { Talabat: '#ff6b00', Noon: '#fbbf24', Careem: '#1a3a1a' };

export default function CustomerSpendAnalysis({ user, orders = [] }) {
  const now = new Date();

  const thisMonthOrders = useMemo(() => orders.filter(o => {
    const d = new Date(o.created_date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && o.status !== 'cancelled';
  }), [orders]);

  const lastMonthOrders = useMemo(() => orders.filter(o => {
    const d = new Date(o.created_date);
    const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return d.getMonth() === lm.getMonth() && d.getFullYear() === lm.getFullYear() && o.status !== 'cancelled';
  }), [orders]);

  const thisMonthTotal = thisMonthOrders.reduce((s, o) => s + (o.total_amount || 0), 0);
  const lastMonthTotal = lastMonthOrders.reduce((s, o) => s + (o.total_amount || 0), 0);
  const avgOrder = thisMonthOrders.length ? thisMonthTotal / thisMonthOrders.length : 0;

  const monthlyBudget = user?.monthly_budget || 0;
  const weeklyBudget = user?.weekly_budget || 0;
  const perOrderLimit = user?.per_order_limit || 0;

  const budgetPct = monthlyBudget ? Math.min((thisMonthTotal / monthlyBudget) * 100, 100) : 0;
  const isOverMonthly = monthlyBudget && thisMonthTotal > monthlyBudget;
  const isOverPerOrder = perOrderLimit && thisMonthOrders.some(o => (o.total_amount || 0) > perOrderLimit);

  // Monthly trend (last 6 months)
  const monthlyTrend = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const monthOrders = orders.filter(o => {
      const od = new Date(o.created_date);
      return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear() && o.status !== 'cancelled';
    });
    return {
      month: d.toLocaleDateString('en-AE', { month: 'short' }),
      total: monthOrders.reduce((s, o) => s + (o.total_amount || 0), 0),
      orders: monthOrders.length,
    };
  });

  // By delivery partner
  const partnerBreakdown = ['Talabat', 'Noon', 'Careem'].map(p => ({
    name: p,
    value: thisMonthOrders.filter(o => o.delivery_partner === p).reduce((s, o) => s + (o.total_amount || 0), 0),
  })).filter(p => p.value > 0);

  // Week buckets for this month
  const weeklyData = [1, 2, 3, 4].map(w => {
    const weekOrders = thisMonthOrders.filter(o => {
      const day = new Date(o.created_date).getDate();
      return day >= (w - 1) * 7 + 1 && day <= w * 7;
    });
    return {
      week: `W${w}`,
      spent: weekOrders.reduce((s, o) => s + (o.total_amount || 0), 0),
      limit: weeklyBudget,
    };
  });

  const momChange = lastMonthTotal ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal * 100).toFixed(1) : null;

  return (
    <div className="p-4 space-y-4 pb-8">
      <div>
        <h1 className="font-display font-bold text-xl text-accent">Spend Analysis</h1>
        <p className="text-xs text-muted-foreground mt-0.5">{now.toLocaleDateString('en-AE', { month: 'long', year: 'numeric' })}</p>
      </div>

      {/* Alerts */}
      {(isOverMonthly || isOverPerOrder) && (
        <div className="space-y-2">
          {isOverMonthly && (
            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl p-3">
              <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
              <p className="text-xs text-red-700"><strong>Monthly budget exceeded!</strong> Spent AED {thisMonthTotal.toFixed(0)} of your AED {monthlyBudget} limit.</p>
            </motion.div>
          )}
          {isOverPerOrder && (
            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl p-3">
              <AlertTriangle className="w-4 h-4 text-orange-500 flex-shrink-0" />
              <p className="text-xs text-orange-700"><strong>Per-order limit exceeded</strong> on one or more orders (limit: AED {perOrderLimit}).</p>
            </motion.div>
          )}
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'This Month', value: `AED ${thisMonthTotal.toFixed(0)}`, icon: DollarSign, sub: monthlyBudget ? `of AED ${monthlyBudget} budget` : 'no budget set', alert: isOverMonthly },
          { label: 'Orders', value: thisMonthOrders.length, icon: ShoppingBag, sub: `avg AED ${avgOrder.toFixed(0)}/order` },
          { label: 'vs Last Month', value: momChange ? `${momChange > 0 ? '+' : ''}${momChange}%` : '—', icon: momChange > 0 ? TrendingUp : TrendingDown, sub: `Last: AED ${lastMonthTotal.toFixed(0)}`, alert: momChange > 20 },
          { label: 'Avg per Order', value: `AED ${avgOrder.toFixed(0)}`, icon: Calendar, sub: perOrderLimit ? `limit AED ${perOrderLimit}` : 'no limit set', alert: perOrderLimit && avgOrder > perOrderLimit },
        ].map((kpi, i) => (
          <Card key={i} className={`border-border/50 ${kpi.alert ? 'border-red-200 bg-red-50/40' : ''}`}>
            <CardContent className="p-3">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center mb-1.5 ${kpi.alert ? 'bg-red-100' : 'bg-primary/10'}`}>
                <kpi.icon className={`w-3.5 h-3.5 ${kpi.alert ? 'text-red-500' : 'text-primary'}`} />
              </div>
              <p className={`text-lg font-display font-bold ${kpi.alert ? 'text-red-600' : 'text-accent'}`}>{kpi.value}</p>
              <p className="text-[10px] font-semibold text-muted-foreground">{kpi.label}</p>
              <p className="text-[10px] text-muted-foreground">{kpi.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Monthly budget bar */}
      {monthlyBudget > 0 && (
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-heading font-semibold text-accent">Monthly Budget</span>
              <span className={`text-sm font-bold ${isOverMonthly ? 'text-red-600' : 'text-accent'}`}>
                AED {thisMonthTotal.toFixed(0)} / {monthlyBudget}
              </span>
            </div>
            <div className="h-3 bg-secondary rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${budgetPct}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className={`h-full rounded-full ${isOverMonthly ? 'bg-red-500' : budgetPct > 80 ? 'bg-amber-500' : 'bg-primary'}`}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {isOverMonthly ? `Over by AED ${(thisMonthTotal - monthlyBudget).toFixed(0)}` : `AED ${(monthlyBudget - thisMonthTotal).toFixed(0)} remaining`}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Weekly spend chart */}
      {weeklyBudget > 0 && (
        <Card className="border-border/50">
          <CardContent className="p-4">
            <h3 className="font-heading font-bold text-accent text-sm mb-3">Weekly Spend vs Budget</h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={weeklyData}>
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={v => `AED ${v.toFixed(0)}`} />
                <Bar dataKey="spent" name="Spent" fill="hsl(30,100%,50%)" radius={[4,4,0,0]} />
                <Bar dataKey="limit" name="Budget" fill="#e2e8f0" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* 6-month trend */}
      <Card className="border-border/50">
        <CardContent className="p-4">
          <h3 className="font-heading font-bold text-accent text-sm mb-3">6-Month Spending Trend</h3>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={monthlyTrend}>
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => `AED ${v.toFixed(0)}`} />
              <Line type="monotone" dataKey="total" stroke="hsl(30,100%,50%)" strokeWidth={2.5} dot={{ r: 4, fill: 'hsl(30,100%,50%)' }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* By delivery partner */}
      {partnerBreakdown.length > 0 && (
        <Card className="border-border/50">
          <CardContent className="p-4">
            <h3 className="font-heading font-bold text-accent text-sm mb-3">By Delivery Partner</h3>
            <div className="space-y-2.5">
              {partnerBreakdown.map(p => {
                const pct = thisMonthTotal ? (p.value / thisMonthTotal) * 100 : 0;
                return (
                  <div key={p.name}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-accent">{p.name}</span>
                      <span className="text-muted-foreground">AED {p.value.toFixed(0)} ({pct.toFixed(0)}%)</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6 }}
                        style={{ backgroundColor: PARTNER_COLORS[p.name] || '#6366f1' }}
                        className="h-full rounded-full"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {orders.length === 0 && (
        <div className="text-center py-12">
          <TrendingUp className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No spend data yet. Place your first order!</p>
        </div>
      )}
    </div>
  );
}