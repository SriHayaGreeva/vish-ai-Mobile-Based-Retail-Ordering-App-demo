import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Banknote, Wallet, Coins, Lock, X, CheckCircle, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

const METHODS = [
  { id: 'card', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, Amex', icon: CreditCard, accent: 'from-blue-500 to-indigo-500' },
  { id: 'applepay', label: 'Apple Pay', sub: 'One-tap secure checkout', icon: Wallet, accent: 'from-slate-700 to-slate-900' },
  { id: 'cash', label: 'Cash on Delivery', sub: 'Pay when you receive', icon: Banknote, accent: 'from-amber-500 to-orange-500' },
  { id: 'coins', label: 'VISH Coins', sub: 'Redeem loyalty points', icon: Coins, accent: 'from-amber-400 to-yellow-500' },
];

export default function PaymentScreen({ subtotal, vat, delivery, total, onConfirm, onCancel }) {
  const [method, setMethod] = useState('card');
  const [processing, setProcessing] = useState(false);

  const grandTotal = total ?? ((subtotal || 0) + (vat || 0) + (delivery || 0));

  const handlePay = async () => {
    setProcessing(true);
    // Simulate a short payment process; parent decides what to do next
    setTimeout(() => {
      setProcessing(false);
      onConfirm?.(method);
    }, 900);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-border rounded-2xl p-4 max-w-md mx-auto shadow-sm"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Lock className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-accent text-sm">Secure Checkout</h3>
            <p className="text-[10px] text-muted-foreground">Choose how you'd like to pay</p>
          </div>
        </div>
        {onCancel && (
          <button onClick={onCancel} className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Order summary */}
      <div className="bg-secondary/40 rounded-xl p-3 mb-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Subtotal</span>
          <span>AED {(subtotal || 0).toFixed(2)}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>VAT (5%)</span>
          <span>AED {(vat || 0).toFixed(2)}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Delivery</span>
          <span className={delivery === 0 ? 'text-emerald-600 font-medium' : ''}>
            {delivery === 0 ? 'FREE' : `AED ${(delivery || 0).toFixed(2)}`}
          </span>
        </div>
        <div className="flex items-center justify-between font-display font-bold text-accent border-t border-border/60 pt-1.5">
          <span>Total</span>
          <span>AED {(grandTotal || 0).toFixed(2)}</span>
        </div>
      </div>

      {/* Payment methods */}
      <div className="space-y-2 mb-4">
        {METHODS.map(m => {
          const selected = method === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setMethod(m.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 transition-all ${
                selected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'
              }`}
            >
              <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${m.accent} flex items-center justify-center flex-shrink-0`}>
                <m.icon className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 text-left">
                <p className={`text-sm font-semibold ${selected ? 'text-primary' : 'text-accent'}`}>{m.label}</p>
                <p className="text-[10px] text-muted-foreground leading-tight">{m.sub}</p>
              </div>
              {selected && <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />}
            </button>
          );
        })}
      </div>

      {method === 'card' && (
        <div className="bg-secondary/30 rounded-xl p-3 mb-4 space-y-2">
          <p className="text-[10px] text-muted-foreground">Card number</p>
          <div className="bg-white border border-border rounded-lg px-3 py-2 text-xs text-muted-foreground font-mono">
            •••• •••• •••• 4242
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-[10px] text-muted-foreground">Expiry</p>
              <div className="bg-white border border-border rounded-lg px-3 py-2 text-xs text-muted-foreground font-mono">12/27</div>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground">CVC</p>
              <div className="bg-white border border-border rounded-lg px-3 py-2 text-xs text-muted-foreground font-mono">•••</div>
            </div>
          </div>
        </div>
      )}

      {method === 'coins' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 text-[11px] text-amber-800">
          VISH Coins redemption is applied automatically at checkout if you have sufficient balance.
        </div>
      )}

      <Button
        onClick={handlePay}
        disabled={processing}
        className="w-full rounded-xl h-11 shadow-lg shadow-primary/25"
      >
        {processing ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
            Processing…
          </>
        ) : (
          <>
            <Shield className="w-4 h-4 mr-2" />
            Pay AED {(grandTotal || 0).toFixed(2)}
          </>
        )}
      </Button>
      <p className="text-[10px] text-center text-muted-foreground mt-2 flex items-center justify-center gap-1">
        <Lock className="w-2.5 h-2.5" /> Payments are encrypted and secure
      </p>
    </motion.div>
  );
}