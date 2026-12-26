import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Coins } from 'lucide-react';

const TIER_STYLES = {
  bronze: 'bg-amber-100 text-amber-800',
  silver: 'bg-slate-200 text-slate-700',
  gold: 'bg-yellow-100 text-yellow-800',
  platinum: 'bg-indigo-100 text-indigo-800',
  elite: 'bg-purple-100 text-purple-800',
};

const RANK_COLORS = ['bg-yellow-400 text-white', 'bg-slate-300 text-slate-700', 'bg-amber-600 text-white'];

export default function TopLoyaltyMembers() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.LoyaltyAccount.list('-points_lifetime', 20)
      .then(setAccounts)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex justify-center py-10">
      <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-1">
        <Trophy className="w-4 h-4 text-primary" />
        <h2 className="font-heading font-bold text-accent">Top 20 Loyalty Members</h2>
        <p className="text-xs text-muted-foreground">Ranked by lifetime VISH Coins earned</p>
      </div>

      {accounts.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">No loyalty accounts yet</div>
      ) : (
        <div className="space-y-2">
          {accounts.map((a, i) => (
            <Card key={a.id} className={`border-border/50 ${i < 3 ? 'bg-primary/5' : ''}`}>
              <CardContent className="p-3 flex items-center gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${RANK_COLORS[i] || 'bg-secondary text-muted-foreground'}`}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-accent text-sm truncate">{a.customer_name || a.customer_email || 'Customer'}</p>
                    <Badge className={`text-[10px] rounded-lg capitalize ${TIER_STYLES[a.tier] || 'bg-secondary text-muted-foreground'}`}>{a.tier}</Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground truncate">{a.customer_email}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="flex items-center gap-1 justify-end">
                    <Coins className="w-3.5 h-3.5 text-primary" />
                    <p className="font-bold text-accent text-sm">{(a.points_lifetime || 0).toLocaleString()}</p>
                  </div>
                  <p className="text-[10px] text-muted-foreground">lifetime · {(a.points_balance || 0).toLocaleString()} current</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}