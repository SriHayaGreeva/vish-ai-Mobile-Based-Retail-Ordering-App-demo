import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, X, Tag, Calendar, Users } from 'lucide-react';

const PROMO_TYPES = [
  { value: 'percentage_discount', label: '% Discount' },
  { value: 'fixed_discount', label: 'Fixed AED Off' },
  { value: 'free_delivery', label: 'Free Delivery' },
  { value: 'buy_x_get_y', label: 'Buy X Get Y' },
  { value: 'cashback_points', label: 'Cashback Points' },
];

const TARGETS = [
  { value: 'all_customers', label: 'All Customers' },
  { value: 'specific_customers', label: 'Specific Customers' },
  { value: 'vip_only', label: 'VIP / Platinum Only' },
  { value: 'new_customers', label: 'New Customers' },
];

const EMPTY = { title:'', description:'', promo_type:'percentage_discount', discount_value:'', min_order_value:'', target:'all_customers', promo_code:'', start_date:'', end_date:'', usage_limit:'', is_active:true };

const TYPE_COLORS = { percentage_discount:'bg-orange-100 text-orange-700', fixed_discount:'bg-blue-100 text-blue-700', free_delivery:'bg-emerald-100 text-emerald-700', buy_x_get_y:'bg-purple-100 text-purple-700', cashback_points:'bg-amber-100 text-amber-700' };

export default function PromotionsAdmin() {
  const [promos, setPromos] = useState([]);
  const [stores, setStores] = useState([]);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [p, s] = await Promise.all([
      base44.entities.CustomerPromotion.list('-created_date'),
      base44.entities.Store.list(),
    ]);
    setPromos(p); setStores(s);
  };

  const save = async () => {
    setSaving(true);
    const data = {
      ...form,
      discount_value: parseFloat(form.discount_value)||0,
      min_order_value: parseFloat(form.min_order_value)||0,
      usage_limit: form.usage_limit ? parseInt(form.usage_limit) : null,
    };
    if (form.id) await base44.entities.CustomerPromotion.update(form.id, data);
    else await base44.entities.CustomerPromotion.create(data);
    await load();
    setForm(null);
    setSaving(false);
  };

  const del = async (id) => {
    if (!confirm('Delete this promotion?')) return;
    await base44.entities.CustomerPromotion.delete(id);
    setPromos(p => p.filter(x => x.id !== id));
  };

  const toggle = async (promo) => {
    await base44.entities.CustomerPromotion.update(promo.id, { is_active: !promo.is_active });
    setPromos(p => p.map(x => x.id === promo.id ? { ...x, is_active: !x.is_active } : x));
  };

  const today = new Date().toISOString().slice(0, 10);
  const filtered = filter === 'all' ? promos : filter === 'active' ? promos.filter(p => p.is_active && p.end_date >= today) : promos.filter(p => !p.is_active || p.end_date < today);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-heading font-bold text-accent text-lg">Promotions ({promos.length})</h2>
        <Button size="sm" onClick={() => setForm(EMPTY)} className="rounded-xl"><Plus className="w-4 h-4 mr-1" /> New Promo</Button>
      </div>

      <div className="flex gap-2">
        {['all','active','expired'].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${filter===f ? 'bg-primary text-white border-primary' : 'bg-white border-border text-muted-foreground'}`}>
            {f.charAt(0).toUpperCase()+f.slice(1)}
          </button>
        ))}
      </div>

      {/* Form modal */}
      {form && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-accent">{form.id ? 'Edit Promotion' : 'New Promotion'}</h3>
                <button onClick={() => setForm(null)}><X className="w-5 h-5" /></button>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Title</label>
                <Input value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} className="rounded-xl h-9" placeholder="e.g. Ramadan Special 20% Off" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Description</label>
                <Input value={form.description||''} onChange={e => setForm(f=>({...f,description:e.target.value}))} className="rounded-xl h-9" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Promo Type</label>
                  <select value={form.promo_type} onChange={e => setForm(f=>({...f,promo_type:e.target.value}))} className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-transparent">
                    {PROMO_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Discount Value</label>
                  <Input type="number" value={form.discount_value||''} onChange={e => setForm(f=>({...f,discount_value:e.target.value}))} className="rounded-xl h-9" placeholder="e.g. 20" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Min Order (AED)</label>
                  <Input type="number" value={form.min_order_value||''} onChange={e => setForm(f=>({...f,min_order_value:e.target.value}))} className="rounded-xl h-9" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Promo Code</label>
                  <Input value={form.promo_code||''} onChange={e => setForm(f=>({...f,promo_code:e.target.value}))} className="rounded-xl h-9" placeholder="SAVE20" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Start Date</label>
                  <Input type="date" value={form.start_date||''} onChange={e => setForm(f=>({...f,start_date:e.target.value}))} className="rounded-xl h-9" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">End Date</label>
                  <Input type="date" value={form.end_date||''} onChange={e => setForm(f=>({...f,end_date:e.target.value}))} className="rounded-xl h-9" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Target Audience</label>
                  <select value={form.target} onChange={e => setForm(f=>({...f,target:e.target.value}))} className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-transparent">
                    {TARGETS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Usage Limit</label>
                  <Input type="number" value={form.usage_limit||''} onChange={e => setForm(f=>({...f,usage_limit:e.target.value}))} className="rounded-xl h-9" placeholder="Unlimited" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form.is_active} onChange={e => setForm(f=>({...f,is_active:e.target.checked}))} />
                Active
              </label>
              <div className="flex gap-2 pt-2">
                <Button onClick={save} disabled={saving} className="flex-1 rounded-xl">{saving ? 'Saving…' : 'Save'}</Button>
                <Button variant="outline" onClick={() => setForm(null)} className="rounded-xl">Cancel</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map(promo => {
          const expired = promo.end_date < today;
          return (
            <Card key={promo.id} className={`border-border/50 ${!promo.is_active || expired ? 'opacity-70' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="font-heading font-bold text-accent text-sm">{promo.title}</p>
                      <Badge className={`text-[10px] rounded-lg ${TYPE_COLORS[promo.promo_type]}`}>{PROMO_TYPES.find(t=>t.value===promo.promo_type)?.label}</Badge>
                      {promo.promo_code && <Badge variant="outline" className="text-[10px] font-mono rounded-lg">{promo.promo_code}</Badge>}
                      {expired && <Badge className="text-[10px] bg-red-100 text-red-700 rounded-lg">Expired</Badge>}
                      {!promo.is_active && !expired && <Badge className="text-[10px] bg-gray-100 text-gray-600 rounded-lg">Paused</Badge>}
                    </div>
                    {promo.description && <p className="text-xs text-muted-foreground mb-1">{promo.description}</p>}
                    <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1"><Tag className="w-3 h-3" />Value: {promo.discount_value || '—'}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{promo.start_date} → {promo.end_date}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{TARGETS.find(t=>t.value===promo.target)?.label}</span>
                      {promo.usage_limit && <span>Used: {promo.usage_count||0}/{promo.usage_limit}</span>}
                    </div>
                  </div>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button onClick={() => toggle(promo)} className={`text-xs px-2 py-1 rounded-lg border font-medium transition-colors ${promo.is_active ? 'border-amber-300 text-amber-700 bg-amber-50 hover:bg-amber-100' : 'border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'}`}>
                      {promo.is_active ? 'Pause' : 'Enable'}
                    </button>
                    <button onClick={() => setForm({...promo})} className="p-1.5 rounded-lg border border-border hover:bg-secondary transition-colors"><Pencil className="w-3.5 h-3.5 text-muted-foreground" /></button>
                    <button onClick={() => del(promo.id)} className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 transition-colors"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filtered.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No promotions found.</p>}
      </div>
    </div>
  );
}