import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, RefreshCw, CheckCircle2, AlertCircle, Loader2, Store, ChevronDown, ChevronUp, X } from 'lucide-react';

const BATCH = 200;

export default function CentralPriceUpdate({ user }) {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [searching, setSearching] = useState(false);
  const [matches, setMatches] = useState(null); // null = not searched yet
  const [selectedBarcode, setSelectedBarcode] = useState('');
  const [selectedProductName, setSelectedProductName] = useState('');
  const [storeBreakdown, setStoreBreakdown] = useState([]); // [{store, count, sample}]
  const [targetStoreIds, setTargetStoreIds] = useState([]); // empty = all stores
  const [newRegularPrice, setNewRegularPrice] = useState('');
  const [newPromoPrice, setNewPromoPrice] = useState('');
  const [newPromoLabel, setNewPromoLabel] = useState('');
  const [newPromoStart, setNewPromoStart] = useState('');
  const [newPromoEnd, setNewPromoEnd] = useState('');
  const [validFrom, setValidFrom] = useState('');
  const [validTo, setValidTo] = useState('');
  const [updating, setUpdating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [showStores, setShowStores] = useState(false);

  useEffect(() => {
    base44.entities.Store.filter({ is_active: true }).then(setStores).catch(() => {});
  }, []);

  const handleSearch = async () => {
    if (!search.trim()) return;
    setSearching(true); setMatches(null); setStoreBreakdown([]); setResult(null); setError('');
    setSelectedBarcode(''); setSelectedProductName('');

    try {
      // Fetch all store products matching barcode OR internal_item_id OR product_name (partial)
      const [byBarcode, byItemId] = await Promise.all([
        base44.entities.StoreProduct.filter({ barcode: search.trim() }),
        base44.entities.StoreProduct.filter({ internal_item_id: search.trim() }),
      ]);

      // Merge and deduplicate by id
      const seen = new Set();
      const all = [...byBarcode, ...byItemId].filter(p => {
        if (seen.has(p.id)) return false;
        seen.add(p.id); return true;
      });

      // Also search by product name if no exact hits
      let final = all;
      if (all.length === 0) {
        const allProds = await base44.entities.StoreProduct.list();
        const q = search.trim().toLowerCase();
        final = allProds.filter(p =>
          p.product_name?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q)
        );
      }

      setMatches(final);

      if (final.length > 0) {
        // Pre-fill product identity from first result
        setSelectedBarcode(final[0].barcode || final[0].internal_item_id || '');
        setSelectedProductName(final[0].product_name || '');
        setNewRegularPrice(String(final[0].regular_price || ''));
        setNewPromoPrice(String(final[0].promo_price || ''));
        setNewPromoLabel(final[0].promo_label || '');
        setNewPromoStart(final[0].promo_start || '');
        setNewPromoEnd(final[0].promo_end || '');
        setValidFrom(final[0].valid_from || '');
        setValidTo(final[0].valid_to || '');

        // Build per-store breakdown
        const storeMap = {};
        for (const p of final) {
          if (!storeMap[p.store_id]) {
            storeMap[p.store_id] = { store_id: p.store_id, store_name: p.store_name, store_code: p.store_code, count: 0, sample: p };
          }
          storeMap[p.store_id].count++;
        }
        setStoreBreakdown(Object.values(storeMap));
        // Default: all stores selected
        setTargetStoreIds(Object.keys(storeMap));
      }
    } catch (e) {
      setError('Search failed: ' + e.message);
    }
    setSearching(false);
  };

  const toggleStore = (id) => {
    setTargetStoreIds(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const recordsToUpdate = matches?.filter(p => targetStoreIds.includes(p.store_id)) || [];

  const handleUpdate = async () => {
    if (!recordsToUpdate.length) return;
    setUpdating(true); setProgress(0); setResult(null); setError('');

    const newPrice = parseFloat(newRegularPrice);
    const newPromo = newPromoPrice ? parseFloat(newPromoPrice) : null;

    const updatePayload = {};
    if (!isNaN(newPrice) && newPrice > 0)  updatePayload.regular_price = newPrice;
    if (newPromo !== null)                  updatePayload.promo_price   = newPromo;
    if (newPromoLabel)                      updatePayload.promo_label   = newPromoLabel;
    if (newPromoStart)                      updatePayload.promo_start   = newPromoStart;
    if (newPromoEnd)                        updatePayload.promo_end     = newPromoEnd;
    if (validFrom)                          updatePayload.valid_from    = validFrom;
    if (validTo)                            updatePayload.valid_to      = validTo;

    if (!Object.keys(updatePayload).length) {
      setError('No changes to apply — fill in at least one price or date field.');
      setUpdating(false); return;
    }

    let updated = 0, errors = 0, done = 0;

    // Group by store for PriceChangeLog
    const byStore = {};
    for (const p of recordsToUpdate) {
      if (!byStore[p.store_id]) byStore[p.store_id] = [];
      byStore[p.store_id].push(p);
    }

    for (const [storeId, prods] of Object.entries(byStore)) {
      const storeInfo = storeBreakdown.find(s => s.store_id === storeId);
      for (let i = 0; i < prods.length; i += BATCH) {
        const batch = prods.slice(i, i + BATCH);
        try {
          await base44.entities.StoreProduct.bulkUpdate(
            batch.map(p => ({ id: p.id, ...updatePayload }))
          );
          // Log the change
          if (updatePayload.regular_price || updatePayload.promo_price) {
            await Promise.all(batch.map(p =>
              base44.entities.PriceChangeLog.create({
                store_product_id: p.id,
                store_id:         storeId,
                store_name:       storeInfo?.store_name || p.store_name,
                store_code:       storeInfo?.store_code || p.store_code || '',
                product_name:     p.product_name,
                barcode:          p.barcode || '',
                internal_item_id: p.internal_item_id || '',
                brand:            p.brand || '',
                change_type:      'bulk_import',
                old_regular_price: p.regular_price,
                new_regular_price: updatePayload.regular_price ?? p.regular_price,
                old_promo_price:   p.promo_price || null,
                new_promo_price:   updatePayload.promo_price ?? p.promo_price ?? null,
                changed_by_id:    user?.id,
                changed_by_name:  user?.full_name,
                changed_by_email: user?.email,
                changed_by_role:  user?.role,
                notes:            'Central price update',
              })
            ));
          }
          updated += batch.length;
        } catch { errors += batch.length; }
        done += batch.length;
        setProgress(Math.round((done / recordsToUpdate.length) * 100));
      }
    }

    setResult({ updated, errors, stores: Object.keys(byStore).length });
    setUpdating(false);
  };

  const reset = () => {
    setSearch(''); setMatches(null); setStoreBreakdown([]); setTargetStoreIds([]);
    setNewRegularPrice(''); setNewPromoPrice(''); setNewPromoLabel('');
    setNewPromoStart(''); setNewPromoEnd(''); setValidFrom(''); setValidTo('');
    setResult(null); setError(''); setProgress(0);
  };

  return (
    <div className="space-y-4">

      {/* Info banner */}
      <Card className="border-blue-100 bg-blue-50/50">
        <CardContent className="p-3 flex items-start gap-2">
          <RefreshCw className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-blue-800">
            Search an article by <strong>barcode</strong>, <strong>internal item ID</strong>, or <strong>product name</strong> — see which stores carry it, then push a new price / promo / validity across all or selected stores in one click.
          </p>
        </CardContent>
      </Card>

      {/* Step 1 — Search */}
      <Card className="border-border/50">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">1</span>
            <p className="text-sm font-bold text-accent">Find Article</p>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Barcode, Item ID, or Product Name…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                className="pl-9 rounded-xl h-9"
              />
            </div>
            <Button onClick={handleSearch} disabled={searching || !search.trim()} className="rounded-xl shrink-0">
              {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </Button>
          </div>

          {matches !== null && (
            <div className={`text-xs font-medium px-3 py-2 rounded-lg ${matches.length > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
              {matches.length > 0
                ? <>Found <strong>{matches.length}</strong> record{matches.length > 1 ? 's' : ''} for <strong>"{selectedProductName || search}"</strong> across <strong>{storeBreakdown.length}</strong> store{storeBreakdown.length !== 1 ? 's' : ''}</>
                : <>No products found matching "{search}"</>
              }
            </div>
          )}
        </CardContent>
      </Card>

      {/* Store breakdown + target selection */}
      {storeBreakdown.length > 0 && (
        <Card className="border-border/50">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">2</span>
                <p className="text-sm font-bold text-accent">Target Stores</p>
              </div>
              <button onClick={() => setShowStores(s => !s)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-accent">
                {showStores ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {showStores ? 'Collapse' : 'Expand'}
              </button>
            </div>

            {/* Summary chips always visible */}
            <div className="flex flex-wrap gap-1.5">
              {storeBreakdown.map(s => (
                <button
                  key={s.store_id}
                  onClick={() => toggleStore(s.store_id)}
                  className={`flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full border transition-all ${
                    targetStoreIds.includes(s.store_id)
                      ? 'bg-primary text-white border-primary'
                      : 'border-border text-muted-foreground line-through hover:border-primary/50'
                  }`}
                >
                  <Store className="w-2.5 h-2.5" />
                  {s.store_name || s.store_id} · {s.count}
                </button>
              ))}
            </div>

            {/* Expanded detail rows */}
            {showStores && (
              <div className="space-y-1.5 mt-1">
                {storeBreakdown.map(s => (
                  <label key={s.store_id} className="flex items-center gap-3 p-2.5 rounded-xl border border-border hover:border-primary/40 cursor-pointer transition-all">
                    <input type="checkbox" checked={targetStoreIds.includes(s.store_id)} onChange={() => toggleStore(s.store_id)} className="rounded" />
                    <Store className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-accent">{s.store_name}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {s.store_code && `${s.store_code} · `}{s.count} matching record{s.count > 1 ? 's' : ''}
                        {s.sample && <> · Current price: <span className="font-bold text-primary">AED {s.sample.regular_price?.toFixed(2)}</span></>}
                        {s.sample?.promo_price && <> → promo <span className="font-bold text-orange-600">AED {s.sample.promo_price?.toFixed(2)}</span></>}
                      </p>
                    </div>
                    {targetStoreIds.includes(s.store_id) && <Badge className="bg-primary/10 text-primary text-[10px] border-0">Will update</Badge>}
                  </label>
                ))}
              </div>
            )}

            <div className="flex gap-2 text-[10px]">
              <button onClick={() => setTargetStoreIds(storeBreakdown.map(s => s.store_id))} className="text-primary font-semibold hover:underline">Select all</button>
              <span className="text-muted-foreground">·</span>
              <button onClick={() => setTargetStoreIds([])} className="text-muted-foreground hover:underline">Clear all</button>
              <span className="ml-auto text-accent font-semibold">
                {recordsToUpdate.length} records will be updated
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3 — New values */}
      {matches !== null && matches.length > 0 && (
        <Card className="border-border/50">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">3</span>
              <p className="text-sm font-bold text-accent">New Values <span className="font-normal text-muted-foreground text-xs">(only filled fields will be updated)</span></p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Regular Price (AED)</label>
                <Input type="number" value={newRegularPrice} onChange={e => setNewRegularPrice(e.target.value)} className="rounded-xl h-9" placeholder="e.g. 5.99" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Promo Price (AED)</label>
                <Input type="number" value={newPromoPrice} onChange={e => setNewPromoPrice(e.target.value)} className="rounded-xl h-9" placeholder="optional" />
              </div>
            </div>

            {newPromoPrice && (
              <div className="space-y-2">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Promo Label</label>
                  <Input value={newPromoLabel} onChange={e => setNewPromoLabel(e.target.value)} className="rounded-xl h-9" placeholder="e.g. 20% OFF" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Promo Start</label>
                    <Input type="date" value={newPromoStart} onChange={e => setNewPromoStart(e.target.value)} className="rounded-xl h-9" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Promo End</label>
                    <Input type="date" value={newPromoEnd} onChange={e => setNewPromoEnd(e.target.value)} className="rounded-xl h-9" />
                  </div>
                </div>
              </div>
            )}

            <div className="border-t pt-3">
              <p className="text-xs font-semibold text-muted-foreground mb-2">Validity Period (optional)</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Valid From</label>
                  <Input type="date" value={validFrom} onChange={e => setValidFrom(e.target.value)} className="rounded-xl h-9" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Valid To</label>
                  <Input type="date" value={validTo} onChange={e => setValidTo(e.target.value)} className="rounded-xl h-9" />
                </div>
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
      {updating && (
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground flex items-center gap-1.5"><Loader2 className="w-3 h-3 animate-spin" /> Updating across stores…</span>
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
            <p className="font-semibold">Update Complete</p>
            <p className="text-xs mt-0.5">
              {result.updated.toLocaleString()} records updated across {result.stores} store{result.stores > 1 ? 's' : ''}
              {result.errors > 0 && ` · ${result.errors} failed`}
            </p>
          </div>
        </div>
      )}

      {/* Action buttons */}
      {recordsToUpdate.length > 0 && !result && (
        <Button onClick={handleUpdate} disabled={updating} className="w-full rounded-xl">
          {updating
            ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Updating…</>
            : <><RefreshCw className="w-4 h-4 mr-2" />Push Update to {recordsToUpdate.length} Record{recordsToUpdate.length > 1 ? 's' : ''} across {targetStoreIds.length} Store{targetStoreIds.length > 1 ? 's' : ''}</>
          }
        </Button>
      )}

      {result && (
        <Button variant="outline" onClick={reset} className="w-full rounded-xl">
          <X className="w-4 h-4 mr-2" /> New Update
        </Button>
      )}
    </div>
  );
}