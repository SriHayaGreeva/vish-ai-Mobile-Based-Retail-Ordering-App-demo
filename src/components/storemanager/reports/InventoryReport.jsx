import React, { useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Package, AlertTriangle, XCircle, DollarSign } from 'lucide-react';

export default function InventoryReport({ storeProducts }) {
  const stats = useMemo(() => {
    const active = storeProducts.filter(p => p.is_active !== false);
    return {
      total: active.length,
      outOfStock: active.filter(p => !p.in_stock),
      lowStock: active.filter(p => p.in_stock && (p.stock_quantity || 0) <= 5),
      stockValue: active.reduce((s, p) => s + (p.stock_quantity || 0) * (p.regular_price || 0), 0),
    };
  }, [storeProducts]);

  const byCategory = useMemo(() => {
    const map = {};
    storeProducts.forEach(p => {
      const c = p.product_category || 'other';
      map[c] = map[c] || { count: 0, units: 0, value: 0 };
      map[c].count += 1;
      map[c].units += p.stock_quantity || 0;
      map[c].value += (p.stock_quantity || 0) * (p.regular_price || 0);
    });
    return Object.entries(map).sort((a, b) => b[1].value - a[1].value);
  }, [storeProducts]);

  const kpis = [
    { label: 'Total SKUs', value: stats.total, icon: Package, color: 'text-primary bg-primary/10' },
    { label: 'Stock Value', value: `AED ${stats.stockValue.toFixed(0)}`, icon: DollarSign, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Low Stock (≤5)', value: stats.lowStock.length, icon: AlertTriangle, color: 'text-amber-600 bg-amber-50' },
    { label: 'Out of Stock', value: stats.outOfStock.length, icon: XCircle, color: 'text-red-500 bg-red-50' },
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
          <h3 className="font-heading font-bold text-accent text-sm mb-3">Stock by Category</h3>
          <div className="space-y-1.5">
            {byCategory.map(([cat, v]) => (
              <div key={cat} className="flex items-center justify-between text-xs bg-secondary/50 rounded-lg px-3 py-2">
                <span className="font-medium text-accent capitalize">{cat.replace(/_/g, ' ')}</span>
                <div className="flex gap-3 text-muted-foreground">
                  <span>{v.count} SKUs</span>
                  <span>{v.units} units</span>
                  <span className="font-bold text-accent">AED {v.value.toFixed(0)}</span>
                </div>
              </div>
            ))}
            {byCategory.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">No products in this store.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}