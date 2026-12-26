import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Download, FileText, Loader2, Archive } from 'lucide-react';
import * as XLSX from 'xlsx';

// ─── Export helpers ──────────────────────────────────────────────────────────
function downloadBlob(content, filename, mime = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function exportXLSX(rows, sheetName, filename) {
  const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ 'No data': '' }]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  XLSX.writeFile(wb, filename);
}

function escapeCSV(val) {
  if (val === null || val === undefined) return '';
  const str = String(val);
  return str.includes(',') || str.includes('"') || str.includes('\n')
    ? `"${str.replace(/"/g, '""')}"` : str;
}
function toCSV(rows) {
  if (!rows.length) return 'No data';
  const headers = Object.keys(rows[0]);
  return [headers.join(','), ...rows.map(r => headers.map(h => escapeCSV(r[h])).join(','))].join('\n');
}

const REPORT_DEFS = [
  { id: 'orders_by_store',    label: 'Orders by Store',     icon: '🏪', description: 'All orders per store, sortable by store name' },
  { id: 'orders_by_customer', label: 'Orders by Customer',  icon: '👤', description: 'Full order history grouped by customer' },
  { id: 'orders_by_date',     label: 'Orders by Date',      icon: '📅', description: 'Daily summary — orders, revenue, cancellations' },
  { id: 'promotions',         label: 'Promotions',          icon: '🏷️', description: 'All promos with usage & performance stats' },
  { id: 'loyalty',            label: 'Loyalty / VISH Coins',icon: '⭐', description: 'Earn / redeem transaction audit trail' },
  { id: 'price_history',      label: 'Price Change Log',    icon: '💰', description: 'Full audit trail of price & stock changes by user' },
];

export default function ReportsDownload() {
  const [loading, setLoading]       = useState(null);
  const [zipping, setZipping]       = useState(false);
  const [dateFrom, setDateFrom]     = useState('');
  const [dateTo, setDateTo]         = useState('');
  const [storeFilter, setStoreFilter] = useState('all');
  const [customerFilter, setCustomerFilter] = useState('');
  const [stores, setStores]         = useState([]);
  const [users, setUsers]           = useState([]);
  const [userRole, setUserRole]     = useState(null);
  const [format, setFormat]         = useState('xlsx'); // 'xlsx' | 'csv'

  useEffect(() => {
    Promise.all([
      base44.entities.Store.list(),
      base44.entities.User.list(),
      base44.auth.me(),
    ]).then(([s, u, me]) => {
      setStores(s);
      setUsers(u);
      setUserRole(me?.role || 'user');
    }).catch(() => {});
  }, []);

  // Only admin / super-user can use this
  if (userRole && userRole !== 'admin' && userRole !== 'super_admin') {
    return null;
  }

  // ─── Build all report rows ────────────────────────────────────────────────
  const buildRows = async (type, orders, userMap, promos, loyaltyTx) => {
    const now = new Date().toISOString().slice(0, 10);

    const ext = format === 'xlsx' ? 'xlsx' : 'csv';

    if (type === 'orders_by_store') {
      const rows = orders.map(o => ({
        'Order #':        o.order_number,
        'Date':           o.created_date?.slice(0, 10),
        'Store':          o.store_location || '—',
        'Customer Name':  userMap[o.created_by_id]?.full_name || '—',
        'Customer Email': userMap[o.created_by_id]?.email || '—',
        'Status':         o.status,
        'Fulfilment':     o.fulfilment_type || '—',
        'Items':          o.items?.length || 0,
        'Amount (AED)':   (o.total_amount || 0).toFixed(2),
        'Delivery Slot':  o.delivery_slot || '',
        'Promo Code':     o.promo_code || '',
      }));
      rows.sort((a, b) => (a['Store'] || '').localeCompare(b['Store'] || ''));
      return { rows, sheetName: 'Orders by Store', filename: `orders_by_store_${now}.${ext}` };
    }

    if (type === 'orders_by_customer') {
      const rows = orders.map(o => ({
        'Customer Name':  userMap[o.created_by_id]?.full_name || '—',
        'Customer Email': userMap[o.created_by_id]?.email || '—',
        'Order #':        o.order_number,
        'Date':           o.created_date?.slice(0, 10),
        'Store':          o.store_location || '—',
        'Status':         o.status,
        'Fulfilment':     o.fulfilment_type || '—',
        'Items':          o.items?.length || 0,
        'Amount (AED)':   (o.total_amount || 0).toFixed(2),
        'Cancel Reason':  o.cancel_reason || '',
      }));
      rows.sort((a, b) => (a['Customer Name'] || '').localeCompare(b['Customer Name'] || ''));
      return { rows, sheetName: 'Orders by Customer', filename: `orders_by_customer_${now}.${ext}` };
    }

    if (type === 'orders_by_date') {
      const dayMap = {};
      orders.forEach(o => {
        const d = o.created_date?.slice(0, 10) || 'unknown';
        if (!dayMap[d]) dayMap[d] = { orders: 0, revenue: 0, cancelled: 0 };
        dayMap[d].orders++;
        if (o.status !== 'cancelled') dayMap[d].revenue += o.total_amount || 0;
        if (o.status === 'cancelled') dayMap[d].cancelled++;
      });
      const rows = Object.entries(dayMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, v]) => ({
          'Date':           date,
          'Total Orders':   v.orders,
          'Completed':      v.orders - v.cancelled,
          'Cancelled':      v.cancelled,
          'Revenue (AED)':  v.revenue.toFixed(2),
        }));
      return { rows, sheetName: 'Orders by Date', filename: `orders_by_date_${now}.${ext}` };
    }

    if (type === 'promotions') {
      const rows = promos.map(p => ({
        'Title':           p.title,
        'Type':            p.promo_type,
        'Code':            p.promo_code || '',
        'Discount Value':  p.discount_value || '',
        'Min Order (AED)': p.min_order_value || 0,
        'Target':          p.target,
        'Start Date':      p.start_date,
        'End Date':        p.end_date,
        'Active':          p.is_active ? 'Yes' : 'No',
        'Expired':         p.end_date < now ? 'Yes' : 'No',
        'Usage Count':     p.usage_count || 0,
        'Usage Limit':     p.usage_limit || 'Unlimited',
      }));
      return { rows, sheetName: 'Promotions', filename: `promotions_${now}.${ext}` };
    }

    if (type === 'loyalty') {
      const rows = loyaltyTx.map(t => ({
        'Customer':      t.customer_name || t.customer_id,
        'Email':         userMap[t.customer_id]?.email || '',
        'Date':          t.created_date?.slice(0, 10),
        'Type':          t.type,
        'Points':        t.points,
        'Balance After': t.balance_after,
        'Order ID':      t.order_id || '',
        'Store ID':      t.store_id || '',
        'Description':   t.description || '',
      }));
      return { rows, sheetName: 'Loyalty Coins', filename: `loyalty_coins_${now}.${ext}` };
    }

    if (type === 'price_history') {
      const rows = loyaltyTx.__priceChangeLogs?.map(l => ({
        'Date':             l.created_date?.slice(0, 10),
        'Time':             l.created_date?.slice(11, 16),
        'Store':            l.store_name || l.store_id,
        'Store Code':       l.store_code || '',
        'Product':          l.product_name,
        'Brand':            l.brand || '',
        'Barcode':          l.barcode || '',
        'Item ID':          l.internal_item_id || '',
        'Change Type':      l.change_type,
        'Old Regular (AED)':l.old_regular_price ?? '',
        'New Regular (AED)':l.new_regular_price ?? '',
        'Old Promo (AED)':  l.old_promo_price ?? '',
        'New Promo (AED)':  l.new_promo_price ?? '',
        'Old Stock':        l.old_stock ?? '',
        'New Stock':        l.new_stock ?? '',
        'Changed By':       l.changed_by_name || l.changed_by_id,
        'Email':            l.changed_by_email || '',
        'Role':             l.changed_by_role || '',
        'Notes':            l.notes || '',
      })) || [];
      return { rows, sheetName: 'Price Change Log', filename: `price_change_log_${now}.${ext}` };
    }

    return { rows: [], sheetName: 'Report', filename: `report_${now}.${ext}` };
  };

  // ─── Fetch + filter data ─────────────────────────────────────────────────
  const fetchData = async () => {
    const [orders, userList, promos, loyaltyTx, priceLogs] = await Promise.all([
      base44.entities.Order.list('-created_date', 1000),
      base44.entities.User.list(),
      base44.entities.CustomerPromotion.list('-created_date'),
      base44.entities.LoyaltyTransaction.list('-created_date', 1000),
      base44.entities.PriceChangeLog.list('-created_date', 2000),
    ]);

    const userMap = Object.fromEntries(userList.map(u => [u.id, u]));

    const filteredOrders = orders.filter(o => {
      const d = o.created_date?.slice(0, 10) || '';
      if (dateFrom && d < dateFrom) return false;
      if (dateTo   && d > dateTo)   return false;
      if (storeFilter !== 'all' && o.store_location !== storeFilter) return false;
      if (customerFilter) {
        const u = userMap[o.created_by_id];
        const search = customerFilter.toLowerCase();
        if (!u?.full_name?.toLowerCase().includes(search) && !u?.email?.toLowerCase().includes(search)) return false;
      }
      return true;
    });

    const filteredLoyalty = loyaltyTx.filter(t => {
      const d = t.created_date?.slice(0, 10) || '';
      if (dateFrom && d < dateFrom) return false;
      if (dateTo   && d > dateTo)   return false;
      return true;
    });

    const filteredPriceLogs = priceLogs.filter(l => {
      const d = l.created_date?.slice(0, 10) || '';
      if (dateFrom && d < dateFrom) return false;
      if (dateTo   && d > dateTo)   return false;
      if (storeFilter !== 'all' && l.store_name !== storeFilter) return false;
      return true;
    });

    // Attach price logs on the loyaltyTx object as a sidecar (avoids changing function signature)
    filteredLoyalty.__priceChangeLogs = filteredPriceLogs;

    return { filteredOrders, userMap, promos, filteredLoyalty };
  };

  // ─── Single report download ───────────────────────────────────────────────
  const generate = async (type) => {
    setLoading(type);
    try {
      const { filteredOrders, userMap, promos, filteredLoyalty } = await fetchData();
      const { rows, sheetName, filename } = await buildRows(type, filteredOrders, userMap, promos, filteredLoyalty);
      if (format === 'xlsx') {
        exportXLSX(rows, sheetName, filename);
      } else {
        downloadBlob(toCSV(rows), filename);
      }
    } catch (e) {
      alert('Error generating report: ' + e.message);
    }
    setLoading(null);
  };

  // ─── Download ALL — single Excel workbook with all sheets ─────────────────
  const downloadAll = async () => {
    setZipping(true);
    try {
      const { filteredOrders, userMap, promos, filteredLoyalty } = await fetchData();
      const now = new Date().toISOString().slice(0, 10);

      if (format === 'xlsx') {
        const wb = XLSX.utils.book_new();
        for (const r of REPORT_DEFS) {
          const { rows, sheetName } = await buildRows(r.id, filteredOrders, userMap, promos, filteredLoyalty);
          const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ 'No data': '' }]);
          XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
        }
        XLSX.writeFile(wb, `VISH_Reports_${now}.xlsx`);
      } else {
        for (const r of REPORT_DEFS) {
          const { rows, filename } = await buildRows(r.id, filteredOrders, userMap, promos, filteredLoyalty);
          downloadBlob(toCSV(rows), filename);
          await new Promise(res => setTimeout(res, 300));
        }
      }
    } catch (e) {
      alert('Error generating reports: ' + e.message);
    }
    setZipping(false);
  };

  // ─── Unique store locations from store list ───────────────────────────────
  const storeOptions = stores.map(s => ({ id: s.name, label: `${s.name}${s.area ? ' — ' + s.area : ''}` }));

  return (
    <Card className="border-border/50">
      <CardContent className="p-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            <h3 className="font-heading font-bold text-accent text-sm">Bulk Data Export</h3>
            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">Admin Only</span>
          </div>
          <div className="flex items-center gap-2">
            {/* Format toggle */}
            <div className="flex items-center bg-secondary rounded-xl p-0.5 text-xs font-semibold">
              <button onClick={() => setFormat('xlsx')} className={`px-2.5 py-1 rounded-lg transition-colors ${format === 'xlsx' ? 'bg-white text-accent shadow-sm' : 'text-muted-foreground hover:text-accent'}`}>Excel</button>
              <button onClick={() => setFormat('csv')}  className={`px-2.5 py-1 rounded-lg transition-colors ${format === 'csv'  ? 'bg-white text-accent shadow-sm' : 'text-muted-foreground hover:text-accent'}`}>CSV</button>
            </div>
            <button
              onClick={downloadAll}
              disabled={zipping}
              className="flex items-center gap-1.5 bg-accent text-white text-xs font-semibold px-3 py-1.5 rounded-xl hover:bg-accent/90 transition-colors disabled:opacity-50"
            >
              {zipping ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Archive className="w-3.5 h-3.5" />}
              {zipping ? 'Generating…' : format === 'xlsx' ? 'Download All (1 Excel)' : 'Download All (6 CSVs)'}
            </button>
          </div>
        </div>

        {/* Filters row */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-4">
          <div>
            <p className="text-[10px] text-muted-foreground font-medium mb-1">From Date</p>
            <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="h-8 rounded-xl text-xs" />
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground font-medium mb-1">To Date</p>
            <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="h-8 rounded-xl text-xs" />
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground font-medium mb-1">Store</p>
            <select
              value={storeFilter}
              onChange={e => setStoreFilter(e.target.value)}
              className="w-full h-8 border border-input rounded-xl px-2 text-xs bg-transparent"
            >
              <option value="all">All Stores</option>
              {storeOptions.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground font-medium mb-1">Customer (name / email)</p>
            <Input
              placeholder="Search customer…"
              value={customerFilter}
              onChange={e => setCustomerFilter(e.target.value)}
              className="h-8 rounded-xl text-xs"
            />
          </div>
        </div>

        {(dateFrom || dateTo || storeFilter !== 'all' || customerFilter) && (
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[10px] text-muted-foreground">Active filters:</span>
            {storeFilter !== 'all' && <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">🏪 {storeFilter}</span>}
            {(dateFrom || dateTo) && <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">📅 {dateFrom || '…'} → {dateTo || '…'}</span>}
            {customerFilter && <span className="text-[10px] bg-violet-50 text-violet-700 px-2 py-0.5 rounded-full">👤 "{customerFilter}"</span>}
            <button onClick={() => { setDateFrom(''); setDateTo(''); setStoreFilter('all'); setCustomerFilter(''); }} className="text-[10px] text-red-500 hover:underline font-medium ml-1">Clear all</button>
          </div>
        )}

        {/* Report tiles */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {REPORT_DEFS.map(r => (
            <button
              key={r.id}
              onClick={() => generate(r.id)}
              disabled={!!loading}
              className="flex items-start gap-3 p-3 rounded-xl border border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-left disabled:opacity-60 disabled:cursor-not-allowed group"
            >
              <span className="text-xl mt-0.5 flex-shrink-0">{r.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-semibold text-accent">{r.label}</p>
                  {loading === r.id
                    ? <Loader2 className="w-3 h-3 text-primary animate-spin" />
                    : <Download className="w-3 h-3 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                  }
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">{r.description}</p>
              </div>
            </button>
          ))}
        </div>

        <p className="text-[10px] text-muted-foreground mt-3 border-t border-border pt-2">
          Excel mode: each report is a separate sheet in one .xlsx workbook. CSV mode: individual files. Filters apply to date range, store, and customer.
        </p>
      </CardContent>
    </Card>
  );
}