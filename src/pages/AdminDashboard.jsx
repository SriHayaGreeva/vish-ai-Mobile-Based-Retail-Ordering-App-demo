import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Users, ShoppingBag, TrendingUp, TrendingDown, AlertTriangle, Package, DollarSign, BarChart2, LogOut, Clock, Percent, Star, Store, Tag, Gift, Barcode, Plug } from 'lucide-react';
import SapIntegration from '@/components/admin/sap/SapIntegration';
import ReportsDownload from '@/components/admin/ReportsDownload';
import BarcodePriceUpload from '@/components/admin/BarcodePriceUpload';
import PriceHistoryReport from '@/components/admin/PriceHistoryReport';
import StoresAdmin from '@/pages/admin/StoresAdmin';
import PromotionsAdmin from '@/pages/admin/PromotionsAdmin';
import LoyaltyAdmin from '@/pages/admin/LoyaltyAdmin';
import TopLoyaltyMembers from '@/components/admin/TopLoyaltyMembers';
import StoreComparison from '@/components/admin/StoreComparison';
import SuccessMatrix from '@/pages/admin/SuccessMatrix';
import { Target } from 'lucide-react';
import { Headset } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts';
import AamadmiLogo from '../components/AamadmiLogo';

const STATUS_COLORS = {
  building: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  picking: 'bg-purple-100 text-purple-800',
  out_for_delivery: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const PALETTE = ['#ff6b00', '#1a3a1a', '#fbbf24', '#6366f1', '#10b981'];

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersData, usersData] = await Promise.all([
        base44.entities.Order.list('-created_date', 100),
        base44.entities.User.list(),
      ]);
      setOrders(ordersData);
      setUsers(usersData);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const completedOrders = useMemo(() => orders.filter(o => o.status !== 'cancelled'), [orders]);
  const totalRevenue = useMemo(() => completedOrders.reduce((s, o) => s + (o.total_amount || 0), 0), [completedOrders]);
  const activeOrders = useMemo(() => orders.filter(o => !['delivered', 'collected', 'cancelled'].includes(o.status)), [orders]);
  const cancelledOrders = useMemo(() => orders.filter(o => o.status === 'cancelled'), [orders]);
  const avgOrderValue = completedOrders.length ? totalRevenue / completedOrders.length : 0;
  const cancellationRate = orders.length ? (cancelledOrders.length / orders.length * 100) : 0;

  // This month vs last month
  const now = new Date();
  const thisMonthOrders = useMemo(() => completedOrders.filter(o => {
    const d = new Date(o.created_date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }), [completedOrders]);
  const lastMonthOrders = useMemo(() => completedOrders.filter(o => {
    const d = new Date(o.created_date);
    const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return d.getMonth() === lm.getMonth() && d.getFullYear() === lm.getFullYear();
  }), [completedOrders]);
  const thisMonthRevenue = thisMonthOrders.reduce((s, o) => s + (o.total_amount || 0), 0);
  const lastMonthRevenue = lastMonthOrders.reduce((s, o) => s + (o.total_amount || 0), 0);
  const revenueGrowth = lastMonthRevenue ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1) : null;

  // Spend by delivery partner
  const partnerSpend = useMemo(() => ['Talabat', 'Noon', 'Careem'].map(p => ({
    name: p,
    value: completedOrders.filter(o => o.delivery_partner === p).reduce((s, o) => s + (o.total_amount || 0), 0),
    count: orders.filter(o => o.delivery_partner === p).length,
  })), [completedOrders, orders]);

  // Last 30 days revenue + orders
  const last30 = useMemo(() => Array.from({ length: 30 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (29 - i));
    const dateStr = d.toISOString().slice(0, 10);
    const dayOrders = completedOrders.filter(o => o.created_date?.slice(0, 10) === dateStr);
    return {
      day: i % 5 === 0 ? d.toLocaleDateString('en-AE', { day: 'numeric', month: 'short' }) : '',
      date: dateStr,
      revenue: dayOrders.reduce((s, o) => s + (o.total_amount || 0), 0),
      orders: dayOrders.length,
    };
  }), [completedOrders]);

  // Last 7 days
  const last7 = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().slice(0, 10);
    return {
      day: d.toLocaleDateString('en-AE', { weekday: 'short' }),
      orders: orders.filter(o => o.created_date?.slice(0, 10) === dateStr).length,
      revenue: completedOrders.filter(o => o.created_date?.slice(0, 10) === dateStr).reduce((s, o) => s + (o.total_amount || 0), 0),
    };
  }), [orders, completedOrders]);

  // 6-month trend
  const monthlyTrend = useMemo(() => Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const monthOrds = completedOrders.filter(o => {
      const od = new Date(o.created_date);
      return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear();
    });
    return {
      month: d.toLocaleDateString('en-AE', { month: 'short' }),
      revenue: monthOrds.reduce((s, o) => s + (o.total_amount || 0), 0),
      orders: monthOrds.length,
    };
  }), [completedOrders]);

  // Order status breakdown
  const statusBreakdown = useMemo(() => {
    const statuses = ['building','confirmed','picking','out_for_delivery','delivered','collected','cancelled'];
    return statuses.map(s => ({ name: s.replace(/_/g,' '), value: orders.filter(o => o.status === s).length })).filter(s => s.value > 0);
  }, [orders]);

  // Fulfilment split
  const fulfilmentSplit = useMemo(() => [
    { name: 'Delivery', value: orders.filter(o => o.fulfilment_type === 'delivery').length },
    { name: 'Pickup', value: orders.filter(o => o.fulfilment_type === 'pickup').length },
  ].filter(f => f.value > 0), [orders]);

  // Top customers by spend
  const topCustomers = useMemo(() => users.map(u => ({
    ...u,
    spent: completedOrders.filter(o => o.created_by_id === u.id).reduce((s, o) => s + (o.total_amount || 0), 0),
    orderCount: orders.filter(o => o.created_by_id === u.id).length,
  })).sort((a, b) => b.spent - a.spent).slice(0, 5), [users, completedOrders, orders]);

  // Budget overspend customers
  const overspendUsers = useMemo(() => users.filter(u => {
    const spent = completedOrders.filter(o => o.created_by_id === u.id).reduce((s, o) => s + (o.total_amount || 0), 0);
    return u.monthly_budget && spent > u.monthly_budget;
  }), [users, completedOrders]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart2 },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'stores', label: 'Stores', icon: Store },
    { id: 'promotions', label: 'Promotions', icon: Tag },
    { id: 'loyalty', label: 'Loyalty', icon: Gift },
    { id: 'topmembers', label: 'Top Members', icon: Star },
    { id: 'compare', label: 'Compare', icon: BarChart2 },
    { id: 'success', label: 'Success Matrix', icon: Target },
    { id: 'prices', label: 'Prices', icon: Barcode },
    { id: 'sap', label: 'SAP', icon: Plug },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="bg-accent text-white px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <AamadmiLogo className="h-9 w-auto rounded-lg" />
          <div>
            <p className="font-heading font-bold text-base leading-tight">VISH Admin</p>
            <p className="text-white/60 text-xs">Barakah Mart Control Panel</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {overspendUsers.length > 0 && (
            <div className="flex items-center gap-1 bg-red-500/20 text-red-300 text-xs px-2.5 py-1 rounded-full">
              <AlertTriangle className="w-3 h-3" />
              {overspendUsers.length} overspend
            </div>
          )}
          <Link to="/support" className="flex items-center gap-1.5 bg-primary/90 text-white text-xs font-semibold px-3 py-1.5 rounded-xl hover:bg-primary transition-colors">
            <Headset className="w-3.5 h-3.5" /> Support
          </Link>
          <button onClick={() => base44.auth.logout()} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-accent/90 px-6 flex gap-1 sticky top-[61px] z-10">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all ${activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-white/60 hover:text-white/80'}`}>
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-4 md:p-6 max-w-6xl mx-auto">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-5">

                {/* KPI Cards — row 1 */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: 'Total Revenue', value: `AED ${totalRevenue.toFixed(0)}`, sub: revenueGrowth ? `${revenueGrowth > 0 ? '▲' : '▼'} ${Math.abs(revenueGrowth)}% vs last month` : 'All time', icon: DollarSign, color: 'text-primary', bg: 'bg-primary/10', trend: revenueGrowth },
                    { label: 'This Month', value: `AED ${thisMonthRevenue.toFixed(0)}`, sub: `${thisMonthOrders.length} orders`, icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Avg Order Value', value: `AED ${avgOrderValue.toFixed(0)}`, sub: `${completedOrders.length} completed`, icon: ShoppingBag, color: 'text-violet-600', bg: 'bg-violet-50' },
                    { label: 'Cancellation Rate', value: `${cancellationRate.toFixed(1)}%`, sub: `${cancelledOrders.length} cancelled`, icon: Percent, color: cancellationRate > 15 ? 'text-red-500' : 'text-emerald-600', bg: cancellationRate > 15 ? 'bg-red-50' : 'bg-emerald-50' },
                  ].map((kpi, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                      <Card className="border-border/50">
                        <CardContent className="p-4">
                          <div className={`w-8 h-8 rounded-xl ${kpi.bg} flex items-center justify-center mb-2`}>
                            <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
                          </div>
                          <p className="text-2xl font-display font-bold text-accent">{kpi.value}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{kpi.label}</p>
                          {kpi.sub && <p className={`text-[10px] mt-0.5 ${kpi.trend > 0 ? 'text-emerald-600' : kpi.trend < 0 ? 'text-red-500' : 'text-muted-foreground'}`}>{kpi.sub}</p>}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {/* KPI Cards — row 2 */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: 'Total Orders', value: orders.length, icon: Package, color: 'text-orange-600', bg: 'bg-orange-50', sub: `${activeOrders.length} active now` },
                    { label: 'Customers', value: users.length, icon: Users, color: 'text-teal-600', bg: 'bg-teal-50', sub: `${overspendUsers.length} over budget` },
                    { label: 'Active Orders', value: activeOrders.length, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', sub: 'In progress' },
                    { label: 'Last Month Rev', value: `AED ${lastMonthRevenue.toFixed(0)}`, icon: TrendingDown, color: 'text-slate-500', bg: 'bg-slate-50', sub: `${lastMonthOrders.length} orders` },
                  ].map((kpi, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 + i * 0.07 }}>
                      <Card className="border-border/50">
                        <CardContent className="p-4">
                          <div className={`w-8 h-8 rounded-xl ${kpi.bg} flex items-center justify-center mb-2`}>
                            <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
                          </div>
                          <p className="text-2xl font-display font-bold text-accent">{kpi.value}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{kpi.label}</p>
                          {kpi.sub && <p className="text-[10px] text-muted-foreground mt-0.5">{kpi.sub}</p>}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {/* Overspend Alert */}
                {overspendUsers.length > 0 && (
                  <Card className="border-red-200 bg-red-50">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        <span className="font-heading font-bold text-red-700 text-sm">Budget Overspend Alerts</span>
                      </div>
                      <div className="space-y-1.5">
                        {overspendUsers.map(u => {
                          const spent = completedOrders.filter(o => o.created_by_id === u.id).reduce((s, o) => s + (o.total_amount || 0), 0);
                          return (
                            <div key={u.id} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 text-xs">
                              <span className="font-medium text-accent">{u.full_name || u.email}</span>
                              <span className="text-red-600 font-bold">AED {spent.toFixed(0)} / {u.monthly_budget} limit</span>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* 30-day Revenue + Orders Area Chart */}
                <Card className="border-border/50">
                  <CardContent className="p-4">
                    <h3 className="font-heading font-bold text-accent text-sm mb-3">Revenue & Orders — Last 30 Days</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <AreaChart data={last30}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(30,100%,50%)" stopOpacity={0.25}/>
                            <stop offset="95%" stopColor="hsl(30,100%,50%)" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="day" tick={{ fontSize: 10 }} interval={0} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip formatter={(v, n) => n === 'revenue' ? `AED ${v.toFixed(0)}` : v} />
                        <Area type="monotone" dataKey="revenue" name="Revenue" stroke="hsl(30,100%,50%)" strokeWidth={2} fill="url(#revGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* 6-month trend + Partner pie side by side */}
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-border/50">
                    <CardContent className="p-4">
                      <h3 className="font-heading font-bold text-accent text-sm mb-3">6-Month Revenue Trend</h3>
                      <ResponsiveContainer width="100%" height={180}>
                        <BarChart data={monthlyTrend}>
                          <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip formatter={v => `AED ${v.toFixed(0)}`} />
                          <Bar dataKey="revenue" name="Revenue" fill="hsl(30,100%,50%)" radius={[4,4,0,0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                  <Card className="border-border/50">
                    <CardContent className="p-4">
                      <h3 className="font-heading font-bold text-accent text-sm mb-3">Revenue by Delivery Partner</h3>
                      <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                          <Pie data={partnerSpend.filter(p => p.value > 0)} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65} label={({ name, value }) => `${name}: ${value.toFixed(0)}`} labelLine={false}>
                            {partnerSpend.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                          </Pie>
                          <Tooltip formatter={v => `AED ${v.toFixed(0)}`} />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>

                {/* Daily orders last 7 days + Status breakdown */}
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-border/50">
                    <CardContent className="p-4">
                      <h3 className="font-heading font-bold text-accent text-sm mb-3">Daily Orders — Last 7 Days</h3>
                      <ResponsiveContainer width="100%" height={160}>
                        <BarChart data={last7}>
                          <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                          <Tooltip />
                          <Bar dataKey="orders" name="Orders" fill="hsl(26,60%,22%)" radius={[4,4,0,0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                  <Card className="border-border/50">
                    <CardContent className="p-4">
                      <h3 className="font-heading font-bold text-accent text-sm mb-1">Order Status Breakdown</h3>
                      <p className="text-xs text-muted-foreground mb-3">All-time distribution</p>
                      <div className="space-y-2">
                        {statusBreakdown.map(s => {
                          const pct = orders.length ? (s.value / orders.length * 100) : 0;
                          const colors = { delivered: 'bg-emerald-500', collected: 'bg-teal-500', cancelled: 'bg-red-400', confirmed: 'bg-blue-400', building: 'bg-yellow-400', picking: 'bg-purple-400', 'out for delivery': 'bg-orange-400' };
                          return (
                            <div key={s.name}>
                              <div className="flex justify-between text-xs mb-0.5">
                                <span className="capitalize font-medium text-accent">{s.name}</span>
                                <span className="text-muted-foreground">{s.value} ({pct.toFixed(0)}%)</span>
                              </div>
                              <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${colors[s.name] || 'bg-primary'}`} style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Downloadable Reports */}
                <ReportsDownload />

                {/* Top customers + Fulfilment split */}
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-border/50">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Star className="w-4 h-4 text-primary" />
                        <h3 className="font-heading font-bold text-accent text-sm">Top Customers by Spend</h3>
                      </div>
                      <div className="space-y-2">
                        {topCustomers.filter(c => c.spent > 0).map((c, i) => (
                          <div key={c.id} className="flex items-center gap-3">
                            <span className="text-xs font-bold text-muted-foreground w-4">{i + 1}</span>
                            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
                              {(c.full_name || c.email || '?')[0].toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-accent truncate">{c.full_name || c.email}</p>
                              <p className="text-[10px] text-muted-foreground">{c.orderCount} orders</p>
                            </div>
                            <p className="text-xs font-bold text-accent">AED {c.spent.toFixed(0)}</p>
                          </div>
                        ))}
                        {topCustomers.every(c => c.spent === 0) && <p className="text-xs text-muted-foreground text-center py-4">No spend data yet</p>}
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border-border/50">
                    <CardContent className="p-4">
                      <h3 className="font-heading font-bold text-accent text-sm mb-3">Fulfilment Split</h3>
                      {fulfilmentSplit.length > 0 ? (
                        <ResponsiveContainer width="100%" height={160}>
                          <PieChart>
                            <Pie data={fulfilmentSplit} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} label={({ name, value }) => `${name}: ${value}`}>
                              {fulfilmentSplit.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                            </Pie>
                            <Tooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-32 text-muted-foreground/40">
                          <Package className="w-8 h-8 mb-2" />
                          <p className="text-xs">No fulfilment data</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

              </div>
            )}

            {/* ORDERS TAB */}
            {activeTab === 'orders' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="font-heading font-bold text-accent">All Orders ({orders.length})</h2>
                  <button onClick={loadData} className="text-xs text-primary font-semibold">Refresh</button>
                </div>
                {orders.slice(0, 50).map(order => (
                  <Card key={order.id} className="border-border/50">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-heading font-bold text-accent text-sm">#{order.order_number}</span>
                            <Badge className={`text-[10px] rounded-lg ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}>{order.status?.replace(/_/g, ' ')}</Badge>
                            {order.delivery_partner && <Badge variant="outline" className="text-[10px] rounded-lg">{order.delivery_partner}</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{order.items?.length || 0} items · {order.fulfilment_type}</p>
                          {order.delivery_slot && <p className="text-xs text-muted-foreground">{order.delivery_slot}</p>}
                        </div>
                        <div className="text-right flex-shrink-0 ml-3">
                          <p className="font-bold text-accent">AED {(order.total_amount || 0).toFixed(2)}</p>
                          <p className="text-[10px] text-muted-foreground">{order.created_date?.slice(0, 10)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {orders.length === 0 && <div className="text-center py-16 text-muted-foreground text-sm">No orders yet</div>}
              </div>
            )}

            {/* STORES TAB */}
            {activeTab === 'stores' && <StoresAdmin />}

            {/* PROMOTIONS TAB */}
            {activeTab === 'promotions' && <PromotionsAdmin />}

            {/* LOYALTY TAB */}
            {activeTab === 'loyalty' && <LoyaltyAdmin />}

            {/* TOP MEMBERS TAB */}
            {activeTab === 'topmembers' && <TopLoyaltyMembers />}

            {/* COMPARE TAB */}
            {activeTab === 'compare' && <StoreComparison />}

            {/* SUCCESS MATRIX TAB */}
            {activeTab === 'success' && <SuccessMatrix />}

            {/* PRICES TAB */}
            {activeTab === 'prices' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Barcode className="w-4 h-4 text-primary" />
                  <h2 className="font-heading font-bold text-accent">Barcode Price Management</h2>
                </div>
                <BarcodePriceUpload />
                <PriceHistoryReport />
              </div>
            )}

            {/* SAP INTEGRATION TAB */}
            {activeTab === 'sap' && <SapIntegration />}

            {/* CUSTOMERS TAB */}
            {activeTab === 'customers' && (
              <div className="space-y-3">
                <h2 className="font-heading font-bold text-accent mb-2">All Customers ({users.length})</h2>
                {users.map(u => {
                  const userOrders = orders.filter(o => o.created_by_id === u.id);
                  const spent = userOrders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.total_amount || 0), 0);
                  const isOverBudget = u.monthly_budget && spent > u.monthly_budget;
                  return (
                    <Card key={u.id} className={`border-border/50 ${isOverBudget ? 'border-red-200 bg-red-50/30' : ''}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-sm">
                              {(u.full_name || u.email || '?')[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="font-heading font-semibold text-accent text-sm">{u.full_name || 'No name'}</p>
                              <p className="text-xs text-muted-foreground">{u.email}</p>
                              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                <Badge variant="outline" className="text-[10px] rounded-lg">{u.role}</Badge>
                                {isOverBudget && <Badge className="text-[10px] rounded-lg bg-red-100 text-red-700">⚠️ Over budget</Badge>}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-accent text-sm">AED {spent.toFixed(0)}</p>
                            {u.monthly_budget && <p className="text-xs text-muted-foreground">of AED {u.monthly_budget} limit</p>}
                            <p className="text-xs text-muted-foreground">{userOrders.length} orders</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
                {users.length === 0 && <div className="text-center py-16 text-muted-foreground text-sm">No customers yet</div>}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}