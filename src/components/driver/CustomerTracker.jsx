import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Truck, MapPin, Phone, ShieldCheck, Navigation } from 'lucide-react';
import LiveTrackingMap from '@/components/driver/LiveTrackingMap';

const ACTIVE_STATUSES = ['accepted', 'in_transit', 'arrived'];
const STATUS_LABEL = {
  assigned: 'Preparing your delivery',
  accepted: 'Driver accepted — heading to store',
  in_transit: 'Your order is on the way',
  arrived: 'Driver has arrived at your address',
};

export default function CustomerTracker({ orderId }) {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    if (!base44?.entities?.DeliveryTask) { setLoading(false); return; }
    try {
      const tasks = await base44.entities.DeliveryTask.filter({ order_id: orderId });
      // Most recent active (or last finished) delivery for this order
      const active = tasks.find((t) => ACTIVE_STATUSES.includes(t.status));
      setTask(active || tasks[0] || null);
    } catch (e) { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 8000);
    const unsub = base44.entities.DeliveryTask.subscribe(() => refresh());
    return () => { clearInterval(interval); unsub(); };
  }, [orderId]);

  if (loading) return null;
  if (!task) return null;
  if (!ACTIVE_STATUSES.includes(task.status)) return null;

  const showOtp = ACTIVE_STATUSES.includes(task.status);
  const statusLabel = STATUS_LABEL[task.status] || 'Delivery in progress';
  const lastUpdate = task.last_location_at ? new Date(task.last_location_at).toLocaleTimeString() : null;

  return (
    <div className="mt-3 rounded-xl border border-orange-200 bg-orange-50/50 p-3 space-y-3">
      <div className="flex items-center gap-2">
        <Truck className="w-4 h-4 text-orange-600" />
        <p className="text-sm font-semibold text-orange-700">{statusLabel}</p>
      </div>

      <LiveTrackingMap
        driverLat={task.current_lat}
        driverLng={task.current_lng}
        storeLat={task.store_lat}
        storeLng={task.store_lng}
        customerLat={task.customer_lat}
        customerLng={task.customer_lng}
        height={200}
        follow
      />

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-white rounded-lg p-2 border border-border/50">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Driver</p>
          <p className="font-semibold text-accent truncate">{task.driver_name || 'Assigned'}</p>
          {task.driver_phone && (
            <a href={`tel:${task.driver_phone}`} className="flex items-center gap-1 text-primary mt-0.5">
              <Phone className="w-3 h-3" /> <span className="truncate">{task.driver_phone}</span>
            </a>
          )}
        </div>
        <div className="bg-white rounded-lg p-2 border border-border/50">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Last location</p>
          <p className="font-semibold text-accent flex items-center gap-1">
            <Navigation className="w-3 h-3" /> {lastUpdate ? `Updated ${lastUpdate}` : 'Awaiting GPS'}
          </p>
          <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3" /> {task.store_name}
          </p>
        </div>
      </div>

      {showOtp && task.delivery_otp && (
        <div className="bg-white rounded-lg p-3 border-2 border-primary/40 text-center">
          <div className="flex items-center justify-center gap-1.5 text-primary mb-1">
            <ShieldCheck className="w-4 h-4" />
            <p className="text-xs font-semibold">Hand this code to the driver on delivery</p>
          </div>
          <p className="text-3xl font-display font-bold tracking-[0.4em] text-accent">{task.delivery_otp}</p>
          <p className="text-[10px] text-muted-foreground mt-1">Driver will enter this code to confirm delivery</p>
        </div>
      )}
    </div>
  );
}