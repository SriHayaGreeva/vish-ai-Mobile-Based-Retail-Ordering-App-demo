import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Layers, Store, CheckCircle2, AlertCircle, Loader2, ChevronDown, ChevronUp, X } from 'lucide-react';

const BATCH = 200;

export default function BulkCatalogCopy({ user }) {
  const [stores, setStores] = useState([]);
  const [sourceStoreId, setSourceStoreId] = useState('');
  const [sourceProducts, setSourceProducts] = useState([]);
  const [loadingSource, setLoadingSource] = useState(false);
  const [targetStoreIds, setTargetStoreIds] = useState([]);
  const [priceValidFrom, setPriceValidFrom] = useState('');
  const [priceValidTo, setPriceValidTo] = useState('');
  const [overwriteExisting, setOverwriteExisting] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [copying, setCopying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    base44.entities.Store.filter({ is_active: true }).then(setStores).catch(() => {});
  }, []);

  useEffect(() => {
    if (!sourceStoreId) { setSourceProducts([]); return; }
    setLoadingSource(true);
    setSourceProducts([]);
    setResult(null);
    base44.entities.StoreProduct.filter({ store_id: sourceStoreId })
      .then(setSourceProducts)
      .catch(() => {})
      .finally(() => setLoadingSource(false));
  }, [sourceStoreId]);

  const toggleTarget = (id) =>
    setTargetStoreIds(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);

  const selectAllTargets = () =>
    setTargetStoreIds(stores.filter(s => s.id !== sourceStoreId).map(s => s.id));

  const clearTargets = () => setTargetStoreIds([]);

  // Summary stats
  const categories = [...new Set(sourceProducts.map(p => p.product_category).filter(Boolean))].sort();
  const totalRecords = sourceProducts.length * targetStoreIds.length;

  const handleCopy = async () => {
    if (!sourceProducts.length || !targetStoreIds.length) return;
    setCopying(true); setProgress(0); setResult(null); setError('');

    let inserted = 0, skipped = 0, errors = 0;

    for (let si = 0; si < targetStoreIds.length; si++) {
      const storeId = targetStoreIds[si];
      const targetStore = stores.find(s => s.id === storeId);
      setProgressLabel(`Processing ${targetStore?.name || storeId}…`);

      // Optionally check existing records to skip/overwrite
      let existingBarcodes = new Set();
      if (!overwriteExisting) {
        try {
          const existing = await base44.entities.StoreProduct.filter({ store_id: storeId });
          existingBarcodes = new Set(existing.map(p => p.barcode || p.internal_item_id).filter(Boolean));
        } catch {}
      }

      const records = sourceProducts
        .filter(p => overwriteExisting || !existingBarcodes.has(p.barcode || p.internal_item_id))
        .map(p => ({
          store_id:         storeId,
          store_name:       targetStore?.name || '',
          store_code:       targetStore?.code || '',
          product_id:       p.product_id,
          product_name:     p.product_name,
          brand:            p.brand || null,
          product_category: p.product_category,
          category_code:    p.category_code || null,
          barcode:          p.barcode || null,
          internal_item_id: p.internal_item_id || null,
          uom:              p.uom || null,
          price_type:       p.price_type || 'regular',
          regular_price:    p.regular_price,
          promo_price:      p.promo_price || null,
          promo_label:      p.promo_label || null,
          promo_start:      p.promo_start || null,
          promo_end:        p.promo_end || null,
          stock_quantity:   p.stock_quantity || 0,
          in_stock:         p.in_stock !== false,
          is_active:        true,
          valid_from:       priceValidFrom || p.valid_from || null,
          valid_to:         priceValidTo   || p.valid_to   || null,
        }));

      skipped += sourceProducts.length - records.length;

      for (let i = 0; i < records.length; i += BATCH) {
        const batch = records.slice(i, i + BATCH);
        try {
          await base44.entities.StoreProduct.bulkCreate(batch);
          inserted += batch.length;
        } catch { errors += batch.length; }
        const done = si * sourceProducts.length + i + batch.length;
        setProgress(Math.round((done / (sourceProducts.length * targetStoreIds.length)) * 100));
      }
    }

    setResult({ inserted, skipped, errors, stores: targetStoreIds.length });
    setCopying(false);
    setProgressLabel('');
  };

  const reset = () => {
    setSourceStoreId(''); setSourceProducts([]); setTargetStoreIds([]);
    setPriceValidFrom(''); setPriceValidTo(''); setOverwriteExisting(false);
    setResult(null); setError(''); setProgress(0);
  };

  const sourceStore = stores.find(s => s.id === sourceStoreId);
  const canRun = sourceProducts.length > 0 && targetStoreIds.length > 0 && !copying;

  return (
    <div className="space-y-4">

      {/* Banner */}
      <Card className="border-indigo-100 bg-indigo-50/50">
        <CardContent className="p-3 flex items-start gap-2">
          <Layers className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-indigo-800">
            Replicate the <strong>entire article catalog</strong> of one store to one or more target stores. Optionally override the price validity date range. Existing articles in target stores can be skipped or overwritten.
          </p>
        </CardContent>
      </Card>

      {/* Step 1 — Source */}
      <Card className="border-border/50">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">1</span>
            <p className="text-sm font-bold text-accent">Source Store</p>
          </div>
          <select
            value={sourceStoreId}
            onChange={e => setSourceStoreId(e.target.value)}
            className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-transparent"
          >
            <option value="">— Select source store —</option>
            {stores.map(s => (
              <option key={s.id} value={s.id}>{s.name}{s.code ? ` (${s.code})` : ''}</option>
            ))}
          </select>

          {loadingSource && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading catalog…
            </div>
          )}

          {sourceProducts.length > 0 && !loadingSource && (
            <div className="bg-secondary/50 rounded-xl p-3 space-y-2">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-lg font-display font-bold text-accent">{sourceProducts.length.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground">Total Articles</p>
                </div>
                <div>
                  <p className="text-lg font-display font-bold text-primary">{categories.length}</p>
                  <p className="text-[10px] text-muted-foreground">Categories</p>
                </div>
                <div>
                  <p className="text-lg font-display font-bold text-emerald-600">
                    {sourceProducts.filter(p => p.promo_price).length}
                  </p>
                  <p className="text-[10px] text-muted-foreground">With Promo</p>
                </div>
              </div>
              {/* Category chips */}
              <button
                onClick={() => setPreviewOpen(v => !v)}
                className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-accent"
              >
                {previewOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                {previewOpen ? 'Hide' : 'Show'} categories
              </button>
              {previewOpen && (
                <div className="flex flex-wrap gap-1">
                  {categories.map(cat => {
                    const count = sourceProducts.filter(p => p.product_category === cat).length;
                    return (
                      <span key={cat} className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
                        {cat} ({count})
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 2 — Date range */}
      {sourceProducts.length > 0 && (
        <Card className="border-border/50">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">2</span>
              <p className="text-sm font-bold text-accent">Price Validity Date Range</p>
              <span className="text-xs text-muted-foreground">(optional — leave blank to keep source dates)</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Valid From</label>
                <Input type="date" value={priceValidFrom} onChange={e => setPriceValidFrom(e.target.value)} className="rounded-xl h-9" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Valid To</label>
                <Input type="date" value={priceValidTo} onChange={e => setPriceValidTo(e.target.value)} className="rounded-xl h-9" />
              </div>
            </div>
            {(priceValidFrom || priceValidTo) && (
              <p className="text-[10px] text-indigo-700 font-medium">
                📅 All copied records will use: {priceValidFrom || 'original'} → {priceValidTo || 'original'}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 3 — Target stores */}
      {sourceProducts.length > 0 && (
        <Card className="border-border/50">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">3</span>
                <p className="text-sm font-bold text-accent">Target Stores</p>
              </div>
              <div className="flex gap-2 text-[10px]">
                <button onClick={selectAllTargets} className="text-primary font-semibold hover:underline">Select all</button>
                <span className="text-muted-foreground">·</span>
                <button onClick={clearTargets} className="text-muted-foreground hover:underline">Clear</button>
              </div>
            </div>

            <div className="space-y-1.5">
              {stores.filter(s => s.id !== sourceStoreId).map(s => (
                <label key={s.id} className={`flex items-center gap-3 p-2.5 rounded-xl border cursor-pointer transition-all ${
                  targetStoreIds.includes(s.id) ? 'border-primary/50 bg-primary/5' : 'border-border hover:border-primary/30'
                }`}>
                  <input
                    type="checkbox"
                    checked={targetStoreIds.includes(s.id)}
                    onChange={() => toggleTarget(s.id)}
                    className="rounded"
                  />
                  <Store className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-accent">{s.name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {[s.area, s.emirate].filter(Boolean).join(', ')}{s.code ? ` · ${s.code}` : ''}
                    </p>
                  </div>
                  {targetStoreIds.includes(s.id) && (
                    <Badge className="bg-primary/10 text-primary text-[10px] border-0 shrink-0">
                      {sourceProducts.length.toLocaleString()} articles
                    </Badge>
                  )}
                </label>
              ))}
              {stores.filter(s => s.id !== sourceStoreId).length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-3">No other stores available.</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4 — Options */}
      {targetStoreIds.length > 0 && (
        <Card className="border-border/50">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">4</span>
              <p className="text-sm font-bold text-accent">Options</p>
            </div>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={overwriteExisting}
                onChange={e => setOverwriteExisting(e.target.checked)}
                className="mt-0.5 rounded"
              />
              <div>
                <p className="text-sm font-medium text-accent">Overwrite existing articles</p>
                <p className="text-[10px] text-muted-foreground">If unchecked, articles already in the target store (matched by barcode / item ID) will be skipped. If checked, all source records are inserted regardless.</p>
              </div>
            </label>

            {/* Summary */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 space-y-1">
              <p className="text-xs font-bold text-indigo-800">Replication Summary</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[11px] text-indigo-700">
                <span>Source:</span><span className="font-semibold">{sourceStore?.name}</span>
                <span>Target stores:</span><span className="font-semibold">{targetStoreIds.length}</span>
                <span>Articles per store:</span><span className="font-semibold">{sourceProducts.length.toLocaleString()}</span>
                <span>Total records:</span><span className="font-bold text-indigo-900">{totalRecords.toLocaleString()}</span>
                {priceValidFrom && <><span>Valid from:</span><span className="font-semibold">{priceValidFrom}</span></>}
                {priceValidTo && <><span>Valid to:</span><span className="font-semibold">{priceValidTo}</span></>}
                <span>Duplicates:</span><span className="font-semibold">{overwriteExisting ? 'Overwrite' : 'Skip'}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{error}
        </div>
      )}

      {/* Progress */}
      {copying && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Loader2 className="w-3 h-3 animate-spin" /> {progressLabel || 'Replicating catalog…'}
            </span>
            <span className="font-semibold text-accent">{progress}%</span>
          </div>
          <div className="h-2.5 bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-[10px] text-muted-foreground text-right">{Math.round(progress / 100 * totalRecords).toLocaleString()} / {totalRecords.toLocaleString()} records</p>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className={`flex items-start gap-2 rounded-xl p-4 ${result.errors === 0 ? 'bg-emerald-50 border border-emerald-100 text-emerald-800' : 'bg-orange-50 border border-orange-100 text-orange-800'}`}>
          {result.errors === 0 ? <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" /> : <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />}
          <div className="space-y-0.5">
            <p className="font-bold text-sm">Replication Complete</p>
            <p className="text-xs">{result.inserted.toLocaleString()} articles replicated to <strong>{result.stores}</strong> store{result.stores > 1 ? 's' : ''}</p>
            {result.skipped > 0 && <p className="text-xs">{result.skipped.toLocaleString()} skipped (already existed)</p>}
            {result.errors > 0 && <p className="text-xs text-red-600">{result.errors.toLocaleString()} failed</p>}
          </div>
        </div>
      )}

      {/* Action buttons */}
      {canRun && !result && (
        <Button onClick={handleCopy} disabled={copying} className="w-full rounded-xl h-11 text-sm font-bold">
          <Layers className="w-4 h-4 mr-2" />
          Replicate {sourceProducts.length.toLocaleString()} Articles → {targetStoreIds.length} Store{targetStoreIds.length > 1 ? 's' : ''} ({totalRecords.toLocaleString()} total records)
        </Button>
      )}

      {result && (
        <Button variant="outline" onClick={reset} className="w-full rounded-xl">
          <X className="w-4 h-4 mr-2" /> Start New Replication
        </Button>
      )}
    </div>
  );
}