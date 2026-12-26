import React from 'react';
import { motion } from 'framer-motion';
import { Package, Clock, Truck, CheckCircle, MapPin, ShoppingBasket, XCircle, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusConfig = {
  building: { icon: ShoppingBasket, label: 'Building', color: 'bg-gray-100 text-gray-600' },
  confirmed: { icon: Package, label: 'Confirmed', color: 'bg-blue-100 text-blue-700' },
  picking: { icon: ShoppingBasket, label: 'Being Picked', color: 'bg-amber-100 text-amber-700' },
  out_for_delivery: { icon: Truck, label: 'Out for Delivery', color: 'bg-primary/10 text-primary' },
  delivered: { icon: CheckCircle, label: 'Delivered', color: 'bg-emerald-100 text-emerald-700' },
  ready_for_pickup: { icon: MapPin, label: 'Ready for Pickup', color: 'bg-violet-100 text-violet-700' },
  collected: { icon: CheckCircle, label: 'Collected', color: 'bg-emerald-100 text-emerald-700' },
  cancelled: { icon: XCircle, label: 'Cancelled', color: 'bg-red-100 text-red-600' },
};

export default function OrderCard({ order, onClick, onCancel, onDispute, disputeStatus }) {
  const config = statusConfig[order.status] || statusConfig.confirmed;
  const Icon = config.icon;
  const itemCount = order.items?.length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className="bg-card border border-border rounded-2xl p-4 cursor-pointer hover:border-primary/20 hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-heading font-semibold text-accent">#{order.order_number}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {new Date(order.created_date).toLocaleDateString('en-AE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        <Badge className={cn("rounded-lg text-xs", config.color)}>
          <Icon className="w-3 h-3 mr-1" />
          {config.label}
        </Badge>
      </div>

      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-muted-foreground">{itemCount} items</p>
        <p className="font-heading font-bold text-accent">AED {order.total_amount?.toFixed(2) || '0.00'}</p>
      </div>

      {order.delivery_slot && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
          <Clock className="w-3 h-3" />
          {order.delivery_slot}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-2 mt-2" onClick={e => e.stopPropagation()}>
        {onCancel && (
          <button
            onClick={onCancel}
            className="flex items-center gap-1 text-xs text-red-500 border border-red-200 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors font-medium"
          >
            <XCircle className="w-3.5 h-3.5" /> Cancel Order
          </button>
        )}
        {onDispute && (
          <button
            onClick={onDispute}
            className="flex items-center gap-1 text-xs text-amber-600 border border-amber-200 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors font-medium"
          >
            <AlertTriangle className="w-3.5 h-3.5" /> Raise Dispute
          </button>
        )}
        {disputeStatus && (
          <span className="flex items-center gap-1 text-xs text-amber-600 border border-amber-200 bg-amber-50 px-3 py-1.5 rounded-lg font-medium">
            <AlertTriangle className="w-3.5 h-3.5" /> Dispute {disputeStatus}
          </span>
        )}
      </div>
    </motion.div>
  );
}