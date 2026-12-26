import React from 'react';
import { Star, Truck, CheckCircle2, XCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function DriverProfileModal({ driver, stats, reviews, open, onClose }) {
  if (!driver) return null;
  const dist = [5, 4, 3, 2, 1].map((n) => ({
    n,
    count: reviews.filter((r) => Math.round(r.rating) === n).length,
  }));
  const total = reviews.length || 1;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="rounded-2xl max-w-sm max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-accent">{driver.user_name || 'Driver'}</DialogTitle>
        </DialogHeader>

        {/* Rating summary */}
        <div className="flex items-center gap-4">
          <div className="text-center">
            <p className="font-display font-bold text-3xl text-accent">
              {stats.avgRating > 0 ? stats.avgRating.toFixed(1) : '—'}
            </p>
            <div className="flex gap-0.5 justify-center mt-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className={`w-3.5 h-3.5 ${stats.avgRating >= n - 0.25 ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground mt-0.5">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="flex-1 space-y-1">
            {dist.map((d) => (
              <div key={d.n} className="flex items-center gap-1.5">
                <span className="text-[10px] text-muted-foreground w-3">{d.n}</span>
                <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full" style={{ width: `${(d.count / total) * 100}%` }} />
                </div>
                <span className="text-[10px] text-muted-foreground w-5 text-right">{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery stats */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Active', value: stats.active, icon: Truck, color: 'text-orange-500' },
            { label: 'Delivered', value: stats.delivered, icon: CheckCircle2, color: 'text-emerald-500' },
            { label: 'Failed', value: stats.failed, icon: XCircle, color: 'text-red-500' },
          ].map((s) => (
            <div key={s.label} className="bg-secondary/40 rounded-xl p-2.5 text-center">
              <s.icon className={`w-4 h-4 mx-auto mb-1 ${s.color}`} />
              <p className="font-bold text-sm text-accent">{s.value}</p>
              <p className="text-[10px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Reviews list */}
        <div>
          <h3 className="font-heading font-semibold text-sm text-accent mb-2">Customer Reviews</h3>
          {reviews.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4 bg-secondary/30 rounded-xl">No reviews yet.</p>
          ) : (
            <div className="space-y-2">
              {reviews.map((r) => (
                <div key={r.id} className="border border-border/50 rounded-xl p-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-accent">{r.customer_name || 'Customer'}</p>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className={`w-3 h-3 ${r.rating >= n ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
                      ))}
                    </div>
                  </div>
                  {r.comment && <p className="text-xs text-muted-foreground mt-1 selectable">"{r.comment}"</p>}
                  <p className="text-[10px] text-muted-foreground/70 mt-1">
                    {r.created_date ? new Date(r.created_date).toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}