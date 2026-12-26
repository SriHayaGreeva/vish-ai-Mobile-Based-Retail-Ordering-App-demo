import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Store, Package, Tag, LogOut, Pencil, X, Search, AlertTriangle, Upload, Layers } from 'lucide-react';
import ArticleMasterUpload from '@/components/storemanager/ArticleMasterUpload';
import CopyArticleBlock from '@/components/storemanager/CopyArticleBlock';
import CentralPriceUpdate from '@/components/storemanager/CentralPriceUpdate';
import BulkCatalogCopy from '@/components/storemanager/BulkCatalogCopy';
import DeliveryAssignment from '@/components/storemanager/DeliveryAssignment';
import DriversOverview from '@/components/storemanager/DriversOverview';
import StoreReports from '@/components/storemanager/reports/StoreReports';
import StockAlerts from '@/components/storemanager/StockAlerts';
import AamadmiLogo from '../components/AamadmiLogo';

const categoryEmoji = {
  fruits_vegetables:'🥦', dairy_eggs:'🥛', meat_poultry:'🍗', seafood:'🐟',
  bakery:'🍞', beverages:'🧃', snacks:'🍿', pantry:'🫙', frozen:'❄️',
  household:'🧴', personal_care:'🪥', baby:'👶',
};

export default function StoreManager() {
  const [user, setUser] = useState(null);
  const [myStore, setMyStore] = useState(null);
  const [storeProducts, setStoreProducts] = useState([]);
  const [masterProducts, setMasterProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('stock');
  const [search, setSearch] = useState('');
  const [editItem, setEditItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [addingProduct, setAddingProduct] = useState(false);
  const [newItem, setNewItem] = useState({ product_id:'', regular_price:'', promo_price:'', promo_label:'', promo_start:'', promo_end:'', stock_quantity:'', in_stock:true });

  useEffect(() => { init(); }, []);

  const init = async () => {
    setLoading(true);
    try {
      const u = await base44.auth.me();
      setUser(u);
      const roles = await base44.entities.UserStoreRole.filter({ user_id: u.id });
      if (roles.length > 0) {
        const store = await base44.entities.Store.filter({ id: roles[0].store_id });
        if (store[0]) setMyStore(store[0]);
        await loadStoreData(roles[0].store_id);
      }
    } catch(e) { console.error(e); }
    setLoading(false);
  };

  const loadStoreData = async (storeId) => {
    const [sp, mp] = await Promise.all([
      base44.entities.StoreProduct.filter({ store_id: storeId }),
      base44.entities.Product.list(),
    ]);
    setStoreProducts(sp);
    setMasterProducts(mp);
  };

  const saveEdit = async () => {
    if (!editItem) return;
    setSaving(true);
    const original = storeProducts.find(p => p.id === editItem.id);
    const newRegular = parseFloat(editItem.regular_price) || 0;
    const newPromo = editItem.promo_price ? parseFloat(editItem.promo_price) : null;
    const newStock = parseInt(editItem.stock_quantity) || 0;

    await base44.entities.StoreProduct.update(editItem.id, {
      brand: editItem.brand || null,
      regular_price: newRegular,
      promo_price: newPromo,
      promo_label: editItem.promo_label || null,
      promo_start: editItem.promo_start || null,
      promo_end: editItem.promo_end || null,
      stock_quantity: newStock,
      in_stock: editItem.in_stock,
    });

    // Determine what changed
    const priceChanged = original?.regular_price !== newRegular || original?.promo_price !== newPromo;
    const stockChanged = original?.stock_quantity !== newStock;
    const changeType = priceChanged ? (newPromo ? 'promo_price' : 'regular_price') : 'stock';

    if (priceChanged || stockChanged) {
      await base44.entities.PriceChangeLog.create({
        store_product_id: editItem.id,
        store_id: myStore.id,
        store_name: myStore.name,
        store_code: myStore.code || editItem.store_code || '',
        product_name: editItem.product_name,
        barcode: editItem.barcode || '',
        internal_item_id: editItem.internal_item_id || '',
        brand: editItem.brand || '',
        change_type: changeType,
        old_regular_price: original?.regular_price,
        new_regular_price: newRegular,
        old_promo_price: original?.promo_price || null,
        new_promo_price: newPromo,
        old_stock: original?.stock_quantity,
        new_stock: newStock,
        changed_by_id: user?.id,
        changed_by_name: user?.full_name,
        changed_by_email: user?.email,
        changed_by_role: user?.role,
      });
    }

    await loadStoreData(myStore.id);
    setEditItem(null);
    setSaving(false);
  };

  const addProduct = async () => {
    if (!newItem.product_id || !myStore) return;
    setSaving(true);
    const mp = masterProducts.find(p => p.id === newItem.product_id);
    await base44.entities.StoreProduct.create({
      store_id: myStore.id,
      store_name: myStore.name,
      product_id: newItem.product_id,
      product_name: mp?.name || '',
      product_category: mp?.category || '',
      regular_price: parseFloat(newItem.regular_price) || mp?.price || 0,
      promo_price: newItem.promo_price ? parseFloat(newItem.promo_price) : null,
      promo_label: newItem.promo_label || null,
      promo_start: newItem.promo_start || null,
      promo_end: newItem.promo_end || null,
      stock_quantity: parseInt(newItem.stock_quantity) || 0,
      in_stock: newItem.in_stock,
      is_active: true,
    });
    await loadStoreData(myStore.id);
    setNewItem({ product_id:'', regular_price:'', promo_price:'', promo_label:'', promo_start:'', promo_end:'', stock_quantity:'', in_stock:true });
    setAddingProduct(false);
    setSaving(false);
  };

  const toggleStock = async (sp) => {
    await base44.entities.StoreProduct.update(sp.id, { in_stock: !sp.in_stock });
    setStoreProducts(prev => prev.map(x => x.id === sp.id ? {...x, in_stock: !x.in_stock} : x));
  };

  const today = new Date().toISOString().slice(0, 10);
  const filtered = storeProducts.filter(sp =>
    !search || sp.product_name?.toLowerCase().includes(search.toLowerCase())
  );
  const promoItems = storeProducts.filter(sp => sp.promo_price && sp.promo_end >= today);
  const lowStock = storeProducts.filter(sp => sp.in_stock && sp.stock_quantity <= 5);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  if (!myStore) return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 text-center">
      <div>
        <Store className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
        <h2 className="font-heading font-bold text-accent text-lg mb-2">No Store Assigned</h2>
        <p className="text-sm text-muted-foreground">You haven't been assigned to a store yet. Contact your admin.</p>
        <Button onClick={() => base44.auth.logout()} variant="outline" className="mt-4 rounded-xl">Sign Out</Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-accent text-white px-4 py-3 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <AamadmiLogo className="h-8 w-auto rounded-lg" />
          <div>
            <p className="font-heading font-bold text-sm">{myStore.name}</p>
            <p className="text-white/60 text-xs">{myStore.area}, {myStore.emirate}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {lowStock.length > 0 && (
            <div className="flex items-center gap-1 bg-amber-500/20 text-amber-300 text-xs px-2 py-1 rounded-full">
              <AlertTriangle className="w-3 h-3" />{lowStock.length} low stock
            </div>
          )}
          <button onClick={() => base44.auth.logout()} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-accent/90 px-4 flex gap-1 sticky top-[53px] z-10">
        {[['stock','Stock & Prices'],['reports','Reports'],['deliveries','Deliveries'],['drivers','Drivers'],['promos','Promotions'],['lowstock','Low Stock'],['import','Import'],['copy','Copy/Extend'],['central','Central Update'],['bulk','Bulk Replicate']].map(([id,label]) => (
          <button key={id} onClick={() => setTab(id)} className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold border-b-2 transition-all ${tab===id ? 'border-primary text-primary' : 'border-transparent text-white/60 hover:text-white/80'}`}>
            {label}{id==='lowstock' && lowStock.length > 0 && <span className="bg-amber-500 text-white text-[9px] px-1 rounded-full ml-1">{lowStock.length}</span>}
          </button>
        ))}
      </div>

      <div className="p-4 max-w-4xl mx-auto space-y-4">

        {/* STOCK TAB */}
        {tab === 'stock' && (
          <>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)} className="pl-9 rounded-xl h-9" />
              </div>
              <Button size="sm" onClick={() => setAddingProduct(true)} className="rounded-xl shrink-0">
                <Package className="w-4 h-4 mr-1" /> Add Product
              </Button>
            </div>

            <div className="space-y-2">
              {filtered.map(sp => {
                const hasPromo = sp.promo_price && sp.promo_end >= today;
                return (
                  <Card key={sp.id} className={`border-border/50 ${!sp.in_stock ? 'opacity-60' : ''}`}>
                    <CardContent className="p-3 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center text-xl flex-shrink-0">
                        {categoryEmoji[sp.product_category] || '🛒'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold text-accent text-sm truncate">{sp.product_name}</p>
                          {sp.brand && <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-semibold shrink-0">{sp.brand}</span>}
                        </div>
                        <div className="flex items-center gap-2 text-xs mt-0.5 flex-wrap">
                          <span className="font-bold text-primary">AED {sp.regular_price?.toFixed(2)}</span>
                          {hasPromo && <span className="font-bold text-emerald-600">→ AED {sp.promo_price?.toFixed(2)} <span className="text-[10px] text-muted-foreground">({sp.promo_label})</span></span>}
                          <span className={`${sp.stock_quantity <= 5 ? 'text-amber-600 font-semibold' : 'text-muted-foreground'}`}>Stock: {sp.stock_quantity}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] mt-0.5 flex-wrap text-muted-foreground">
                          {sp.barcode && <span className="font-mono bg-secondary px-1 py-0.5 rounded">🔲 {sp.barcode}</span>}
                          {sp.store_code && <span>🏪 {sp.store_code}</span>}
                          {sp.uom && <span>📦 {sp.uom}</span>}
                          {sp.internal_item_id && <span>ID: {sp.internal_item_id}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button onClick={() => toggleStock(sp)} className={`text-[10px] px-2 py-1 rounded-lg border font-medium ${sp.in_stock ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-600'}`}>
                          {sp.in_stock ? 'In Stock' : 'Out'}
                        </button>
                        <button onClick={() => setEditItem({...sp})} className="p-1.5 rounded-lg border border-border hover:bg-secondary">
                          <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
              {filtered.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No products found.</p>}
            </div>
          </>
        )}

        {/* REPORTS TAB */}
        {tab === 'reports' && (
          <StoreReports store={myStore} storeProducts={storeProducts} />
        )}

        {/* DELIVERIES TAB */}
        {tab === 'deliveries' && (
          <DeliveryAssignment store={myStore} user={user} />
        )}

        {/* DRIVERS TAB */}
        {tab === 'drivers' && (
          <DriversOverview />
        )}

        {/* PROMOS TAB */}
        {tab === 'promos' && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">{promoItems.length} active promotions in this store</p>
            {promoItems.map(sp => (
              <Card key={sp.id} className="border-emerald-200 bg-emerald-50/30">
                <CardContent className="p-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center"><Tag className="w-4 h-4 text-emerald-700" /></div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-accent text-sm">{sp.product_name}</p>
                    <div className="flex items-center gap-2 text-xs mt-0.5">
                      <span className="line-through text-muted-foreground">AED {sp.regular_price?.toFixed(2)}</span>
                      <span className="font-bold text-emerald-700">AED {sp.promo_price?.toFixed(2)}</span>
                      <Badge className="text-[10px] bg-emerald-100 text-emerald-700 rounded-lg">{sp.promo_label}</Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground">{sp.promo_start} → {sp.promo_end}</p>
                    <div className="flex items-center gap-2 text-[10px] mt-0.5 flex-wrap text-muted-foreground">
                      {sp.barcode && <span className="font-mono bg-secondary px-1 py-0.5 rounded">🔲 {sp.barcode}</span>}
                      {sp.store_code && <span>🏪 {sp.store_code}</span>}
                      {sp.uom && <span>📦 {sp.uom}</span>}
                    </div>
                  </div>
                  <button onClick={() => setEditItem({...sp})} className="p-1.5 rounded-lg border border-border hover:bg-secondary">
                    <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                </CardContent>
              </Card>
            ))}
            {promoItems.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No active promotions. Edit a product to add a promo price.</p>}
          </div>
        )}

        {/* LOW STOCK / ALERTS TAB */}
        {tab === 'lowstock' && (
          <StockAlerts store={myStore} />
        )}

        {/* IMPORT TAB */}
        {tab === 'import' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Upload className="w-4 h-4 text-primary" />
              <h3 className="font-heading font-bold text-accent text-sm">Article Master Bulk Import</h3>
            </div>
            <ArticleMasterUpload store={myStore} onDone={() => loadStoreData(myStore.id)} />
          </div>
        )}

        {/* CENTRAL UPDATE TAB */}
        {tab === 'central' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Upload className="w-4 h-4 text-primary" />
              <h3 className="font-heading font-bold text-accent text-sm">Central Price Update</h3>
              <p className="text-xs text-muted-foreground">Find any article and push price/promo changes across all stores at once</p>
            </div>
            <CentralPriceUpdate user={user} />
          </div>
        )}

        {/* BULK REPLICATE TAB */}
        {tab === 'bulk' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Layers className="w-4 h-4 text-primary" />
              <h3 className="font-heading font-bold text-accent text-sm">Bulk Catalog Replication</h3>
              <p className="text-xs text-muted-foreground">Replicate an entire store catalog to one or more stores with a price validity date range</p>
            </div>
            <BulkCatalogCopy user={user} />
          </div>
        )}

        {/* COPY/EXTEND TAB */}
        {tab === 'copy' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Upload className="w-4 h-4 text-primary" />
              <h3 className="font-heading font-bold text-accent text-sm">Copy / Extend Article Block</h3>
              <p className="text-xs text-muted-foreground">Copy products category-wise from one store to another with optional date amendment</p>
            </div>
            <CopyArticleBlock myStore={myStore} />
          </div>
        )}
      </div>

      {/* Edit modal */}
      {editItem && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm max-h-[90vh] overflow-y-auto">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-accent text-sm">{editItem.product_name}</h3>
                <button onClick={() => setEditItem(null)}><X className="w-4 h-4" /></button>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Brand</label>
                <Input value={editItem.brand||''} onChange={e => setEditItem(f=>({...f,brand:e.target.value}))} className="rounded-xl h-9" placeholder="e.g. Nestlé, Almarai…" />
              </div>
              {[['regular_price','Regular Price (AED)'],['stock_quantity','Stock Quantity']].map(([k,l]) => (
                <div key={k}>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">{l}</label>
                  <Input type="number" value={editItem[k]||''} onChange={e => setEditItem(f=>({...f,[k]:e.target.value}))} className="rounded-xl h-9" />
                </div>
              ))}
              <div className="border-t pt-3">
                <p className="text-xs font-bold text-muted-foreground mb-2">Promotion (optional)</p>
                {[['promo_price','Promo Price (AED)'],['promo_label','Promo Label (e.g. 20% OFF)']].map(([k,l]) => (
                  <div key={k} className="mb-2">
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{l}</label>
                    <Input value={editItem[k]||''} onChange={e => setEditItem(f=>({...f,[k]:e.target.value}))} className="rounded-xl h-9" />
                  </div>
                ))}
                <div className="grid grid-cols-2 gap-2">
                  {[['promo_start','Start'],['promo_end','End']].map(([k,l]) => (
                    <div key={k}>
                      <label className="text-xs font-medium text-muted-foreground mb-1 block">{l}</label>
                      <Input type="date" value={editItem[k]||''} onChange={e => setEditItem(f=>({...f,[k]:e.target.value}))} className="rounded-xl h-9" />
                    </div>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={editItem.in_stock} onChange={e => setEditItem(f=>({...f,in_stock:e.target.checked}))} />
                In Stock
              </label>
              <div className="flex gap-2 pt-1">
                <Button onClick={saveEdit} disabled={saving} className="flex-1 rounded-xl">{saving ? 'Saving…' : 'Save'}</Button>
                <Button variant="outline" onClick={() => setEditItem(null)} className="rounded-xl">Cancel</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Add product modal */}
      {addingProduct && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm max-h-[90vh] overflow-y-auto">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-accent">Add Product to Store</h3>
                <button onClick={() => setAddingProduct(false)}><X className="w-4 h-4" /></button>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Master Product</label>
                <select value={newItem.product_id} onChange={e => setNewItem(f=>({...f,product_id:e.target.value}))} className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-transparent">
                  <option value="">Select product…</option>
                  {masterProducts.filter(p => !storeProducts.find(sp => sp.product_id === p.id)).map(p => (
                    <option key={p.id} value={p.id}>{p.name} — AED {p.price}</option>
                  ))}
                </select>
              </div>
              {[['regular_price','Selling Price (AED)'],['stock_quantity','Initial Stock']].map(([k,l]) => (
                <div key={k}>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">{l}</label>
                  <Input type="number" value={newItem[k]||''} onChange={e => setNewItem(f=>({...f,[k]:e.target.value}))} className="rounded-xl h-9" />
                </div>
              ))}
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={newItem.in_stock} onChange={e => setNewItem(f=>({...f,in_stock:e.target.checked}))} />
                In Stock
              </label>
              <div className="flex gap-2">
                <Button onClick={addProduct} disabled={saving} className="flex-1 rounded-xl">{saving ? 'Adding…' : 'Add to Store'}</Button>
                <Button variant="outline" onClick={() => setAddingProduct(false)} className="rounded-xl">Cancel</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}