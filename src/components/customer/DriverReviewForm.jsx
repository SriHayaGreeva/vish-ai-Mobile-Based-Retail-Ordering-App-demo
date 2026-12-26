import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Star, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DriverReviewForm({ orderId }) {
  const [task, setTask] = useState(null);
  const [existingReview, setExistingReview] = useState(null);
  const [user, setUser] = useState(null);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!base44?.entities?.DriverReview) { setLoading(false); return; }
      try {
        const me = await base44.auth.me();
        setUser(me);
        const tasks = await base44.entities.DeliveryTask.filter({ order_id: orderId });
        const t = tasks.find((x) => x.status === 'delivered') || tasks[0];
        if (!t) { setLoading(false); return; }
        setTask(t);
        const reviews = await base44.entities.DriverReview.filter({ delivery_task_id: t.id });
        const mine = reviews.find((r) => r.customer_id === me?.id);
        if (mine) setExistingReview(mine);
      } catch (e) { /* ignore */ }
      setLoading(false);
    })();
  }, [orderId]);

  const submit = async () => {
    if (rating < 1 || rating > 5) return;
    setSubmitting(true);
    try {
      await base44.entities.DriverReview.create({
        driver_id: task.driver_id,
        driver_name: task.driver_name,
        customer_id: user?.id,
        customer_name: user?.full_name,
        delivery_task_id: task.id,
        order_id: orderId,
        rating,
        comment: comment || null,
      });
      setSubmitted(true);
    } catch (e) { /* ignore */ }
    setSubmitting(false);
  };

  if (loading || !task) return null;
  if (existingReview || submitted) {
    return (
      <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2 text-sm">
        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
        <span className="text-emerald-700 font-medium">
          {submitted ? 'Thanks for rating your driver!' : `You rated ${task.driver_name} ${existingReview.rating}★`}
        </span>
      </div>
    );
  }

  return (
    <div className="mt-3 bg-white border border-border/50 rounded-xl p-3 space-y-2">
      <p className="text-xs font-semibold text-accent">Rate your driver: {task.driver_name}</p>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onClick={() => setRating(n)}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            className="p-0.5"
          >
            <Star
              className={`w-6 h-6 transition-colors ${(hover || rating) >= n ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`}
            />
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Optional comment…"
        rows={2}
        className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs"
      />
      <Button size="sm" onClick={submit} disabled={submitting || rating === 0} className="rounded-lg w-full">
        {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Star className="w-3.5 h-3.5" />} Submit Rating
      </Button>
    </div>
  );
}