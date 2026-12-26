import React, { useState, useEffect } from 'react';
import { Package, ShoppingBasket, XCircle, CheckCircle, Loader2 } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import OrderCard from '@/components/orders/OrderCard';
import OrderTracking from '@/components/orders/OrderTracking';
import CancelOrderModal from '@/components/orders/CancelOrderModal';
import DisputeModal from '@/components/orders/DisputeModal';
import { base44 } from '@/api/base44Client';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelOrder, setCancelOrder] = useState(null);
  const [disputeOrder, setDisputeOrder] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await base44.entities.Order.filter({}, '-created_date', 50);
      setOrders(data || []);
    } catch (e) { /* silently handle */ }
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleCancel = async (order, reason) => {
    try {
      await base44.entities.Order.update(order.id, {
        status: 'cancelled',
        cancel_reason: reason,
        refund_status: 'processing',
      });
      setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: 'cancelled', cancel_reason: reason, refund_status: 'processing' } : o));
    } catch (e) { /* handle */ }
    setCancelOrder(null);
    if (selectedOrder?.id === order.id) setSelectedOrder(null);
  };

  const handleDispute = async (order, dispute) => {
    const disputeData = { ...dispute, status: 'submitted', submitted_at: new Date().toISOString() };
    try {
      await base44.entities.Order.update(order.id, { dispute: disputeData });
      setOrders(prev => prev.map(o => o.id === order.id ? { ...o, dispute: disputeData } : o));
    } catch (e) { /* handle */ }
    setDisputeOrder(null);
  };

  const activeOrders = orders.filter(o => !['delivered', 'collected', 'cancelled'].includes(o.status));
  const pastOrders = orders.filter(o => ['delivered', 'collected'].includes(o.status));
  const cancelledOrders = orders.filter(o => o.status === 'cancelled');

  if (loading) {
    return (
      <div className="p-6 max-w-2xl mx-auto flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (selectedOrder) {
    const liveOrder = orders.find(o => o.id === selectedOrder.id) || selectedOrder;
    return (
      <OrderTracking
        order={liveOrder}
        onBack={() => setSelectedOrder(null)}
        onCancel={['building', 'confirmed'].includes(liveOrder.status) ? () => setCancelOrder(liveOrder) : null}
        onDispute={['delivered', 'collected'].includes(liveOrder.status) && !liveOrder.dispute ? () => setDisputeOrder(liveOrder) : null}
        cancelModal={cancelOrder && <CancelOrderModal order={cancelOrder} onConfirm={(reason) => handleCancel(cancelOrder, reason)} onClose={() => setCancelOrder(null)} />}
        disputeModal={disputeOrder && <DisputeModal order={disputeOrder} onSubmit={(d) => handleDispute(disputeOrder, d)} onClose={() => setDisputeOrder(null)} />}
      />
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-accent">My Orders</h1>
        <p className="text-sm text-muted-foreground mt-1">Track, cancel, and raise disputes for your grocery orders</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No orders yet</p>
          <p className="text-xs text-muted-foreground mt-1">Start a chat with VISH to place your first order!</p>
        </div>
      ) : (
        <Tabs defaultValue="active" className="w-full">
          <TabsList className="w-full mb-4 bg-secondary/50 rounded-xl p-1">
            <TabsTrigger value="active" className="flex-1 rounded-lg data-[state=active]:bg-white text-xs">
              <Package className="w-3.5 h-3.5 mr-1" /> Active ({activeOrders.length})
            </TabsTrigger>
            <TabsTrigger value="past" className="flex-1 rounded-lg data-[state=active]:bg-white text-xs">
              <ShoppingBasket className="w-3.5 h-3.5 mr-1" /> Delivered ({pastOrders.length})
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="flex-1 rounded-lg data-[state=active]:bg-white text-xs">
              <XCircle className="w-3.5 h-3.5 mr-1" /> Cancelled ({cancelledOrders.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-3">
            {activeOrders.length > 0 ? (
              activeOrders.map(order => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onClick={() => setSelectedOrder(order)}
                  onCancel={['building', 'confirmed'].includes(order.status) ? (e) => { e.stopPropagation(); setCancelOrder(order); } : null}
                />
              ))
            ) : (
              <div className="text-center py-12">
                <Package className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No active orders</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="past" className="space-y-3">
            {pastOrders.length > 0 ? pastOrders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                onClick={() => setSelectedOrder(order)}
                onDispute={!order.dispute ? (e) => { e.stopPropagation(); setDisputeOrder(order); } : null}
                disputeStatus={order.dispute?.status}
              />
            )) : (
              <div className="text-center py-12">
                <ShoppingBasket className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No delivered orders yet</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="cancelled" className="space-y-3">
            {cancelledOrders.length > 0 ? cancelledOrders.map(order => (
              <div key={order.id} className="bg-card border border-border rounded-2xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-heading font-semibold text-accent">#{order.order_number}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{new Date(order.created_date).toLocaleDateString('en-AE', { day: 'numeric', month: 'short' })}</p>
                  </div>
                  <span className="text-xs bg-red-100 text-red-700 font-semibold px-2 py-1 rounded-lg flex items-center gap-1">
                    <XCircle className="w-3 h-3" /> Cancelled
                  </span>
                </div>
                {order.cancel_reason && (
                  <p className="text-xs text-muted-foreground mb-2">Reason: {order.cancel_reason}</p>
                )}
                <div className="flex items-center justify-between">
                  <p className="font-heading font-bold text-accent">AED {order.total_amount?.toFixed(2)}</p>
                  {order.refund_status && (
                    <span className={`text-xs font-semibold px-2 py-1 rounded-lg flex items-center gap-1 ${order.refund_status === 'refunded' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                      <CheckCircle className="w-3 h-3" />
                      {order.refund_status === 'refunded' ? 'Refunded' : 'Refund Processing'}
                    </span>
                  )}
                </div>
              </div>
            )) : (
              <div className="text-center py-12">
                <XCircle className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No cancelled orders</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}

      {cancelOrder && (
        <CancelOrderModal order={cancelOrder} onConfirm={(reason) => handleCancel(cancelOrder, reason)} onClose={() => setCancelOrder(null)} />
      )}
      {disputeOrder && (
        <DisputeModal order={disputeOrder} onSubmit={(d) => handleDispute(disputeOrder, d)} onClose={() => setDisputeOrder(null)} />
      )}
    </div>
  );
}