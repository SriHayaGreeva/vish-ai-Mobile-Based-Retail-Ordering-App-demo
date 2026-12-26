import React, { useState, useEffect } from 'react';
import { Star, Loader2, CheckCircle2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

export function StarRow({ rating, size = 'w-3 h-3' }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${size} ${rating >= n - 0.25 ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
      ))}
    </div>
  );
}

export default function ProductReviewsModal({ product, reviews, open, onClose, onSubmitted }) {
  const [user, setUser] = useState(null);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [checking, setChecking] = useState(true);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open || !product) return;
    setChecking(true);
    setSubmitted(false);
    setRating(0);
    setComment('');
    (async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
        const orders = await base44.entities.Order.filter({ created_by_id: me.id }, '-created_date', 200);
        const purchased = orders.some((o) =>
          ['delivered', 'collected'].includes(o.status) &&
          (o.items || []).some((i) => i.product_id === product.id)
        );
        setHasPurchased(purchased);
      } catch (e) { setHasPurchased(false); }
      setChecking(false);
    })();
  }, [open, product?.id]);

  if (!product) return null;

  const avg = reviews.length ? reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length : 0;
  const myReview = user ? reviews.find((r) => r.customer_id === user.id) : null;

  const submit = async () => {
    if (rating < 1) return;
    setSubmitting(true);
    try {
      await base44.entities.ProductReview.create({
        product_id: product.id,
        product_name: product.name,
        customer_id: user.id,
        customer_name: user.full_name || user.email,
        rating,
        comment: comment.trim() || null,
      });
      setSubmitted(true);
      onSubmitted?.();
    } catch (e) { console.error(e); }
    setSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="rounded-2xl max-w-sm max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-accent text-base">{product.name}</DialogTitle>
        </DialogHeader>

        {/* Summary */}
        <div className="flex items-center gap-3">
          <span className="font-display font-bold text-3xl text-accent">{reviews.length ? avg.toFixed(1) : '—'}</span>
          <div>
            <StarRow rating={avg} size="w-4 h-4" />
            <p className="text-[10px] text-muted-foreground mt-0.5">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {/* Write a review */}
        {checking ? (
          <div className="flex justify-center py-3"><Loader2 className="w-4 h-4 animate-spin text-primary" /></div>
        ) : myReview || submitted ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2 text-xs text-emerald-700">
            <CheckCircle2 className="w-4 h-4" /> Thanks for reviewing this product!
          </div>
        ) : hasPurchased ? (
          <div className="border border-border/50 rounded-xl p-3 space-y-2">
            <p className="text-xs font-semibold text-accent">Rate this product</p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} onClick={() => setRating(n)} onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} className="p-0.5">
                  <Star className={`w-6 h-6 transition-colors ${(hover || rating) >= n ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
                </button>
              ))}
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience (optional)…"
              rows={2}
              className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
            <Button size="sm" onClick={submit} disabled={submitting || rating === 0} className="w-full rounded-lg">
              {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : <Star className="w-3.5 h-3.5 mr-1" />} Submit Review
            </Button>
          </div>
        ) : (
          <p className="text-[11px] text-muted-foreground bg-secondary/40 rounded-xl px-3 py-2">
            Only customers who purchased this product can leave a review.
          </p>
        )}

        {/* Reviews list */}
        <div className="space-y-2">
          {reviews.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">No reviews yet. Be the first!</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="border border-border/50 rounded-xl p-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-accent">{r.customer_name || 'Customer'}</p>
                  <StarRow rating={r.rating} />
                </div>
                {r.comment && <p className="text-xs text-muted-foreground mt-1 selectable">"{r.comment}"</p>}
                <p className="text-[10px] text-muted-foreground/70 mt-1">
                  {r.created_date ? new Date(r.created_date).toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                </p>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}