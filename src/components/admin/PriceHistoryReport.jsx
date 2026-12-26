import React, { useState, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, History, Filter, Download, Loader2, TrendingUp, TrendingDown, Minus, Store, Package, Users, DollarSign } from 'lucide-react';
import * as XLSX from 'xlsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';

const TYPE_META = {
  regular_price:  { label: 'Regular Price', bg: 'bg-primary/10',       text: 'text-primary',       pie: 'hsl(30,100%,50%)' },
  promo_price:   { label: 'Promo Price',   bg: 'bg-orange-100',        text: 'text-orange-600',     pie: '#fb923c' },
  stock:         { label: 'Stock',          bg: 'bg-emerald-100',       text: 'text-emerald-700',    pie: '#10b981' },
  bulk_import:   { label: 'Bulk Import',    bg: 'bg-blue-100',          text: 'text-blue-700',       pie: '#3b82f6' },
};
const PALETTE = ['hsl(30,100%,50%)', '#3b82f6', '#10b981', '#a855f7', '#fb923c'];

function escapeCSV(val) {
  if (val === null || val === undefined) return '';
  const s = String(val);
  return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
}

function PriceDelta({ log }) {
  // Prefer price deltas; fall back to stock delta
  const oldP = log.old_regular_price;
  const newP = log.new_regular_price;
  const isStock = log.change_type === 'stock';
  const oldV = isStock ? log.old_stock : oldP;
  const newV = isStock ? log.new_stock : newP;

  if (oldV === null || oldV === undefined || newV === null || newV === undefined) {
    return <span className="text-muted-foreground">AED {newV ?? '—'}</span>;
  }
  const delta = Number(newV) - Number(oldV);
  if (delta > 0) {
    return (
      <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
        <TrendingUp className="w-3 h-3" />
        {isStock ? `+${delta}` : `+AED ${delta.toFixed(2)}`}
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span className="inline-flex items-center gap-1 text-red-500 font-semibold">
        <TrendingDown className="w-3 h-3" />
        {isStock ? `${delta}` : `-AED ${Math.abs(delta).toFixed(2)}`}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-muted-foreground">
      <Minus className="w-3 h-3" /> no change
    </span>
  );
}

export default function PriceHistoryReport() {
  const [logs, setLogs] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    Promise.all([
      base44.entities.PriceChangeLog.list('-created_date', 1000),
      base44.entities.Store.list(),
    ]).then(([l, s]) => {
      setLogs(l);
      setStores(s);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return logs.filter(l => {
      if (storeFilter !== 'all') {
        const matchName  = l.store_name === storeFilter;
        const matchCode  = l.store_code === storeFilter;
        if (!matchName && !matchCode) return false;
      }
      if (typeFilter !== 'all' && l.change_type !== typeFilter) return false;
      const d = l.created_date?.slice(0, 10) || '';
      if (dateFrom && d < dateFrom) return false;
      if (dateTo   && d > dateTo)   return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = [l.product_name, l.brand, l.barcode, l.internal_item_id, l.changed_by_name].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [logs, storeFilter, typeFilter, dateFrom, dateTo, search]);

  // KPIs
  const totalChanges  = filtered.length;
  const uniqueProducts = new Set(filtered.map(l => l.store_product_id)).size;
  const storesAffected = new Set(filtered.map(l => l.store_id).filter(Boolean)).size;
  const uniqueChangers = new Set(filtered.map(l => l.changed_by_id).filter(Boolean)).size;

  const priceDeltas = filtered.filter(l => l.change_type !== 'stock' && l.old_regular_price != null && l.new_regular_price != null);
  const avgDelta = priceDeltas.length
    ? priceDeltas.reduce((s, l) => s + (Number(l.new_regular_price) - Number(l.old_regular_price)), 0) / priceDeltas.length
    : 0;

  // Change-type breakdown (pie)
  const typeBreakdown = useMemo(() => {
    const map = {};
    filtered.forEach(l => { map[l.change_type] = (map[l.change_type] || 0) + 1; });
    return Object.entries(map).map(([k, v]) => ({ name: TYPE_META[k]?.label || k, value: v }));
  }, [filtered]);

  // Changes per day (last 14 days) — line chart
  const dailyTrend = useMemo(() => {
    const days = {};
    filtered.forEach(l => {
      const d = l.created_date?.slice(0, 10);
      if (!d) return;
      days[d] = (days[d] || 0) + 1;
    });
    return Array.from({ length: 14 }, (_, i) => {
      const dt = new Date();
      dt.setDate(dt.getDate() - (13 - i));
      const ds = dt.toISOString().slice(0, 10);
      return { date: ds.slice(5), count: days[ds] || 0 };
    });
  }, [filtered]);

  // Top changed products (bar)
  const topProducts = useMemo(() => {
    const map = {};
    filtered.forEach(l => {
      const key = l.product_name || l.barcode || l.store_product_id;
      if (!key) return;
      if (!map[key]) map[key] = { name: key, count: 0, sortIndex: Object.keys(map).length };
      map[key].count++;
    });
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 6);
  }, [filtered]);

  // Changes by user — small table-ish breakdown for audit
  const byUser = useMemo(() => {
    const map = {};
    filtered.forEach(l => {
      const key = l.changed_by_name || l.changed_by_email || 'System';
      if (!map[key]) map[key] = { name: key, role: l.changed_by_role || '', count: 0 };
      map[key].count++;
    });
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [filtered]);

  const storeOptions = stores.map(s => ({ id: s.name, code: s.code, label: `${s.name}${s.area ? ' — ' + s.area : ''}` }));

  const exportXLSX = () => {
    const rows = filtered.map(l => ({
      'Date':           l.created_date?.slice(0, 10),
      'Time':           l.created_date?.slice(11, 16),
      'Store':          l.store_name || l.store_id,
      'Store Code':     l.store_code || '',
      'Product':        l.product_name || '',
      'Brand':          l.brand || '',
      'Barcode':        l.barcode || '',
      'Internal ID':    l.internal_item_id || '',
      'Change Type':    TYPE_META[l.change_type]?.label || l.change_type,
      'Old Regular':    l.old_regular_price ?? '',
      'New Regular':    l.new_regular_price ?? '',
      'Old Promo':      l.old_promo_price ?? '',
      'New Promo':      l.new_promo_price ?? '',
      'Old Stock':      l.old_stock ?? '',
      'New Stock':      l.new_stock ?? '',
      'Changed By':     l.changed_by_name || '',
      'Email':          l.changed_by_email || '',
      'Role':           l.changed_by_role || '',
      'Notes':          l.notes || '',
    }));
    const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ 'No data': '' }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Price History');
    XLSX.writeFile(wb, `price_history_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  const hasFilters = search || storeFilter !== 'all' || typeFilter !== 'all' || dateFrom || dateTo;

  return (
    <Card className="border-border/50">
      <CardContent className="p-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-primary" />
            <h3 className="font-heading font-bold text-accent text-sm">Article Price Update History</h3>
            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
              {totalChanges.toLocaleString()} entries
            </span>
          </div>
          <button
            onClick={exportXLSX}
            disabled={loading || !filtered.length}
            className="flex items-center gap-1.5 bg-accent text-white text-xs font-semibold px-3 py-1.5 rounded-xl hover:bg-accent/90 transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> Export Excel
          </button>
        </div>

        {/* Filters */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2 mb-4">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Product, brand, barcode, user…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 rounded-xl h-9 text-xs"
            />
          </div>
          <select
            value={storeFilter}
            onChange={e => setStoreFilter(e.target.value)}
            className="h-9 border border-input rounded-xl px-2 text-xs bg-transparent"
          >
            <option value="all">All Stores</option>
            {storeOptions.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="h-9 border border-input rounded-xl px-2 text-xs bg-transparent"
          >
            <option value="all">All Change Types</option>
            {Object.entries(TYPE_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <div className="flex gap-1">
            <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="h-9 rounded-xl text-xs" />
            <Input type="date" value={dateTo}   onChange={e => setDateTo(e.target.value)}   className="h-9 rounded-xl text-xs" />
          </div>
        </div>

        {hasFilters && (
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <Filter className="w-3 h-3 text-muted-foreground" />
            {storeFilter !== 'all' && <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">🏪 {storeFilter}</span>}
            {typeFilter !== 'all'  && <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">{TYPE_META[typeFilter]?.label}</span>}
            {(dateFrom || dateTo)  && <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">📅 {dateFrom || '…'} → {dateTo || '…'}</span>}
            {search && <span className="text-[10px] bg-violet-50 text-violet-700 px-2 py-0.5 rounded-full">🔎 "{search}"</span>}
            <button onClick={() => { setSearch(''); setStoreFilter('all'); setTypeFilter('all'); setDateFrom(''); setDateTo(''); }} className="text-[10px] text-red-500 hover:underline font-medium ml-1">Clear</button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
            <History className="w-8 h-8 mb-2 opacity-40" />
            <p className="text-sm">No price changes recorded for these filters.</p>
          </div>
        ) : (
          <>
            {/* KPI row */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-4">
              {[
                { label: 'Total Changes', value: totalChanges.toLocaleString(), icon: History,   color: 'text-primary',     bg: 'bg-primary/10' },
                { label: 'Products Touched', value: uniqueProducts.toLocaleString(), icon: Package, color: 'text-blue-600',   bg: 'bg-blue-50' },
                { label: 'Stores Affected',  value: storesAffected.toLocaleString(), icon: Store,   color: 'text-emerald-600', bg: 'bg-emerald-50' },
                { label: 'Users Who Changed',value: uniqueChangers.toLocaleString(), icon: Users,    color: 'text-violet-600', bbg: 'bg-violet-50', bg: 'bg-violet-50' },
                { label: 'Avg Price Δ',      value: `AED ${avgDelta.toFixed(2)}`,    icon: DollarSign, color: avgDelta >= 0 ? 'text-emerald-600' : 'text-red-500', bg: 'bg-amber-50' },
              ].map((kpi, i) => (
                <div key={i} className="bg-secondary/40 rounded-xl p-3">
                  <div className={`w-7 h-7 rounded-lg ${kpi.bg} flex items-center justify-center mb-1.5`}>
                    <kpi.icon className={`w-3.5 h-3.5 ${kpi.color}`} />
                  </div>
                  <p className="text-lg font-display font-bold text-accent leading-tight">{kpi.value}</p>
                  <p className="text-[10px] text-muted-foreground">{kpi.label}</p>
                </div>
              ))}
            </div>

            {/* Charts: daily trend + type breakdown */}
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div className="border border-border/50 rounded-xl p-3">
                <h4 className="text-xs font-semibold text-accent mb-2">Changes — Last 14 Days</h4>
                <ResponsiveContainer width="100%" height={160}>
                  <LineChart data={dailyTrend}>
                    <XAxis dataKey="date" tick={{ fontSize: 9 }} interval={1} />
                    <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                    <Tooltip />
                    <Line type="monotone" dataKey="count" name="Changes" stroke="hsl(30,100%,50%)" strokeWidth={2} dot={{ r: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="border border-border/50 rounded-xl p-3">
                <h4 className="text-xs font-semibold text-accent mb-2">Breakdown by Change Type</h4>
                {typeBreakdown.length > 0 ? (
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie data={typeBreakdown} dataKey="value" nameKey="name" cx="40%" cy="50%" outerRadius={55} label={({ name, value }) => `${name}: ${value}`}>
                        {typeBreakdown.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                      </Pie>
                      <Legend layout="vertical" align="right" verticalAlign="middle" wrapperStyle={{ fontSize: 10 }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <p className="text-xs text-muted-foreground text-center py-12">No data</p>}
              </div>
            </div>

            {/* Top changed products bar */}
            {topProducts.length > 0 && (
              <div className="border border-border/50 rounded-xl p-3 mb-4">
                <h4 className="text-xs font-semibold text-accent mb-2">Top Changed Articles</h4>
                <ResponsiveContainer width="100%" height={140}>
                  <BarChart data={topProducts} layout="vertical" margin={{ left: 20 }}>
                    <XAxis type="number" tick={{ fontSize: 10 }} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={120} />
                    <Tooltip />
                    <Bar dataKey="count" name="Changes" fill="hsl(26,60%,22%)" radius={[0,4,4,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Audit table */}
            <div className="overflow-x-auto border border-border/50 rounded-xl">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-secondary text-accent">
                    {['Date', 'Store', 'Product', 'Type', 'Old → New', 'Delta', 'Changed By', 'Notes'].map(h => (
                      <th key={h} className="text-left px-3 py-2 font-semibold whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, 50).map((l, i) => {
                    const meta = TYPE_META[l.change_type] || {};
                    return (
                      <tr key={l.id || i} className={`border-t border-border/50 ${i % 2 === 0 ? 'bg-white' : 'bg-secondary/20'}`}>
                        <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                          {l.created_date?.slice(0, 10)}<br />
                          <span className="text-[10px]">{l.created_date?.slice(11, 16)}</span>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          {l.store_name || '—'}{l.store_code && <span className="block text-[10px] text-muted-foreground">{l.store_code}</span>}
                        </td>
                        <td className="px-3 py-2 min-w-[140px]">
                          <p className="font-medium text-accent truncate max-w-[160px]">{l.product_name || '—'}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {l.brand && `${l.brand} · `}{l.barcode || l.internal_item_id || ''}
                          </p>
                        </td>
                        <td className="px-3 py-2">
                          <Badge className={`text-[10px] rounded-lg ${meta.bg} ${meta.text} border-0`}>{meta.label || l.change_type}</Badge>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          {l.change_type === 'stock' ? (
                            <span>{l.old_stock ?? '—'} → {l.new_stock ?? '—'}</span>
                          ) : (
                            <span>
                              {l.old_regular_price != null ? `AED ${Number(l.old_regular_price).toFixed(2)}` : '—'}
                              {' → '}
                              {l.new_regular_price != null ? <span className="font-bold text-accent">AED {Number(l.new_regular_price).toFixed(2)}</span> : '—'}
                              {l.new_promo_price != null && <span className="block text-[10px] text-orange-600">promo: AED {Number(l.new_promo_price).toFixed(2)}</span>}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap"><PriceDelta log={l} /></td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <span className="font-medium">{l.changed_by_name || '—'}</span>
                          {l.changed_by_role && <span className="block text-[10px] text-muted-foreground">{l.changed_by_role}</span>}
                        </td>
                        <td className="px-3 py-2 max-w-[140px] text-muted-foreground truncate">{l.notes || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filtered.length > 50 && (
                <p className="text-[10px] text-muted-foreground text-center py-2 border-t border-border/50">
                  Showing 50 of {filtered.length.toLocaleString()} entries — export for full data.
                </p>
              )}
            </div>

            {/* By-user mini summary */}
            {byUser.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[10px] text-muted-foreground font-semibold">Top contributors:</span>
                {byUser.map((u, i) => (
                  <div key={i} className="flex items-center gap-1.5 bg-secondary/60 rounded-full px-2.5 py-1 text-[10px]">
                    <div className="w-4 h-4 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold">
                      {(u.name || '?')[0].toUpperCase()}
                    </div>
                    <span className="font-medium text-accent">{u.name}</span>
                    {u.role && <span className="text-muted-foreground">· {u.role}</span>}
                    <span className="bg-primary/10 text-primary px-1.5 rounded-full font-semibold">{u.count}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}