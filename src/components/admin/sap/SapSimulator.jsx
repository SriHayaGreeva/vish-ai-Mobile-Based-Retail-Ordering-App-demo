import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tag, Boxes, FileBarChart, PlayCircle } from 'lucide-react';

export default function SapSimulator({ onDone }) {
  const [stores, setStores] = useState([]);
  const [storeCode, setStoreCode] = useState('');
  const [running, setRunning] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    base44.entities.Store.filter({ is_active: true }).then(s => {
      setStores(s);
      if (s.length > 0) setStoreCode(s[0].code);
    });
  }, []);

  const run = async (kind) => {
    setRunning(kind);
    setResult(null);
    try {
      let res;
      if (kind === 'daily_summary') {
        res = await base44.functions.invoke('sapPostDailySummary', {});
      } else {
        // Build a sample SAP payload from 3 real products of the selected store
        const store = stores.find(s => s.code === storeCode);
        const products = await base44.entities.StoreProduct.filter({ store_id: store.id }, '-updated_date', 3);
        if (products.length === 0) throw new Error('No products in this store to simulate against');
        const items = products.map(p => kind === 'price_update'
          ? { barcode: p.barcode, internal_item_id: p.internal_item_id, regular_price: Number((p.regular_price * 1.02).toFixed(2)) }
          : { barcode: p.barcode, internal_item_id: p.internal_item_id, stock_quantity: Math.floor(Math.random() * 80) + 10 });
        const fn = kind === 'price_update' ? 'sapReceivePriceUpdate' : 'sapReceiveStockUpdate';
        res = await base44.functions.invoke(fn, { store_code: storeCode, items });
      }
      setResult({ ok: true, data: res.data });
    } catch (e) {
      setResult({ ok: false, error: e.response?.data?.error || e.message });
    }
    setRunning('');
    onDone();
  };

  return (
    <Card className="border-border/50">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <PlayCircle className="w-4 h-4 text-primary" />
          <h3 className="font-heading font-bold text-accent text-sm">Test / Trigger Interfaces</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={storeCode} onChange={e => setStoreCode(e.target.value)}
            className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
            {stores.map(s => <option key={s.id} value={s.code}>{s.name} ({s.code})</option>)}
          </select>
          <Button size="sm" variant="outline" disabled={!!running || !storeCode} onClick={() => run('price_update')}>
            <Tag className="w-3.5 h-3.5" /> {running === 'price_update' ? 'Receiving…' : 'Simulate Price Update'}
          </Button>
          <Button size="sm" variant="outline" disabled={!!running || !storeCode} onClick={() => run('stock_update')}>
            <Boxes className="w-3.5 h-3.5" /> {running === 'stock_update' ? 'Receiving…' : 'Simulate Stock Feed'}
          </Button>
          <Button size="sm" disabled={!!running} onClick={() => run('daily_summary')}>
            <FileBarChart className="w-3.5 h-3.5" /> {running === 'daily_summary' ? 'Posting…' : "Post Today's Summary"}
          </Button>
        </div>
        {result && (
          <pre className={`mt-3 text-[11px] rounded-lg p-3 overflow-auto max-h-48 selectable ${result.ok ? 'bg-secondary/60 text-accent' : 'bg-red-50 text-red-700'}`}>
            {JSON.stringify(result.ok ? result.data : result.error, null, 2)}
          </pre>
        )}
        <p className="text-[10px] text-muted-foreground mt-2">
          SAP can push data directly to the receiver functions (secured with a shared secret header once SAP credentials are configured). Until then, use these buttons to test the interfaces.
        </p>
      </CardContent>
    </Card>
  );
}