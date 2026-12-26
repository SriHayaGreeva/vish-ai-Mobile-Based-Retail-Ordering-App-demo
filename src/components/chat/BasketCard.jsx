import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingBasket, Check, AlertTriangle, Minus, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

const VAT_RATE = 0.05;
const VAT_EXEMPT_CATEGORIES = ['pharma'];

function lineVat(item) {
  if (VAT_EXEMPT_CATEGORIES.includes(item.category)) return 0;
  return item.price * item.quantity * VAT_RATE;
}

export default function BasketCard({ items, budget, total, onUpdateQuantity, onRemoveItem, onConfirm }) {
  const totalVat = items.reduce((sum, item) => sum + lineVat(item), 0);
  const grandTotal = total + totalVat;
  const budgetUsed = budget > 0 ? Math.min((grandTotal / budget) * 100, 100) : 0;
  const isOverBudget = grandTotal > budget && budget > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-2xl overflow-hidden"
    >
      <div className="p-4 border-b border-border bg-secondary/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBasket className="w-5 h-5 text-primary" />
            <h3 className="font-heading font-semibold">Your Basket</h3>
          </div>
          <Badge variant="outline" className="font-mono">
            {items.length} items
          </Badge>
        </div>
        {budget > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-muted-foreground">Budget: AED {budget}</span>
              <span className={isOverBudget ? 'text-destructive font-medium' : 'text-muted-foreground'}>
                AED {grandTotal.toFixed(2)} / {budget}
              </span>
            </div>
            <Progress
              value={budgetUsed}
              className={`h-2 ${isOverBudget ? '[&>div]:bg-destructive' : '[&>div]:bg-primary'}`}
            />
          </div>
        )}
      </div>

      <div className="divide-y divide-border max-h-64 overflow-y-auto">
        {items.map((item, index) => (
          <div key={index} className="p-3 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium truncate">{item.product_name}</p>
                {item.is_substitution && (
                  <Badge className="bg-amber-100 text-amber-700 text-[10px] px-1.5 py-0">
                    <AlertTriangle className="w-3 h-3 mr-0.5" />
                    Sub
                  </Badge>
                )}
              </div>
              {item.is_substitution && item.original_product_name && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  Replaces: {item.original_product_name}
                </p>
              )}
              <div className="flex items-center gap-1.5 mt-0.5">
                <p className="text-xs text-muted-foreground">AED {item.price.toFixed(2)} × {item.quantity}</p>
                {VAT_EXEMPT_CATEGORIES.includes(item.category)
                  ? <span className="text-[9px] bg-emerald-100 text-emerald-700 px-1 rounded font-medium">VAT 0%</span>
                  : <span className="text-[9px] text-muted-foreground">+VAT {lineVat(item).toFixed(2)}</span>
                }
              </div>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                className="w-8 h-8 rounded-lg bg-secondary border border-border flex items-center justify-center hover:bg-secondary/80 transition-colors active:scale-95"
              >
                <Minus className="w-4 h-4 text-accent" />
              </button>
              <span className="text-sm font-bold w-6 text-center text-accent">{item.quantity}</span>
              <button
                onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors active:scale-95"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                onClick={() => onRemoveItem(index)}
                className="w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors ml-1 active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-border bg-secondary/20">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
          <span>Subtotal</span>
          <span>AED {total.toFixed(2)}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
          <span>VAT (5% on applicable items)</span>
          <span>AED {totalVat.toFixed(2)}</span>
        </div>
        <div className="flex items-center justify-between mb-3">
          <span className="font-heading font-semibold">Total (incl. VAT)</span>
          <span className="font-heading font-bold text-lg">AED {grandTotal.toFixed(2)}</span>
        </div>
        <Button onClick={onConfirm} className="w-full rounded-xl h-11">
          <Check className="w-4 h-4 mr-2" />
          Confirm Basket
        </Button>
      </div>
    </motion.div>
  );
}