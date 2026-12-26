import React from 'react';
import { motion } from 'framer-motion';
import { Package, ShoppingBasket, Truck, CheckCircle, ArrowLeft, XCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const trackingSteps = [
  { key: 'confirmed', icon: Package, label: 'Confirmed' },
  { key: 'picking', icon: ShoppingBasket, label: 'Being Picked' },
  { key: 'out_for_delivery', icon: Truck, label: 'Out for Delivery' },
  { key: 'delivered', icon: CheckCircle, label: 'Delivered' },
];

const statusOrder = ['confirmed', 'picking', 'out_for_delivery', 'delivered'];

export default function OrderTracking({ order, onBack, onCancel, onDispute, cancelModal, disputeModal }) {
  const currentIndex = statusOrder.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';
  const isDelivered = ['delivered', 'collected'].includes(order.status);

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Button variant="ghost" size="sm" onClick={onBack} className="mb-4 -ml-2">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Orders
      </Button>

      {/* Order header */}
      <div className="bg-card border border-border rounded-2xl p-5 mb-4">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-heading font-bold text-xl text-accent">#{order.order_number}</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {new Date(order.created_date).toLocaleDateString('en-AE', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
          <div className="text-right">
            <p className="font-heading font-bold text-xl text-accent">AED {order.total_amount?.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">{order.items?.length} items</p>
          </div>
        </div>

        {/* Progress tracker */}
        {!isCancelled ? (
          <div className="flex items-center justify-between relative">
            <div className="absolute top-5 left-8 right-8 h-0.5 bg-border" />
            <div
              className="absolute top-5 left-8 h-0.5 bg-primary transition-all duration-500"
              style={{ width: `${Math.max(0, currentIndex) / (trackingSteps.length - 1) * (100 - 16)}%` }}
            />
            {trackingSteps.map((step, i) => {
              const isCompleted = i <= currentIndex;
              const isCurrent = i === currentIndex;
              return (
                <div key={step.key} className="flex flex-col items-center relative z-10">
                  <motion.div
                    animate={isCurrent ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center",
                      isCompleted ? "bg-primary text-white" : "bg-secondary text-muted-foreground"
                    )}
                  >
                    <step.icon className="w-5 h-5" />
                  </motion.div>
                  <p className={cn("text-xs mt-2 text-center w-16", isCompleted ? "text-accent font-medium" : "text-muted-foreground")}>
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-700">Order Cancelled</p>
              {order.cancel_reason && <p className="text-xs text-red-500 mt-0.5">Reason: {order.cancel_reason}</p>}
              {order.refund_status && (
                <p className="text-xs text-green-600 mt-0.5 font-medium">
                  {order.refund_status === 'refunded' ? '✅ Refund completed' : '⏳ Refund processing (3–5 business days)'}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Dispute status banner */}
      {order.dispute && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-800">Dispute Under Review</p>
              <p className="text-xs text-amber-600 mt-0.5">
                Case submitted · {order.dispute.type?.replace(/_/g, ' ')} · Resolution requested: {order.dispute.resolution?.replace(/_/g, ' ')}
              </p>
              <p className="text-xs text-amber-500 mt-1">Our team will respond within the committed SLA window.</p>
            </div>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3 mb-4">
        {onCancel && (
          <Button
            onClick={onCancel}
            variant="outline"
            className="flex-1 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
          >
            <XCircle className="w-4 h-4 mr-1.5" /> Cancel Order
          </Button>
        )}
        {onDispute && (
          <Button
            onClick={onDispute}
            variant="outline"
            className="flex-1 border-amber-200 text-amber-600 hover:bg-amber-50 hover:border-amber-300"
          >
            <AlertTriangle className="w-4 h-4 mr-1.5" /> Raise Dispute
          </Button>
        )}
      </div>

      {/* Items list */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="font-heading font-semibold">Order Items</h3>
          <span className="text-xs text-muted-foreground">{order.items?.length} items</span>
        </div>
        <div className="divide-y divide-border">
          {order.items?.map((item, i) => (
            <div key={i} className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{item.product_name}</p>
                <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
              </div>
              <p className="text-sm font-medium">AED {(item.price * item.quantity).toFixed(2)}</p>
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-border flex items-center justify-between bg-secondary/30">
          <p className="font-medium text-sm">Total</p>
          <p className="font-heading font-bold text-accent">AED {order.total_amount?.toFixed(2)}</p>
        </div>
      </div>

      {/* Need help section */}
      <div className="mt-4 bg-blue-50 border border-blue-200 rounded-2xl p-4">
        <p className="text-xs font-semibold text-blue-700 mb-1">Need help with this order?</p>
        <p className="text-xs text-blue-600">
          {isDelivered && !order.dispute ? 'Received a wrong or missing item? Tap "Raise Dispute" above.' : ''}
          {!isDelivered && !isCancelled && onCancel ? 'Changed your mind? You can cancel from above.' : ''}
          {isCancelled ? 'For refund queries, contact support at support@barakahmart.ae' : ''}
          {!onCancel && !onDispute && !isCancelled ? 'Contact support at support@barakahmart.ae or call 800-BARAKAH' : ''}
        </p>
      </div>

      {/* Modals */}
      {cancelModal}
      {disputeModal}
    </div>
  );
}