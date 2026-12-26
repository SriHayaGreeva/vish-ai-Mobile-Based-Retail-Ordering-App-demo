import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Coins, Gift, TrendingUp, Zap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

// Tier thresholds (lifetime AED spent)
const TIERS = [
  { id: 'bronze',   label: 'Bronze',   emoji: '🥉', min: 0,     max: 999,   color: 'text-amber-700',    bg: 'bg-amber-50',    border: 'border-amber-300',  gradient: 'from-amber-700 to-amber-500' },
  { id: 'silver',   label: 'Silver',   emoji: '🥈', min: 1000,  max: 4999,  color: 'text-slate-500',    bg: 'bg-slate-50',    border: 'border-slate-300',  gradient: 'from-slate-500 to-slate-400' },
  { id: 'gold',     label: 'Gold',     emoji: '🥇', min: 5000,  max: 14999, color: 'text-yellow-600',   bg: 'bg-yellow-50',   border: 'border-yellow-400', gradient: 'from-yellow-600 to-yellow-400' },
  { id: 'platinum', label: 'Platinum', emoji: '💎', min: 15000, max: 29999, color: 'text-blue-600',     bg: 'bg-blue-50',     border: 'border-blue-400',   gradient: 'from-blue-600 to-cyan-500' },
  { id: 'elite',    label: 'Elite',    emoji: '👑', min: 30000, max: null,  color: 'text-violet-600',   bg: 'bg-violet-50',   border: 'border-violet-400', gradient: 'from-violet-700 to-fuchsia-500' },
];

function getTier(lifetimeSpend) {
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (lifetimeSpend >= TIERS[i].min) return TIERS[i];
  }
  return TIERS[0];
}

function getNextTier(lifetimeSpend) {
  for (let i = 0; i < TIERS.length; i++) {
    if (TIERS[i].max !== null && lifetimeSpend < TIERS[i].max + 1) {
      return TIERS[i + 1] || null;
    }
  }
  return null;
}

// 0.5 VISH Coin per 10 AED spent
function coinsFromSpend(aed) {
  return Math.floor(aed / 10) * 0.5;
}

// 1 VISH Coin = 1 AED redemption value
const COIN_VALUE_AED = 1;

export default function CustomerLoyalty({ user, orders }) {
  const [loyaltyAccount, setLoyaltyAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);
  const [redeemCoins, setRedeemCoins] = useState('');
  const [redeemMsg, setRedeemMsg] = useState('');

  useEffect(() => {
    if (user?.id) loadLoyalty();
  }, [user]);

  const loadLoyalty = async () => {
    setLoading(true);
    try {
      const [accounts, txns] = await Promise.all([
        base44.entities.LoyaltyAccount.filter({ customer_id: user.id }),
        base44.entities.LoyaltyTransaction.filter({ customer_id: user.id }, '-created_date', 20),
      ]);

      let account = accounts[0];

      // Calculate lifetime spend from non-cancelled orders
      const lifetimeSpend = orders
        .filter(o => o.status !== 'cancelled')
        .reduce((s, o) => s + (o.total_amount || 0), 0);

      const earnedCoins = coinsFromSpend(lifetimeSpend);
      const tier = getTier(lifetimeSpend);

      if (!account) {
        // Auto-create account
        account = await base44.entities.LoyaltyAccount.create({
          customer_id: user.id,
          customer_name: user.full_name || user.email,
          customer_email: user.email,
          tier: tier.id,
          points_balance: earnedCoins,
          points_lifetime: earnedCoins,
          points_redeemed: 0,
        });
      } else {
        // Sync tier + coins from live order data
        const newBalance = Math.max(0, earnedCoins - (account.points_redeemed || 0));
        await base44.entities.LoyaltyAccount.update(account.id, {
          tier: tier.id,
          points_balance: newBalance,
          points_lifetime: earnedCoins,
        });
        account = { ...account, tier: tier.id, points_balance: newBalance, points_lifetime: earnedCoins };
      }

      setLoyaltyAccount(account);
      setTransactions(txns);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleRedeem = async () => {
    const coins = parseFloat(redeemCoins);
    if (!coins || coins <= 0 || coins > loyaltyAccount.points_balance) {
      setRedeemMsg('Enter a valid amount within your balance.');
      return;
    }
    setRedeeming(true);
    try {
      const newBalance = loyaltyAccount.points_balance - coins;
      const newRedeemed = (loyaltyAccount.points_redeemed || 0) + coins;
      await Promise.all([
        base44.entities.LoyaltyAccount.update(loyaltyAccount.id, {
          points_balance: newBalance,
          points_redeemed: newRedeemed,
        }),
        base44.entities.LoyaltyTransaction.create({
          customer_id: user.id,
          customer_name: user.full_name || user.email,
          type: 'redeem',
          points: -coins,
          description: `Redeemed ${coins} VISH Coins = AED ${(coins * COIN_VALUE_AED).toFixed(2)} credit`,
          balance_after: newBalance,
        }),
      ]);
      setLoyaltyAccount(prev => ({ ...prev, points_balance: newBalance, points_redeemed: newRedeemed }));
      setTransactions(prev => [{
        type: 'redeem', points: -coins,
        description: `Redeemed ${coins} VISH Coins`,
        balance_after: newBalance,
        created_date: new Date().toISOString(),
      }, ...prev]);
      setRedeemMsg(`✅ Redeemed! AED ${(coins * COIN_VALUE_AED).toFixed(2)} credit applied.`);
      setRedeemCoins('');
    } catch (e) { setRedeemMsg('Redemption failed. Try again.'); }
    setRedeeming(false);
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  if (!loyaltyAccount) return null;

  const lifetimeSpend = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.total_amount || 0), 0);
  const currentTier = getTier(lifetimeSpend);
  const nextTier = getNextTier(lifetimeSpend);
  const progressPct = nextTier
    ? Math.min(100, ((lifetimeSpend - currentTier.min) / (nextTier.min - currentTier.min)) * 100)
    : 100;

  return (
    <div className="p-4 space-y-4 pb-8">
      <h1 className="font-display font-bold text-xl text-accent">VISH Loyalty</h1>

      {/* Tier Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl bg-gradient-to-br ${currentTier.gradient} p-5 text-white shadow-lg`}
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">Your Status</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-3xl">{currentTier.emoji}</span>
              <p className="font-display font-bold text-2xl">{currentTier.label}</p>
            </div>
            <p className="text-white/80 text-xs mt-1">{user?.full_name || user?.email}</p>
          </div>
          <div className="text-right">
            <p className="text-white/70 text-xs">VISH Coins</p>
            <p className="font-display font-bold text-3xl">{loyaltyAccount.points_balance?.toFixed(1)}</p>
            <p className="text-white/70 text-[10px]">≈ AED {(loyaltyAccount.points_balance * COIN_VALUE_AED).toFixed(2)}</p>
          </div>
        </div>

        {/* Progress to next tier */}
        {nextTier ? (
          <div>
            <div className="flex justify-between text-[10px] text-white/70 mb-1">
              <span>AED {lifetimeSpend.toFixed(0)} spent</span>
              <span>{nextTier.emoji} {nextTier.label} at AED {nextTier.min.toLocaleString()}</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-1.5">
              <div className="bg-white h-1.5 rounded-full transition-all" style={{ width: `${progressPct}%` }} />
            </div>
            <p className="text-white/60 text-[10px] mt-1">AED {(nextTier.min - lifetimeSpend).toFixed(0)} more to reach {nextTier.label}</p>
          </div>
        ) : (
          <div className="mt-2 bg-white/20 rounded-xl px-3 py-2 text-center">
            <p className="text-white font-semibold text-sm">👑 You've reached the highest tier!</p>
          </div>
        )}
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Lifetime Spend', value: `AED ${lifetimeSpend.toFixed(0)}`, icon: TrendingUp, color: 'text-primary' },
          { label: 'Coins Earned', value: loyaltyAccount.points_lifetime?.toFixed(1), icon: Coins, color: 'text-yellow-500' },
          { label: 'Coins Redeemed', value: loyaltyAccount.points_redeemed?.toFixed(1), icon: Gift, color: 'text-emerald-500' },
        ].map(s => (
          <Card key={s.label} className="border-border/50">
            <CardContent className="p-3 text-center">
              <s.icon className={`w-4 h-4 mx-auto mb-1 ${s.color}`} />
              <p className="font-bold text-sm text-accent">{s.value}</p>
              <p className="text-[10px] text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* How it works */}
      <Card className="border-border/50 bg-amber-50/60">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-primary" />
            <h3 className="font-heading font-semibold text-accent text-sm">How VISH Coins Work</h3>
          </div>
          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2"><span className="text-primary font-bold">→</span> Every AED 10 spent = <strong className="text-accent">0.5 VISH Coin</strong></div>
            <div className="flex items-center gap-2"><span className="text-primary font-bold">→</span> 1 VISH Coin = <strong className="text-accent">AED 1 discount</strong></div>
            <div className="flex items-center gap-2"><span className="text-primary font-bold">→</span> Redeem any time on your next order</div>
          </div>
          <div className="mt-3 grid grid-cols-5 gap-1">
            {TIERS.map(t => (
              <div key={t.id} className={`rounded-lg p-2 text-center border ${t.id === currentTier.id ? t.border + ' ' + t.bg : 'border-border'}`}>
                <div className="text-base">{t.emoji}</div>
                <div className={`text-[9px] font-bold ${t.id === currentTier.id ? t.color : 'text-muted-foreground'}`}>{t.label}</div>
                <div className="text-[8px] text-muted-foreground">{t.min >= 1000 ? `AED ${t.min / 1000}K` : 'Start'}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Redeem */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Gift className="w-4 h-4 text-primary" />
            <h3 className="font-heading font-semibold text-accent text-sm">Redeem VISH Coins</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            Balance: <strong className="text-accent">{loyaltyAccount.points_balance?.toFixed(1)} coins</strong> = AED {(loyaltyAccount.points_balance * COIN_VALUE_AED).toFixed(2)}
          </p>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.5"
              min="0.5"
              max={loyaltyAccount.points_balance}
              value={redeemCoins}
              onChange={e => { setRedeemCoins(e.target.value); setRedeemMsg(''); }}
              placeholder="Coins to redeem"
              className="flex-1 h-9 rounded-xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
            <Button onClick={handleRedeem} disabled={redeeming || !redeemCoins} className="rounded-xl px-4 text-sm">
              {redeeming ? '…' : 'Redeem'}
            </Button>
          </div>
          {redeemCoins && !isNaN(parseFloat(redeemCoins)) && (
            <p className="text-xs text-muted-foreground mt-1.5">= AED {(parseFloat(redeemCoins) * COIN_VALUE_AED).toFixed(2)} discount</p>
          )}
          {redeemMsg && <p className="text-xs mt-2 font-medium text-accent">{redeemMsg}</p>}
        </CardContent>
      </Card>

      {/* Transaction History */}
      {transactions.length > 0 && (
        <Card className="border-border/50">
          <CardContent className="p-4">
            <h3 className="font-heading font-semibold text-accent text-sm mb-3">Recent Activity</h3>
            <div className="space-y-2">
              {transactions.map((txn, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border/40 last:border-0">
                  <div>
                    <p className="text-xs font-medium text-accent">{txn.description || (txn.type === 'earn' ? 'Coins Earned' : 'Coins Redeemed')}</p>
                    <p className="text-[10px] text-muted-foreground">{txn.created_date ? new Date(txn.created_date).toLocaleDateString() : ''}</p>
                  </div>
                  <span className={`text-sm font-bold ${txn.points > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                    {txn.points > 0 ? '+' : ''}{txn.points?.toFixed(1)} 🪙
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}