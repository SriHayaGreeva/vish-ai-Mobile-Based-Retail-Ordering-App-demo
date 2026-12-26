import React, { useState, useEffect } from 'react';
import { Truck, DollarSign, Calendar, Globe, Heart, LogOut, Check, AlertTriangle } from 'lucide-react';
import ChangeContactOTP from '@/components/profile/ChangeContactOTP';
import DeleteAccountModal from '@/components/customer/DeleteAccountModal';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { base44 } from '@/api/base44Client';

const DELIVERY_PARTNERS = [
  { id: 'Talabat', label: 'Talabat', emoji: '🟠', desc: 'Fast delivery, widest coverage' },
  { id: 'Noon', label: 'Noon', emoji: '🟡', desc: 'Great deals, Noon points' },
  { id: 'Careem', label: 'Careem', emoji: '🟢', desc: 'Reliable, Careem Pay rewards' },
];

const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit / Debit Card', emoji: '💳' },
  { id: 'apple_pay', label: 'Apple Pay', emoji: '🍎' },
  { id: 'google_pay', label: 'Google Pay', emoji: '🔵' },
  { id: 'cash', label: 'Cash on Delivery', emoji: '💵' },
];

const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'ar', name: 'العربية', flag: '🇦🇪' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ml', name: 'മലയാളം', flag: '🇮🇳' },
  { code: 'tl', name: 'Tagalog', flag: '🇵🇭' },
];

const DIETARY_OPTIONS = [
  { id: 'halal', label: 'Halal', emoji: '✅' },
  { id: 'no_pork', label: 'No Pork', emoji: '🚫' },
  { id: 'vegetarian', label: 'Vegetarian', emoji: '🥦' },
  { id: 'vegan', label: 'Vegan', emoji: '🌱' },
  { id: 'gluten_free', label: 'Gluten Free', emoji: '🌾' },
  { id: 'dairy_free', label: 'Dairy Free', emoji: '🥛' },
];

export default function CustomerSettings({ user, onUpdate }) {
  const [partner, setPartner] = useState('Talabat');
  const [payment, setPayment] = useState('card');
  const [lang, setLang] = useState('en');
  const [dietary, setDietary] = useState(['halal']);
  const [weeklyBudget, setWeeklyBudget] = useState('');
  const [monthlyBudget, setMonthlyBudget] = useState('');
  const [perOrderLimit, setPerOrderLimit] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setPartner(user.preferred_delivery_partner || 'Talabat');
      setPayment(user.preferred_payment || 'card');
      setLang(user.vish_lang || 'en');
      setDietary(user.vish_dietary || ['halal']);
      setWeeklyBudget(user.weekly_budget?.toString() || '');
      setMonthlyBudget(user.monthly_budget?.toString() || '');
      setPerOrderLimit(user.per_order_limit?.toString() || '');
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({
        preferred_delivery_partner: partner,
        preferred_payment: payment,
        vish_lang: lang,
        vish_dietary: dietary,
        weekly_budget: weeklyBudget ? parseFloat(weeklyBudget) : null,
        monthly_budget: monthlyBudget ? parseFloat(monthlyBudget) : null,
        per_order_limit: perOrderLimit ? parseFloat(perOrderLimit) : null,
      });
      setSaved(true);
      onUpdate?.();
      setTimeout(() => setSaved(false), 2500);
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const toggleDiet = (id) => {
    setDietary(prev => prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]);
  };

  return (
    <div className="p-4 space-y-4 pb-8">
      <h1 className="font-display font-bold text-xl text-accent">My Settings</h1>

      {/* Delivery Partner */}
      <Card className="border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Truck className="w-4 h-4 text-primary" />
            <h3 className="font-heading font-semibold text-accent text-sm">Preferred Delivery Partner</h3>
          </div>
          <div className="space-y-2">
            {DELIVERY_PARTNERS.map(p => (
              <button key={p.id} onClick={() => setPartner(p.id)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl border-2 text-left transition-all ${partner === p.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}>
                <span className="text-xl">{p.emoji}</span>
                <div className="flex-1">
                  <p className={`text-sm font-semibold ${partner === p.id ? 'text-primary' : 'text-accent'}`}>{p.label}</p>
                  <p className="text-xs text-muted-foreground">{p.desc}</p>
                </div>
                {partner === p.id && <Check className="w-4 h-4 text-primary flex-shrink-0" />}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card className="border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <DollarSign className="w-4 h-4 text-primary" />
            <h3 className="font-heading font-semibold text-accent text-sm">Payment Method</h3>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {PAYMENT_METHODS.map(pm => (
              <button key={pm.id} onClick={() => setPayment(pm.id)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-left transition-all ${payment === pm.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}>
                <span>{pm.emoji}</span>
                <span className={`text-xs font-medium ${payment === pm.id ? 'text-primary' : 'text-accent'}`}>{pm.label}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Budget Settings */}
      <Card className="border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-4 h-4 text-primary" />
            <h3 className="font-heading font-semibold text-accent text-sm">Budget & Spend Limits</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-3">Set limits to control your grocery spending. VISH will alert you when exceeded.</p>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Weekly Budget (AED)</label>
              <Input type="number" placeholder="e.g. 200" value={weeklyBudget} onChange={e => setWeeklyBudget(e.target.value)} className="rounded-xl h-9 text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Monthly Budget (AED)</label>
              <Input type="number" placeholder="e.g. 800" value={monthlyBudget} onChange={e => setMonthlyBudget(e.target.value)} className="rounded-xl h-9 text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Per-Order Limit (AED)</label>
              <Input type="number" placeholder="e.g. 300" value={perOrderLimit} onChange={e => setPerOrderLimit(e.target.value)} className="rounded-xl h-9 text-sm" />
              <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-amber-500" /> You'll be alerted if any single order exceeds this
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Language */}
      <Card className="border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Globe className="w-4 h-4 text-primary" />
            <h3 className="font-heading font-semibold text-accent text-sm">Language</h3>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGES.map(l => (
              <button key={l.code} onClick={() => setLang(l.code)}
                className={`flex flex-col items-center gap-1 py-2 rounded-xl border-2 text-xs font-medium transition-all ${lang === l.code ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                <span className="text-lg">{l.flag}</span>
                <span>{l.name}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Dietary */}
      <Card className="border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Heart className="w-4 h-4 text-primary" />
            <h3 className="font-heading font-semibold text-accent text-sm">Dietary Preferences</h3>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {DIETARY_OPTIONS.map(opt => (
              <button key={opt.id} onClick={() => toggleDiet(opt.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-xs font-medium transition-all ${dietary.includes(opt.id) ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : 'border-border text-muted-foreground hover:border-emerald-200'}`}>
                <span>{opt.emoji}</span> {opt.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Change Email / Mobile with OTP */}
      <ChangeContactOTP
        currentEmail={user?.email || ''}
        currentMobile={user?.mobile || ''}
        onSaved={onUpdate}
      />

      {/* Save */}
      <Button onClick={handleSave} disabled={saving} className="w-full rounded-xl shadow-lg shadow-primary/20">
        {saving ? 'Saving…' : saved ? '✅ Saved!' : 'Save Settings'}
      </Button>

      {/* Logout */}
      <Button variant="outline" className="w-full rounded-xl text-destructive border-destructive/20 hover:bg-destructive/5"
        onClick={() => base44.auth.logout()}>
        <LogOut className="w-4 h-4 mr-2" /> Sign Out
      </Button>

      {/* Delete Account (Google Play policy) */}
      <DeleteAccountModal />
    </div>
  );
}