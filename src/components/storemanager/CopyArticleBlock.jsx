import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Copy, CheckCircle2, AlertCircle, Loader2, Store } from 'lucide-react';

const BATCH = 200;

export default function CopyArticleBlock({ myStore }) {
  const [stores, setStores] = useState([]);
  const [sourceStoreId, setSourceStoreId] = useState(myStore?.id || '');
  const [sourceProducts, setSourceProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [targetStoreIds, setTargetStoreIds] = useState([]);
  const [validFrom, setValidFrom] = useState('');
  const [validTo, setValidTo] = useState('');
  const [loadingSource, setLoadingSource] = useState(false);
  const [copying, setCopying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    base44.entities.Store.filter({ is_active: true }).then(setStores).catch(() => {});
  }, []);

  useEffect(() => {
    if (!sourceStoreId) return;
    setLoadingSource(true);
    setSourceProducts([]);
    setCategories([]);
    setSelectedCategories([]);
    setResult(null);
    base44.entities.StoreProduct.filter({ store_id: sourceStoreId })
      .then(prods => {
        setSourceProducts(prods);
        const cats = [...new Set(prods.map(p => p.product_category).filter(Boolean))].sort();
        setCategories(cats);
      })
      .catch(() => {})
      .finally(() => setLoadingSource(false));
  }, [sourceStoreId]);

  const toggleCategory = (cat) => {
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const toggleTargetStore = (id) => {
    setTargetStoreIds(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const selectAllCategories = () => setSelectedCategories([...categories]);
  const clearCategories = () => setSelectedCategories([]);

  const filteredProducts = selectedCategories.length > 0
    ? sourceProducts.filter(p => selectedCategories.includes(p.product_category))
    : sourceProducts;

  const handleCopy = async () => {
    if (!filteredProducts.length || !targetStoreIds.length) return;
    setCopying(true); setProgress(0); setResult(null); setError('');

    let inserted = 0, errors = 0;
    const totalOps = targetStoreIds.length * filteredProducts.length;
    let done = 0;

    for (const storeId of targetStoreIds) {
      const targetStore = stores.find(s => s.id === storeId);
      const records = filteredProducts.map(p => {
        const rec = {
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
          valid_from:       validFrom || p.valid_from || null,
          valid_to:         validTo   || p.valid_to   || null,
        };
        return rec;
      });

      for (let i = 0; i < records.length; i += BATCH) {
        const batch = records.slice(i, i + BATCH);
        try {
          await base44.entities.StoreProduct.bulkCreate(batch);
          inserted += batch.length;
        } catch { errors += batch.length; }
        done += batch.length;
        setProgress(Math.round((done / totalOps) * 100));
      }
    }

    setResult({ inserted, errors, stores: targetStoreIds.length });
    setCopying(false);
  };

  const canCopy = filteredProducts.length > 0 && targetStoreIds.length > 0 && !copying;

  return (
    <div className="space-y-4">

      {/* Step 1 — Source store */}
      <Card className="border-border/50">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2 mb-1">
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
              <option key={s.id} value={s.id}>{s.name} {s.code ? `(${s.code})` : ''}</option>
            ))}
          </select>
          {loadingSource && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading products…
            </div>
          )}
          {sourceProducts.length > 0 && !loadingSource && (
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-accent">{sourceProducts.length.toLocaleString()}</span> products across <span className="font-semibold text-accent">{categories.length}</span> categories
            </p>
          )}
        </CardContent>
      </Card>

      {/* Step 2 — Categories */}
      {categories.length > 0 && (
        <Card className="border-border/50">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">2</span>
                <p className="text-sm font-bold text-accent">Filter by Category</p>
              </div>
              <div className="flex gap-2 text-[10px]">
                <button onClick={selectAllCategories} className="text-primary font-semibold hover:underline">All</button>
                <span className="text-muted-foreground">·</span>
                <button onClick={clearCategories} className="text-muted-foreground hover:underline">None</button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border transition-all ${
                    selectedCategories.includes(cat)
                      ? 'bg-primary text-white border-primary'
                      : 'border-border text-muted-foreground hover:border-primary/50 hover:text-accent'
                  }`}
                >
                  {cat || 'Uncategorised'}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {selectedCategories.length === 0
                ? <span className="text-amber-600 font-semibold">No filter — all {sourceProducts.length.toLocaleString()} products will be copied</span>
                : <><span className="font-semibold text-accent">{filteredProducts.length.toLocaleString()}</span> products selected from {selectedCategories.length} categor{selectedCategories.length === 1 ? 'y' : 'ies'}</>
              }
            </p>
          </CardContent>
        </Card>
      )}

      {/* Step 3 — Date amendment */}
      {sourceProducts.length > 0 && (
        <Card className="border-border/50">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">3</span>
              <p className="text-sm font-bold text-accent">Amend Validity Dates <span className="font-normal text-muted-foreground text-xs">(optional — leave blank to keep original)</span></p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Valid From</label>
                <Input type="date" value={validFrom} onChange={e => setValidFrom(e.target.value)} className="rounded-xl h-9 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Valid To</label>
                <Input type="date" value={validTo} onChange={e => setValidTo(e.target.value)} className="rounded-xl h-9 text-sm" />
              </div>
            </div>
            {(validFrom || validTo) && (
              <p className="text-[10px] text-blue-600 font-medium">
                📅 New validity: {validFrom || 'original'} → {validTo || 'original'}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 4 — Target stores */}
      {sourceProducts.length > 0 && (
        <Card className="border-border/50">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">4</span>
              <p className="text-sm font-bold text-accent">Target Store(s)</p>
            </div>
            <div className="space-y-1.5">
              {stores.filter(s => s.id !== sourceStoreId).map(s => (
                <label key={s.id} className="flex items-center gap-3 p-2.5 rounded-xl border border-border hover:border-primary/40 cursor-pointer transition-all">
                  <input
                    type="checkbox"
                    checked={targetStoreIds.includes(s.id)}
                    onChange={() => toggleTargetStore(s.id)}
                    className="rounded"
                  />
                  <Store className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-accent">{s.name}</p>
                    <p className="text-[10px] text-muted-foreground">{s.area}{s.area && s.emirate ? ', ' : ''}{s.emirate}{s.code ? ` · ${s.code}` : ''}</p>
                  </div>
                  {targetStoreIds.includes(s.id) && <Badge className="bg-primary/10 text-primary text-[10px] border-0">Selected</Badge>}
                </label>
              ))}
              {stores.filter(s => s.id !== sourceStoreId).length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-3">No other stores available.</p>
              )}
            </div>
            {targetStoreIds.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Will copy to <span className="font-semibold text-accent">{targetStoreIds.length}</span> store{targetStoreIds.length > 1 ? 's' : ''} · <span className="font-semibold text-accent">{filteredProducts.length.toLocaleString()}</span> articles each
                {' · '}<span className="font-semibold text-primary">{(filteredProducts.length * targetStoreIds.length).toLocaleString()} total records</span>
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Progress */}
      {copying && (
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground flex items-center gap-1.5"><Loader2 className="w-3 h-3 animate-spin" /> Copying articles…</span>
            <span className="font-semibold text-accent">{progress}%</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className={`flex items-start gap-2 rounded-xl p-3 text-sm ${result.errors === 0 ? 'bg-emerald-50 border border-emerald-100 text-emerald-800' : 'bg-orange-50 border border-orange-100 text-orange-800'}`}>
          {result.errors === 0 ? <CheckCircle2 className="w-4 h-4 mt-0.5" /> : <AlertCircle className="w-4 h-4 mt-0.5" />}
          <div>
            <p className="font-semibold">Copy Complete</p>
            <p className="text-xs mt-0.5">
              {result.inserted.toLocaleString()} records copied to {result.stores} store{result.stores > 1 ? 's' : ''}
              {result.errors > 0 && ` · ${result.errors} failed`}
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{error}
        </div>
      )}

      {/* Copy button */}
      {canCopy && !result && (
        <Button
          onClick={handleCopy}
          className="w-full rounded-xl"
          disabled={copying}
        >
          <Copy className="w-4 h-4 mr-2" />
          Copy {filteredProducts.length.toLocaleString()} Articles to {targetStoreIds.length} Store{targetStoreIds.length > 1 ? 's' : ''}
        </Button>
      )}

      {result && (
        <Button variant="outline" onClick={() => { setResult(null); setTargetStoreIds([]); setSelectedCategories([]); setValidFrom(''); setValidTo(''); }} className="w-full rounded-xl">
          Run Another Copy
        </Button>
      )}
    </div>
  );
}