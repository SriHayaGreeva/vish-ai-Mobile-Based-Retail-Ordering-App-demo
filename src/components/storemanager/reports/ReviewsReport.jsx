import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Star } from 'lucide-react';

export default function ReviewsReport({ reviews }) {
  const avg = reviews.length ? reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
        <p className="text-sm font-semibold text-accent">
          {avg !== null ? `${avg.toFixed(1)} average` : 'No ratings yet'}
        </p>
        <p className="text-xs text-muted-foreground">{reviews.length} review{reviews.length === 1 ? '' : 's'}</p>
      </div>
      {reviews.map(r => (
        <Card key={r.id} className="border-border/50">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-accent text-sm">🚚 {r.driver_name || 'Driver'}</p>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map(n => (
                  <Star key={n} className={`w-3.5 h-3.5 ${n <= r.rating ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground/30'}`} />
                ))}
              </div>
            </div>
            {r.comment && <p className="text-xs text-muted-foreground mt-1">"{r.comment}"</p>}
            <p className="text-[10px] text-muted-foreground mt-1">by {r.customer_name || 'Customer'} · {(r.created_date || '').slice(0, 10)}</p>
          </CardContent>
        </Card>
      ))}
      {reviews.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No driver reviews yet for this store.</p>}
    </div>
  );
}