import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SubstitutionCard({ original, substitute, onApprove, onReject }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-amber-50 border border-amber-200 rounded-2xl p-4"
    >
      <p className="text-xs font-medium text-amber-700 mb-3">⚠️ Substitution Required</p>
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 bg-white rounded-xl p-3 text-center border border-amber-200">
          <p className="text-sm font-medium line-through text-muted-foreground">{original.name}</p>
          <p className="text-xs text-destructive mt-1">Out of Stock</p>
        </div>
        <ArrowRight className="w-4 h-4 text-amber-500 flex-shrink-0" />
        <div className="flex-1 bg-white rounded-xl p-3 text-center border border-emerald-200">
          <p className="text-sm font-medium text-accent">{substitute.name}</p>
          <p className="text-xs text-muted-foreground mt-1">AED {substitute.price.toFixed(2)}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button onClick={onApprove} size="sm" className="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-600">
          <Check className="w-4 h-4 mr-1" /> Approve
        </Button>
        <Button onClick={onReject} size="sm" variant="outline" className="flex-1 rounded-xl border-amber-300 text-amber-700">
          <X className="w-4 h-4 mr-1" /> Reject
        </Button>
      </div>
    </motion.div>
  );
}