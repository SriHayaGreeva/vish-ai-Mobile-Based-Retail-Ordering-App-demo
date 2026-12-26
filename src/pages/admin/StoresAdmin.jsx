import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, MapPin, Phone, User, X, Store, Copy } from 'lucide-react';

const EMIRATES = ['Abu Dhabi','Dubai','Sharjah','Ajman','Umm Al Quwain','Ras Al Khaimah','Fujairah'];
const EMPTY = { name:'', code:'', area:'', emirate:'Dubai', address:'', lat:'', lng:'', phone:'', manager_name:'', is_active:true, opening_hours:'8am – 11pm', delivery_radius_km:5 };

export default function StoresAdmin() {
  const [stores, setStores] = useState([]);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [activeStore, setActiveStore] = useState(null); // for role assignment
  const [roleForm, setRoleForm] = useState({ user_id:'', user_email:'', store_role:'store_staff' });
  const [dupForm, setDupForm] = useState(null);
  const [duplicating, setDuplicating] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [s, u, r] = await Promise.all([
      base44.entities.Store.list(),
      base44.entities.User.list(),
      base44.entities.UserStoreRole.list(),
    ]);
    setStores(s); setUsers(u); setRoles(r);
  };

  const save = async () => {
    setSaving(true);
    const data = { ...form, lat: parseFloat(form.lat)||0, lng: parseFloat(form.lng)||0, delivery_radius_km: parseFloat(form.delivery_radius_km)||5 };
    if (form.id) await base44.entities.Store.update(form.id, data);
    else await base44.entities.Store.create(data);
    await load();
    setForm(null);
    setSaving(false);
  };

  const del = async (id) => {
    if (!confirm('Delete this store?')) return;
    await base44.entities.Store.delete(id);
    setStores(s => s.filter(x => x.id !== id));
  };

  const assignRole = async () => {
    if (!roleForm.user_id || !activeStore) return;
    const user = users.find(u => u.id === roleForm.user_id);
    await base44.entities.UserStoreRole.create({
      user_id: roleForm.user_id,
      user_name: user?.full_name || '',
      user_email: user?.email || '',
      store_id: activeStore.id,
      store_name: activeStore.name,
      store_role: roleForm.store_role,
      is_active: true,
    });
    await load();
    setRoleForm({ user_id:'', user_email:'', store_role:'store_staff' });
  };

  const removeRole = async (id) => {
    await base44.entities.UserStoreRole.delete(id);
    setRoles(r => r.filter(x => x.id !== id));
  };

  const storeRoles = activeStore ? roles.filter(r => r.store_id === activeStore.id) : [];

  const duplicateStore = async () => {
    if (!dupForm?.name || !dupForm?.code) return;
    setDuplicating(true);
    try {
      const source = stores.find(s => s.name?.toLowerCase() === 'vishannap' || s.code?.toLowerCase() === 'vsnp');
      if (!source) { alert('VISHANNAP store not found'); setDuplicating(false); return; }
      const newStore = await base44.entities.Store.create({
        name: dupForm.name,
        code: dupForm.code.toUpperCase(),
        area: source.area,
        emirate: dupForm.emirate || source.emirate,
        address: source.address,
        lat: source.lat,
        lng: source.lng,
        phone: source.phone,
        manager_name: source.manager_name,
        manager_id: source.manager_id,
        is_active: true,
        opening_hours: source.opening_hours,
        delivery_radius_km: source.delivery_radius_km || 5,
        image_url: source.image_url,
      });
      const products = await base44.entities.StoreProduct.filter({ store_id: source.id });
      if (products.length > 0) {
        await base44.entities.StoreProduct.bulkCreate(products.map(p => ({
          store_id: newStore.id,
          store_name: newStore.name,
          store_code: newStore.code,
          product_id: p.product_id,
          product_name: p.product_name,
          brand: p.brand,
          product_category: p.product_category,
          barcode: p.barcode,
          internal_item_id: p.internal_item_id,
          category_code: p.category_code,
          uom: p.uom,
          sku: p.sku,
          price_type: p.price_type,
          regular_price: p.regular_price,
          promo_price: p.promo_price,
          promo_label: p.promo_label,
          promo_start: p.promo_start,
          promo_end: p.promo_end,
          valid_from: p.valid_from,
          valid_to: p.valid_to,
          stock_quantity: p.stock_quantity,
          in_stock: p.in_stock,
          is_active: p.is_active,
        })));
      }
      await load();
      setDupForm(null);
    } catch (e) { console.error(e); alert('Failed: ' + e.message); }
    setDuplicating(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-heading font-bold text-accent text-lg">Stores ({stores.length})</h2>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setDupForm({ name:'', code:'', emirate:'Dubai' })} className="rounded-xl">
            <Copy className="w-4 h-4 mr-1" /> Duplicate VISHANNAP
          </Button>
          <Button size="sm" onClick={() => setForm(EMPTY)} className="rounded-xl">
            <Plus className="w-4 h-4 mr-1" /> Add Store
          </Button>
        </div>
      </div>

      {/* Store form modal */}
      {form && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-heading font-bold text-accent">{form.id ? 'Edit Store' : 'New Store'}</h3>
                <button onClick={() => setForm(null)}><X className="w-5 h-5" /></button>
              </div>
              {[['name','Store Name'],['code','Store Code (e.g. DXB-001)'],['area','Area / Neighbourhood'],['address','Full Address'],['phone','Phone'],['manager_name','Manager Name'],['opening_hours','Opening Hours'],['delivery_radius_km','Delivery Radius (km)'],['lat','Latitude'],['lng','Longitude']].map(([k,l]) => (
                <div key={k}>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">{l}</label>
                  <Input value={form[k]||''} onChange={e => setForm(f=>({...f,[k]:e.target.value}))} className="rounded-xl h-9" />
                </div>
              ))}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Emirate</label>
                <select value={form.emirate} onChange={e => setForm(f=>({...f,emirate:e.target.value}))} className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-transparent">
                  {EMIRATES.map(e => <option key={e}>{e}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form.is_active} onChange={e => setForm(f=>({...f,is_active:e.target.checked}))} className="rounded" />
                Active
              </label>
              <div className="flex gap-2 pt-2">
                <Button onClick={save} disabled={saving} className="flex-1 rounded-xl">{saving ? 'Saving…' : 'Save Store'}</Button>
                <Button variant="outline" onClick={() => setForm(null)} className="rounded-xl">Cancel</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Role assignment panel */}
      {activeStore && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <Card className="w-full max-w-md max-h-[85vh] overflow-y-auto">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-heading font-bold text-accent">Staff — {activeStore.name}</h3>
                <button onClick={() => setActiveStore(null)}><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-2 mb-3">
                {storeRoles.length === 0 && <p className="text-xs text-muted-foreground">No staff assigned yet.</p>}
                {storeRoles.map(r => (
                  <div key={r.id} className="flex items-center justify-between bg-secondary/40 rounded-xl px-3 py-2">
                    <div>
                      <p className="text-xs font-semibold text-accent">{r.user_name || r.user_email}</p>
                      <Badge variant="outline" className="text-[10px] mt-0.5">{r.store_role.replace('_',' ')}</Badge>
                    </div>
                    <button onClick={() => removeRole(r.id)} className="text-red-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
              <div className="border-t pt-3 space-y-2">
                <p className="text-xs font-bold text-muted-foreground uppercase">Assign User</p>
                <select value={roleForm.user_id} onChange={e => setRoleForm(f=>({...f,user_id:e.target.value}))} className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-transparent">
                  <option value="">Select user…</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.full_name || u.email}</option>)}
                </select>
                <select value={roleForm.store_role} onChange={e => setRoleForm(f=>({...f,store_role:e.target.value}))} className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-transparent">
                  <option value="store_manager">Store Manager</option>
                  <option value="store_staff">Store Staff</option>
                </select>
                <Button onClick={assignRole} size="sm" className="w-full rounded-xl">Assign</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Duplicate store modal */}
      {dupForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-heading font-bold text-accent">Duplicate VISHANNAP</h3>
                <button onClick={() => setDupForm(null)}><X className="w-5 h-5" /></button>
              </div>
              <p className="text-xs text-muted-foreground">Creates a new store with the same settings and copies all products from VISHANNAP.</p>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">New Store Name</label>
                <Input value={dupForm.name} onChange={e => setDupForm(f=>({...f,name:e.target.value}))} placeholder="e.g. WZONE" className="rounded-xl h-9" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Store Code</label>
                <Input value={dupForm.code} onChange={e => setDupForm(f=>({...f,code:e.target.value}))} placeholder="e.g. WZON" className="rounded-xl h-9" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Emirate</label>
                <select value={dupForm.emirate} onChange={e => setDupForm(f=>({...f,emirate:e.target.value}))} className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-transparent">
                  {EMIRATES.map(e => <option key={e}>{e}</option>)}
                </select>
              </div>
              <Button onClick={duplicateStore} disabled={duplicating || !dupForm.name || !dupForm.code} className="w-full rounded-xl">
                {duplicating ? 'Duplicating…' : <><Copy className="w-4 h-4 mr-1" /> Create Copy</>}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Store list */}
      <div className="grid gap-3 sm:grid-cols-2">
        {stores.map(s => (
          <Card key={s.id} className={`border-border/50 ${!s.is_active ? 'opacity-60' : ''}`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center"><Store className="w-4 h-4 text-primary" /></div>
                  <div>
                    <p className="font-heading font-bold text-accent text-sm">{s.name}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">{s.code}</p>
                  </div>
                </div>
                <Badge variant={s.is_active ? 'default' : 'secondary'} className="text-[10px] rounded-lg">{s.is_active ? 'Active' : 'Inactive'}</Badge>
              </div>
              <div className="space-y-1 mb-3">
                <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{s.area}, {s.emirate}</p>
                {s.phone && <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" />{s.phone}</p>}
                {s.manager_name && <p className="text-xs text-muted-foreground flex items-center gap-1"><User className="w-3 h-3" />{s.manager_name}</p>}
                <p className="text-xs text-muted-foreground">Delivery radius: {s.delivery_radius_km || 5}km</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setForm({...s, lat: s.lat||'', lng: s.lng||''})} className="flex-1 rounded-xl text-xs h-7">
                  <Pencil className="w-3 h-3 mr-1" /> Edit
                </Button>
                <Button size="sm" variant="outline" onClick={() => setActiveStore(s)} className="flex-1 rounded-xl text-xs h-7">
                  <User className="w-3 h-3 mr-1" /> Staff
                </Button>
                <Button size="sm" variant="outline" onClick={() => del(s.id)} className="rounded-xl text-xs h-7 text-red-500 hover:text-red-600 hover:bg-red-50">
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {stores.length === 0 && <p className="text-sm text-muted-foreground col-span-2 py-8 text-center">No stores yet. Add your first store.</p>}
      </div>
    </div>
  );
}