import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Star, Plus, Minus, RefreshCw, TrendingUp } from 'lucide-react';

const TIER_COLORS = { bronze: 'bg-amber-100 text-amber-800', silver: 'bg-slate-100 text-slate-700', gold: 'bg-yellow-100 text-yellow-800', platinum: 'bg-purple-100 text-purple-800' };
const TIER_THRESHOLDS = { bronze: 0, silver: 500, gold: 2000, platinum: 5000 };

function getTier(points) {
  if (points >= 5000) return 'platinum';
  if (points >= 2000) return 'gold';
  if (points >= 500) return 'silver';
  return 'bronze';
}

export default function LoyaltyAdmin() {
  const [accounts, setAccounts] = useState([]);
  const [txns, setTxns] = useState([]);
  const [users, setUsers] = useState([]);
  const [adjustForm, setAdjustForm] = useState(null); // { account, points, desc, type }
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [view, setView] = useState('accounts'); // accounts | transactions

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [a, t, u] = await Promise.all([
      base44.entities.LoyaltyAccount.list('-points_balance'),
      base44.entities.LoyaltyTransaction.list('-created_date', 100),
      base44.entities.User.list(),
    ]);
    setAccounts(a); setTxns(t); setUsers(u);
  };

  const createAccount = async (user) => {
    const exists = accounts.find(a => a.customer_id === user.id);
    if (exists) return;
    await base44.entities.LoyaltyAccount.create({
      customer_id: user.id,
      customer_name: user.full_name || '',
      customer_email: user.email,
      tier: 'bronze',
      points_balance: 0,
      points_lifetime: 0,
      points_redeemed: 0,
    });
    await load();
  };

  const adjust = async () => {
    if (!adjustForm) return;
    setSaving(true);
    const pts = parseInt(adjustForm.points) || 0;
    const { account } = adjustForm;
    const newBalance = adjustForm.type === 'earn'
      ? account.points_balance + pts
      : Math.max(0, account.points_balance - pts);
    const newTier = getTier(adjustForm.type === 'earn' ? (account.points_lifetime + pts) : account.points_lifetime);
    await base44.entities.LoyaltyAccount.update(account.id, {
      points_balance: newBalance,
      points_lifetime: adjustForm.type === 'earn' ? account.points_lifetime + pts : account.points_lifetime,
      points_redeemed: adjustForm.type === 'redeem' ? (account.points_redeemed || 0) + pts : account.points_redeemed,
      tier: newTier,
      last_transaction_date: new Date().toISOString().slice(0, 10),
    });
    await base44.entities.LoyaltyTransaction.create({
      customer_id: account.customer_id,
      customer_name: account.customer_name,
      type: adjustForm.type,
      points: pts,
      description: adjustForm.desc || `Manual ${adjustForm.type} by admin`,
      balance_after: newBalance,
    });
    await load();
    setAdjustForm(null);
    setSaving(false);
  };

  const accountedUserIds = new Set(accounts.map(a => a.customer_id));
  const unenrolled = users.filter(u => !accountedUserIds.has(u.id));
  const filtered = accounts.filter(a =>
    !search || a.customer_name?.toLowerCase().includes(search.toLowerCase()) || a.customer_email?.toLowerCase().includes(search.toLowerCase())
  );

  const totalPoints = accounts.reduce((s, a) => s + (a.points_balance || 0), 0);
  const tierCounts = accounts.reduce((acc, a) => { acc[a.tier] = (acc[a.tier]||0)+1; return acc; }, {});

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-heading font-bold text-accent text-lg">Customer Loyalty</h2>
        <button onClick={load} className="p-2 rounded-xl border border-border hover:bg-secondary transition-colors"><RefreshCw className="w-4 h-4 text-muted-foreground" /></button>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-border/50"><CardContent className="p-3 text-center">
          <p className="text-xl font-display font-bold text-accent">{accounts.length}</p>
          <p className="text-xs text-muted-foreground">Enrolled</p>
        </CardContent></Card>
        <Card className="border-border/50"><CardContent className="p-3 text-center">
          <p className="text-xl font-display font-bold text-primary">{totalPoints.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Total Points</p>
        </CardContent></Card>
        {Object.entries(TIER_COLORS).map(([tier, cls]) => (
          <Card key={tier} className="border-border/50"><CardContent className="p-3 text-center">
            <Badge className={`${cls} text-xs mb-1 capitalize`}>{tier}</Badge>
            <p className="text-xl font-display font-bold text-accent">{tierCounts[tier]||0}</p>
          </CardContent></Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {['accounts','transactions'].map(v => (
          <button key={v} onClick={() => setView(v)} className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all capitalize ${view===v ? 'bg-primary text-white border-primary' : 'bg-white border-border text-muted-foreground'}`}>{v}</button>
        ))}
      </div>

      {view === 'accounts' && (
        <>
          <Input placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)} className="rounded-xl h-9" />

          {/* Enrol unenrolled users */}
          {unenrolled.length > 0 && (
            <Card className="border-dashed border-primary/30 bg-primary/5">
              <CardContent className="p-3">
                <p className="text-xs font-bold text-muted-foreground mb-2">Not yet enrolled ({unenrolled.length})</p>
                <div className="flex flex-wrap gap-2">
                  {unenrolled.map(u => (
                    <button key={u.id} onClick={() => createAccount(u)} className="text-xs px-2.5 py-1 bg-white border border-primary/30 rounded-lg text-primary hover:bg-primary/10 transition-colors">
                      + {u.full_name || u.email}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-2">
            {filtered.map(a => (
              <Card key={a.id} className="border-border/50">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-sm flex-shrink-0">
                    {(a.customer_name || a.customer_email || '?')[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-heading font-semibold text-accent text-sm">{a.customer_name || a.customer_email}</p>
                      <Badge className={`${TIER_COLORS[a.tier]} text-[10px] capitalize rounded-lg`}>{a.tier}</Badge>
                    </div>
                    <div className="flex gap-3 text-xs text-muted-foreground mt-0.5 flex-wrap">
                      <span className="font-bold text-primary"><Star className="w-3 h-3 inline mr-0.5" />{(a.points_balance||0).toLocaleString()} pts</span>
                      <span>Lifetime: {(a.points_lifetime||0).toLocaleString()}</span>
                      <span>Redeemed: {(a.points_redeemed||0).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button onClick={() => setAdjustForm({ account:a, points:'', desc:'', type:'earn' })} className="flex items-center gap-1 text-xs px-2 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors">
                      <Plus className="w-3 h-3" /> Add
                    </button>
                    <button onClick={() => setAdjustForm({ account:a, points:'', desc:'', type:'redeem' })} className="flex items-center gap-1 text-xs px-2 py-1 bg-red-50 border border-red-200 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
                      <Minus className="w-3 h-3" /> Deduct
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {filtered.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No loyalty accounts.</p>}
          </div>
        </>
      )}

      {view === 'transactions' && (
        <div className="space-y-2">
          {txns.map(t => (
            <Card key={t.id} className="border-border/50">
              <CardContent className="p-3 flex items-center gap-3">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${t.type==='earn' ? 'bg-emerald-50' : t.type==='redeem' ? 'bg-red-50' : 'bg-amber-50'}`}>
                  <TrendingUp className={`w-4 h-4 ${t.type==='earn' ? 'text-emerald-600' : t.type==='redeem' ? 'text-red-500' : 'text-amber-600'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-accent">{t.customer_name}</p>
                  <p className="text-[10px] text-muted-foreground">{t.description}</p>
                </div>
                <div className="text-right text-xs">
                  <p className={`font-bold ${t.type==='earn' ? 'text-emerald-600' : 'text-red-500'}`}>{t.type==='earn' ? '+' : '-'}{t.points} pts</p>
                  <p className="text-[10px] text-muted-foreground">{t.created_date?.slice(0,10)}</p>
                </div>
              </CardContent>
            </Card>
          ))}
          {txns.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No transactions yet.</p>}
        </div>
      )}

      {/* Adjust modal */}
      {adjustForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm">
            <CardContent className="p-5 space-y-3">
              <h3 className="font-heading font-bold text-accent">{adjustForm.type === 'earn' ? 'Add' : 'Deduct'} Points — {adjustForm.account.customer_name}</h3>
              <p className="text-xs text-muted-foreground">Current balance: <strong>{adjustForm.account.points_balance}</strong> pts</p>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Points</label>
                <Input type="number" value={adjustForm.points} onChange={e => setAdjustForm(f=>({...f,points:e.target.value}))} className="rounded-xl h-9" placeholder="e.g. 100" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Reason / Note</label>
                <Input value={adjustForm.desc} onChange={e => setAdjustForm(f=>({...f,desc:e.target.value}))} className="rounded-xl h-9" placeholder="e.g. Welcome bonus" />
              </div>
              <div className="flex gap-2">
                <Button onClick={adjust} disabled={saving} className={`flex-1 rounded-xl ${adjustForm.type==='redeem' ? 'bg-red-500 hover:bg-red-600' : ''}`}>{saving ? 'Saving…' : 'Confirm'}</Button>
                <Button variant="outline" onClick={() => setAdjustForm(null)} className="rounded-xl">Cancel</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}