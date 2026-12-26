import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Plus, Trash2 } from 'lucide-react';
import AamadmiLogo from '../../AamadmiLogo';

const WZ_RED = '#E31D2B';
const WZ_GREEN = '#8DC63F';
const WZ_BLACK = '#000000';

const emptyKpi = () => ({ name: '', unit: '', target_value: '', current_value: '', direction: 'increase' });

export default function GoalForm({ goal, onSave, onClose }) {
  const [form, setForm] = useState(goal ? { ...goal } : {
    title: '', description: '', owner_name: '', period: '', status: 'on_track', kpis: [emptyKpi()],
  });
  const [saving, setSaving] = useState(false);

  const setKpi = (i, key, val) => setForm(f => ({
    ...f, kpis: f.kpis.map((k, idx) => idx === i ? { ...k, [key]: val } : k),
  }));

  const save = async () => {
    if (!form.title) return;
    setSaving(true);
    const payload = {
      title: form.title,
      description: form.description || '',
      owner_name: form.owner_name || '',
      period: form.period || '',
      status: form.status,
      kpis: form.kpis.filter(k => k.name).map(k => ({
        name: k.name,
        unit: k.unit || '',
        target_value: parseFloat(k.target_value) || 0,
        current_value: parseFloat(k.current_value) || 0,
        direction: k.direction || 'increase',
      })),
    };
    await onSave(payload);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto" style={{ borderColor: `${WZ_GREEN}40` }}>
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center justify-between" style={{ background: WZ_BLACK, margin: '-20px -20px 12px -20px', padding: '12px 20px', borderRadius: '11px 11px 0 0' }}>
            <div className="flex items-center gap-2">
              <AamadmiLogo className="h-6 w-auto" />
              <h3 className="font-heading font-bold text-white">{goal ? 'Edit Goal' : 'New Goal'}</h3>
            </div>
            <button onClick={onClose}><X className="w-4 h-4 text-white/70" /></button>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Goal Title *</label>
            <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="rounded-xl h-9" placeholder="e.g. Grow customer retention" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Description</label>
            <Input value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="rounded-xl h-9" placeholder="What does success look like?" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Owner / Team</label>
              <Input value={form.owner_name || ''} onChange={e => setForm(f => ({ ...f, owner_name: e.target.value }))} className="rounded-xl h-9" placeholder="e.g. Operations" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Period</label>
              <Input value={form.period || ''} onChange={e => setForm(f => ({ ...f, period: e.target.value }))} className="rounded-xl h-9" placeholder="e.g. Q3 2026" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Status</label>
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-transparent">
              <option value="on_track">On Track</option>
              <option value="at_risk">At Risk</option>
              <option value="off_track">Off Track</option>
              <option value="achieved">Achieved</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="border-t pt-3">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-muted-foreground">KPIs (Key Performance Indicators)</p>
              <Button size="sm" variant="outline" onClick={() => setForm(f => ({ ...f, kpis: [...f.kpis, emptyKpi()] }))} className="rounded-xl h-7 text-xs" style={{ borderColor: WZ_GREEN, color: WZ_GREEN }}>
                <Plus className="w-3 h-3" /> Add KPI
              </Button>
            </div>
            <div className="space-y-3">
              {form.kpis.map((k, i) => (
                <div key={i} className="bg-secondary/50 rounded-xl p-3 space-y-2" style={{ borderLeft: `3px solid ${WZ_RED}` }}>
                  <div className="flex gap-2">
                    <Input value={k.name} onChange={e => setKpi(i, 'name', e.target.value)} className="rounded-xl h-8 text-sm" placeholder="KPI name e.g. Repeat purchase rate" />
                    <button onClick={() => setForm(f => ({ ...f, kpis: f.kpis.filter((_, idx) => idx !== i) }))} className="text-red-500 shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <Input type="number" value={k.current_value} onChange={e => setKpi(i, 'current_value', e.target.value)} className="rounded-xl h-8 text-sm" placeholder="Current" />
                    <Input type="number" value={k.target_value} onChange={e => setKpi(i, 'target_value', e.target.value)} className="rounded-xl h-8 text-sm" placeholder="Target" />
                    <Input value={k.unit} onChange={e => setKpi(i, 'unit', e.target.value)} className="rounded-xl h-8 text-sm" placeholder="Unit (%, AED)" />
                    <select value={k.direction} onChange={e => setKpi(i, 'direction', e.target.value)} className="border border-input rounded-xl px-2 text-xs bg-transparent h-8">
                      <option value="increase">↑ Increase</option>
                      <option value="decrease">↓ Decrease</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <Button onClick={save} disabled={saving || !form.title} className="flex-1 rounded-xl text-white font-semibold" style={{ background: WZ_GREEN, borderColor: WZ_GREEN }}>{saving ? 'Saving…' : 'Save Goal'}</Button>
            <Button variant="outline" onClick={onClose} className="rounded-xl">Cancel</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}