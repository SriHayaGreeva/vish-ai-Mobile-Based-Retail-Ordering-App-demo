import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { History } from 'lucide-react';

const TYPE_STYLES = {
  regular_price: 'bg-blue-100 text-blue-800',
  promo_price: 'bg-emerald-100 text-emerald-800',
  stock: 'bg-amber-100 text-amber-800',
  bulk_import: 'bg-violet-100 text-violet-800',
};

export default function PriceHistory({ logs }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <History className="w-4 h-4 text-primary" />
        <p className="text-sm font-semibold text-accent">{logs.length} recent changes</p>
      </div>
      {logs.map(l => (
        <Card key={l.id} className="border-border/50">
          <CardContent className="p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <p className="font-semibold text-accent text-sm truncate">{l.product_name}</p>
                <Badge className={`text-[10px] rounded-lg shrink-0 ${TYPE_STYLES[l.change_type] || 'bg-gray-100 text-gray-700'}`}>{l.change_type?.replace(/_/g, ' ')}</Badge>
              </div>
              <p className="text-[10px] text-muted-foreground shrink-0">{(l.created_date || '').slice(0, 10)}</p>
            </div>
            <div className="flex items-center gap-3 text-xs mt-1 flex-wrap">
              {l.old_regular_price !== l.new_regular_price && l.new_regular_price != null && (
                <span className="text-muted-foreground">Price: <span className="line-through">AED {l.old_regular_price?.toFixed(2) ?? '—'}</span> → <span className="font-bold text-primary">AED {l.new_regular_price?.toFixed(2)}</span></span>
              )}
              {l.new_promo_price != null && l.old_promo_price !== l.new_promo_price && (
                <span className="text-muted-foreground">Promo: <span className="font-bold text-emerald-600">AED {l.new_promo_price?.toFixed(2)}</span></span>
              )}
              {l.old_stock !== l.new_stock && l.new_stock != null && (
                <span className="text-muted-foreground">Stock: {l.old_stock ?? '—'} → <span className="font-bold text-accent">{l.new_stock}</span></span>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground mt-1">by {l.changed_by_name || 'Unknown'}{l.barcode ? ` · 🔲 ${l.barcode}` : ''}</p>
          </CardContent>
        </Card>
      ))}
      {logs.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No price changes recorded for this store yet.</p>}
    </div>
  );
}