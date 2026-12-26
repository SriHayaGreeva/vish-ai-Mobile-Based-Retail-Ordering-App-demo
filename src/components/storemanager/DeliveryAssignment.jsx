import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Truck, Star, Navigation, Zap, User, MapPin, Package, Loader2, CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import DriverProfileModal from '@/components/storemanager/DriverProfileModal';

const ACTIVE_STATUSES = ['assigned', 'accepted', 'in_transit', 'arrived'];
const STATUS_LABEL = {
  assigned: 'Assigned',
  accepted: 'Accepted',
  in_transit: 'In Transit',
  arrived: 'Arrived',
  delivered: 'Delivered',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

export default function DeliveryAssignment({ store, user }) {
  const [orders, setOrders] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState({});
  const [selectedDriver, setSelectedDriver] = useState({});
  const [profileDriver, setProfileDriver] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!store?.id) return;
    try {
      const [allOrders, allTasks, storeDrivers, allReviews] = await Promise.all([
        base44.entities.Order.list('-created_date', 500),
        base44.entities.DeliveryTask.filter({ store_id: store.id }),
        base44.entities.UserStoreRole.filter({ store_id: store.id, is_active: true, store_role: 'driver' }),
        (async () => {
          try { return await base44.entities.DriverReview.list('-created_date', 5000); } catch { return []; }
        })(),
      ]);
      setOrders(allOrders);
      setTasks(allTasks);
      setDrivers(storeDrivers);
      setReviews(allReviews);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [store?.id]);

  useEffect(() => { load(); }, [load]);

  // Compute driver stats
  const driverStats = (driverId) => {
    const driverTasks = tasks.filter((t) => t.driver_id === driverId);
    const active = driverTasks.filter((t) => ACTIVE_STATUSES.includes(t.status)).length;
    const delivered = driverTasks.filter((t) => t.status === 'delivered').length;
    const failed = driverTasks.filter((t) => t.status === 'failed').length;
    const driverReviews = reviews.filter((r) => r.driver_id === driverId);
    const avgRating = driverReviews.length > 0 ? driverReviews.reduce((s, r) => s + (r.rating || 0), 0) / driverReviews.length : 0;
    return { active, delivered, failed, avgRating, reviewCount: driverReviews.length };
  };

  // Best default driver (highest score)
  const bestDriverId = drivers.length > 0
    ? drivers.map((d) => ({ id: d.user_id, ...driverStats(d.user_id) }))
        .sort((a, b) => (b.avgRating * 20 + (b.delivered / (b.delivered + b.failed || 1)) * 30 - b.active * 15) - (a.avgRating * 20 + (a.delivered / (a.delivered + a.failed || 1)) * 30 - a.active * 15))[0].id
    : null;

  // Orders needing assignment: delivery + confirmed/picking + not yet assigned
  const assignedOrderIds = new Set(tasks.map((t) => t.order_id).filter(Boolean));
  const needsAssignment = orders.filter((o) =>
    ['confirmed', 'picking'].includes(o.status) &&
    o.fulfilment_type === 'delivery' &&
    !assignedOrderIds.has(o.id) &&
    (!o.store_location || o.store_location.includes(store.name) || (store.code && o.store_location.includes(store.code)))
  );

  // Active deliveries for this store
  const activeDeliveries = tasks
    .filter((t) => ACTIVE_STATUSES.includes(t.status))
    .sort((a, b) => new Date(b.assigned_at || b.created_date) - new Date(a.assigned_at || a.created_date));

  const assign = async (order, driverId, autoAssign = false) => {
    const key = order.id;
    setAssigning((p) => ({ ...p, [key]: true }));
    setError('');
    try {
      const itemsSummary = (order.items || []).map((i) => `${i.quantity}× ${i.product_name}`).join(', ');
      const resp = await base44.functions.invoke('assignDelivery', {
        order_id: order.id,
        store_id: store.id,
        driver_id: autoAssign ? undefined : driverId,
        auto_assign: autoAssign,
        customer_name: order.customer_name || null,
        customer_phone: order.customer_phone || null,
        customer_address: order.delivery_address || order.store_location || null,
        items_summary: itemsSummary || null,
        total_amount: order.total_amount ?? null,
        payment_method: order.payment_method || 'card',
      });
      if (resp?.data?.task) {
        await load();
      }
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'Assignment failed');
    }
    setAssigning((p) => ({ ...p, [key]: false }));
  };

  if (loading) return (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="w-6 h-6 text-primary animate-spin" />
    </div>
  );

  return (
    <div className="space-y-4">
      {error && <p className="text-xs text-destructive bg-destructive/10 px-3 py-2 rounded-lg">{error}</p>}

      {/* Drivers summary */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Truck className="w-4 h-4 text-primary" />
          <h3 className="font-heading font-bold text-accent text-sm">Store Drivers</h3>
          <Badge className="text-[10px]">{drivers.length}</Badge>
        </div>
        {drivers.length === 0 ? (
          <p className="text-xs text-muted-foreground bg-amber-50 border border-amber-200 rounded-lg p-3">
            No drivers assigned to this store yet. Ask an admin to assign users with the <strong>driver</strong> store role.
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {drivers.map((d) => {
              const s = driverStats(d.user_id);
              return (
                <button key={d.user_id} onClick={() => setProfileDriver(d)}
                  className="bg-white border border-border/50 rounded-xl p-2.5 text-left hover:border-primary/40 transition-colors">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-xs font-semibold text-accent truncate">{d.user_name || 'Driver'}</p>
                    <ChevronRight className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                    {s.avgRating > 0 && (
                      <span className="flex items-center gap-0.5 text-amber-600">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {s.avgRating.toFixed(1)} ({s.reviewCount})
                      </span>
                    )}
                    <span className="flex items-center gap-0.5"><Truck className="w-3 h-3" />{s.active} active</span>
                    <span className="flex items-center gap-0.5"><CheckCircle2 className="w-3 h-3" />{s.delivered} done</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Orders needing assignment */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Package className="w-4 h-4 text-primary" />
          <h3 className="font-heading font-bold text-accent text-sm">Orders Awaiting Driver</h3>
          <Badge className="text-[10px]">{needsAssignment.length}</Badge>
        </div>

        {needsAssignment.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-6 bg-secondary/30 rounded-xl">
            No delivery orders waiting for assignment. ✅
          </p>
        ) : (
          <div className="space-y-2">
            {needsAssignment.map((order) => {
              const busy = assigning[order.id];
              const selDriver = selectedDriver[order.id] || bestDriverId || '';
              return (
                <Card key={order.id} className="border-border/50">
                  <CardContent className="p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-accent text-sm">#{order.order_number}</span>
                        <span className="text-xs text-muted-foreground ml-2">
                          {order.items?.length || 0} items · AED {(order.total_amount || 0).toFixed(2)}
                        </span>
                      </div>
                      <Badge className="text-[10px] bg-blue-100 text-blue-800">{order.status}</Badge>
                    </div>

                    {order.original_request && (
                      <p className="text-xs text-muted-foreground italic truncate">"{order.original_request}"</p>
                    )}
                    {order.store_location && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {order.store_location}
                      </p>
                    )}

                    {drivers.length > 0 && (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <select
                          value={selDriver}
                          onChange={(e) => setSelectedDriver((p) => ({ ...p, [order.id]: e.target.value }))}
                          disabled={busy}
                          className="flex-1 border border-input rounded-lg px-2.5 py-1.5 text-xs bg-transparent"
                        >
                          {drivers.map((d) => {
                            const s = driverStats(d.user_id);
                            return (
                              <option key={d.user_id} value={d.user_id}>
                                {d.user_name || 'Driver'} {s.avgRating > 0 ? `★${s.avgRating.toFixed(1)}` : ''} · {s.active} active · {s.delivered} done
                              </option>
                            );
                          })}
                        </select>
                        <Button size="sm" onClick={() => assign(order, selDriver)} disabled={busy || !selDriver} className="rounded-lg shrink-0">
                          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <User className="w-3.5 h-3.5" />} Assign
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => assign(order, null, true)} disabled={busy} className="rounded-lg shrink-0">
                          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />} Auto
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Active deliveries */}
      {activeDeliveries.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Navigation className="w-4 h-4 text-orange-500" />
            <h3 className="font-heading font-bold text-accent text-sm">Active Deliveries</h3>
            <Badge className="text-[10px] bg-orange-100 text-orange-800">{activeDeliveries.length}</Badge>
          </div>
          <div className="space-y-2">
            {activeDeliveries.map((t) => (
              <Card key={t.id} className="border-orange-200 bg-orange-50/30">
                <CardContent className="p-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-accent">{t.task_number}</span>
                      <span className="text-xs text-muted-foreground">#{t.order_number}</span>
                    </div>
                    <p className="text-xs font-medium truncate">{t.customer_name || 'Customer'}</p>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Truck className="w-3 h-3" /> {t.driver_name}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge className={`text-[9px] ${t.status === 'in_transit' ? 'bg-orange-100 text-orange-800' : t.status === 'arrived' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>
                      {STATUS_LABEL[t.status] || t.status}
                    </Badge>
                    {t.assigned_at && (
                      <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" /> {new Date(t.assigned_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Driver profile with ratings & reviews */}
      <DriverProfileModal
        driver={profileDriver}
        stats={profileDriver ? driverStats(profileDriver.user_id) : {}}
        reviews={profileDriver ? reviews.filter((r) => r.driver_id === profileDriver.user_id).sort((a, b) => new Date(b.created_date) - new Date(a.created_date)) : []}
        open={!!profileDriver}
        onClose={() => setProfileDriver(null)}
      />
    </div>
  );
}