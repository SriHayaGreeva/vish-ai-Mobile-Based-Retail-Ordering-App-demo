import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Clock, CheckCircle, XCircle, Truck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import CustomerTracker from '@/components/driver/CustomerTracker';
import DriverReviewForm from '@/components/customer/DriverReviewForm';

const STATUS_MAP = {
  building: { label: 'Building', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
  picking: { label: 'Picking', color: 'bg-purple-100 text-purple-800', icon: Package },
  out_for_delivery: { label: 'Out for Delivery', color: 'bg-orange-100 text-orange-800', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  ready_for_pickup: { label: 'Ready for Pickup', color: 'bg-teal-100 text-teal-800', icon: Package },
  collected: { label: 'Collected', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: XCircle },
};

const PARTNER_LOGOS = {
  Talabat: '🟠',
  Noon: '🟡',
  Careem: '🟢',
};

export default function CustomerOrders({ orders = [], onRefresh }) {
  const [filter, setFilter] = useState('all');

  const filtered = orders.filter(o => {
    if (filter === 'active') return !['delivered', 'collected', 'cancelled'].includes(o.status);
    if (filter === 'done') return ['delivered', 'collected'].includes(o.status);
    if (filter === 'cancelled') return o.status === 'cancelled';
    return true;
  });

  return (
    <div className="p-4 space-y-4">
      <h1 className="font-display font-bold text-xl text-accent">My Orders</h1>

      {/* Filter tabs */}
      <div className="flex gap-2 bg-secondary/40 rounded-xl p-1">
        {[['all', 'All'], ['active', 'Active'], ['done', 'Delivered'], ['cancelled', 'Cancelled']].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter === val ? 'bg-white text-accent shadow-sm' : 'text-muted-foreground hover:text-accent'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Orders list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="text-center py-16">
            <Package className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No orders found</p>
          </div>
        )}
        {filtered.map((order, i) => {
          const StatusIcon = STATUS_MAP[order.status]?.icon || Package;
          return (
            <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-accent">#{order.order_number}</span>
                        {order.delivery_partner && (
                          <span className="text-sm">{PARTNER_LOGOS[order.delivery_partner] || ''} {order.delivery_partner}</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(order.created_date).toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <Badge className={`text-[10px] rounded-lg ${STATUS_MAP[order.status]?.color || 'bg-gray-100 text-gray-700'}`}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {STATUS_MAP[order.status]?.label || order.status}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">{order.items?.length || 0} items · {order.fulfilment_type}</p>
                    <p className="font-bold text-accent">AED {(order.total_amount || 0).toFixed(2)}</p>
                  </div>

                  {order.status === 'out_for_delivery' && (
                    <CustomerTracker orderId={order.id} />
                  )}

                  {order.status === 'delivered' && (
                    <DriverReviewForm orderId={order.id} />
                  )}

                  {order.original_request && (
                    <p className="text-xs text-muted-foreground mt-2 italic truncate">"{order.original_request}"</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <button onClick={onRefresh} className="w-full text-xs text-primary font-semibold py-2 hover:underline">
        Refresh orders
      </button>
    </div>
  );
}