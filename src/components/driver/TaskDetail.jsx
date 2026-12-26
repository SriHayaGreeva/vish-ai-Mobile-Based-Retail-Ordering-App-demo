import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { MapPin, Phone, Navigation, ShieldCheck, CheckCircle2, AlertTriangle, PlayCircle, Flag, Truck, Loader2, Package, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import LiveTrackingMap from '@/components/driver/LiveTrackingMap';

const STATUS_FLOW = ['assigned', 'accepted', 'in_transit', 'arrived', 'delivered'];
const STATUS_LABEL = {
  assigned: 'New assignment',
  accepted: 'Accepted by driver',
  in_transit: 'On the way',
  arrived: 'Arrived at customer',
  delivered: 'Delivered',
  failed: 'Failed',
};

export default function TaskDetail({ task, onRefresh }) {
  const [otp, setOtp] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [failedReason, setFailedReason] = useState('');
  const [showFailed, setShowFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [broadcasting, setBroadcasting] = useState(false);

  // Live GPS broadcast when driver is in transit or has arrived
  useEffect(() => {
    if (!task) return;
    if (!base44?.entities?.DeliveryTask) return;
    const shouldBroadcast = ['in_transit', 'arrived'].includes(task.status);
    if (!shouldBroadcast || !navigator.geolocation) {
      setBroadcasting(false);
      return;
    }
    setBroadcasting(true);
    let lastPush = 0;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const now = Date.now();
        if (now - lastPush < 12000) return;
        lastPush = now;
        const { latitude, longitude } = pos.coords;
        base44.entities.DeliveryTask.update(task.id, {
          current_lat: latitude,
          current_lng: longitude,
          last_location_at: new Date().toISOString(),
        }).catch(() => {});
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [task?.id, task?.status]);

  if (!task) return null;

  const patch = async (update) => {
    setBusy(true); setError('');
    try {
      if (!base44?.entities?.DeliveryTask) throw new Error('Delivery module not yet available');
      await base44.entities.DeliveryTask.update(task.id, update);
      await onRefresh();
    } catch (e) {
      setError(e.message || 'Update failed');
    }
    setBusy(false);
  };

  const accept = () => patch({ status: 'accepted', accepted_at: new Date().toISOString() });
  const startTransit = () => patch({ status: 'in_transit' });
  const markArrived = () => patch({ status: 'arrived' });

  const confirmDelivery = async () => {
    if (!otp || otp.length !== 4) { setError('Enter the 4-digit delivery code from the customer'); return; }
    setBusy(true); setError('');
    try {
      await base44.functions.invoke('confirmDelivery', {
        task_id: task.id,
        otp_entered: otp,
        delivered_to_name: recipientName,
        delivery_notes: deliveryNotes,
      });
      setOtp(''); setRecipientName(''); setDeliveryNotes('');
      await onRefresh();
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'Could not confirm delivery');
    }
    setBusy(false);
  };

  const markFailed = async () => {
    if (!failedReason.trim()) { setError('Enter a reason for marking the delivery as failed'); return; }
    setBusy(true); setError('');
    try {
      await base44.functions.invoke('confirmDelivery', { task_id: task.id, action: 'failed', failed_reason: failedReason });
      setFailedReason(''); setShowFailed(false);
      await onRefresh();
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'Could not mark as failed');
    }
    setBusy(false);
  };

  const directionsHref = task.customer_lat && task.customer_lng
    ? `https://www.google.com/maps/dir/?api=1&destination=${task.customer_lat},${task.customer_lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(task.customer_address || '')}`;

  const currentIndex = STATUS_FLOW.indexOf(task.status);

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">{task.task_number}</p>
          <h2 className="text-lg font-heading font-bold text-accent">{task.customer_name || 'Customer'}</h2>
          {task.order_number && <p className="text-xs text-muted-foreground">Order #{task.order_number}</p>}
        </div>
        <Badge className={`${task.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' : task.status === 'failed' ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'} text-[10px]`}>
          {STATUS_LABEL[task.status] || task.status}
        </Badge>
      </div>

      {/* Customer info */}
      <div className="bg-white border border-border/50 rounded-xl p-3 space-y-2 text-sm">
        <div className="flex items-start gap-2">
          <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-muted-foreground text-xs">Delivery address</p>
            <p className="font-medium">{task.customer_address || 'Not specified'}</p>
          </div>
          <a href={directionsHref} target="_blank" rel="noreferrer" className="text-primary text-xs font-semibold flex items-center gap-1 shrink-0">
            <Navigation className="w-3.5 h-3.5" /> Directions
          </a>
        </div>
        {task.customer_phone && (
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-muted-foreground" />
            <a href={`tel:${task.customer_phone}`} className="text-primary font-medium">{task.customer_phone}</a>
          </div>
        )}
      </div>

      {/* Order summary */}
      <div className="bg-white border border-border/50 rounded-xl p-3 space-y-1 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Package className="w-4 h-4" /><span className="text-xs">Items</span>
        </div>
        <p className="text-xs">{task.items_summary || 'No item summary provided'}</p>
        <div className="flex items-center justify-between mt-2 text-xs">
          <span className="text-muted-foreground flex items-center gap-1"><Receipt className="w-3.5 h-3.5" /> {task.payment_method}</span>
          <span className="font-bold text-accent">AED {Number(task.total_amount || 0).toFixed(2)}</span>
        </div>
      </div>

      {/* Live broadcast indicator */}
      {broadcasting && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 flex items-center gap-2 text-orange-700 text-sm">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-500"></span>
          </span>
          <span className="font-semibold">Broadcasting live location</span>
          <span className="text-xs text-orange-600/70 ml-auto">Updating every ~12s</span>
        </div>
      )}

      {/* Map when active */}
      {['in_transit', 'arrived'].includes(task.status) && (
        <LiveTrackingMap
          driverLat={task.current_lat}
          driverLng={task.current_lng}
          storeLat={task.store_lat}
          storeLng={task.store_lng}
          customerLat={task.customer_lat}
          customerLng={task.customer_lng}
          height={220}
          follow
        />
      )}

      {/* Status timeline */}
      {task.status !== 'failed' && currentIndex >= 0 && (
        <div className="flex items-center px-2">
          {STATUS_FLOW.map((s, i) => {
            const done = i <= currentIndex;
            return (
              <React.Fragment key={s}>
                <div className={`w-3 h-3 rounded-full shrink-0 ${done ? 'bg-primary' : 'bg-muted border border-muted-foreground/30'}`} />
                {i < STATUS_FLOW.length - 1 && <div className={`flex-1 h-0.5 mx-1 ${i < currentIndex ? 'bg-primary' : 'bg-muted'}`} />}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {error && <p className="text-xs text-destructive bg-destructive/10 px-3 py-2 rounded-lg">{error}</p>}

      {/* Action buttons */}
      {task.status === 'assigned' && (
        <Button onClick={accept} disabled={busy} className="w-full">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlayCircle className="w-4 h-4" />} Accept delivery
        </Button>
      )}

      {task.status === 'accepted' && (
        <Button onClick={startTransit} disabled={busy} className="w-full">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Truck className="w-4 h-4" />} Picked up — start delivery
        </Button>
      )}

      {task.status === 'in_transit' && (
        <Button onClick={markArrived} disabled={busy} className="w-full">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />} Arrived at customer
        </Button>
      )}

      {/* Confirmation form when arrived */}
      {task.status === 'arrived' && (
        <div className="bg-white border border-border/50 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck className="w-5 h-5" />
            <p className="font-semibold text-sm">Confirm delivery</p>
          </div>
          <p className="text-xs text-muted-foreground">Ask the customer for the 4-digit delivery code shown on their order, then enter it below to confirm.</p>
          <Input
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="• • • •"
            inputMode="numeric"
            className="text-center text-2xl tracking-[0.5em] font-display font-bold"
          />
          <Input value={recipientName} onChange={(e) => setRecipientName(e.target.value)} placeholder="Received by (name)" />
          <textarea value={deliveryNotes} onChange={(e) => setDeliveryNotes(e.target.value)} placeholder="Delivery notes (optional)" rows={2} className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          <Button onClick={confirmDelivery} disabled={busy} className="w-full">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />} Confirm delivery
          </Button>
        </div>
      )}

      {/* Mark as failed toggle */}
      {!['delivered', 'failed', 'cancelled'].includes(task.status) && !showFailed && (
        <button onClick={() => setShowFailed(true)} className="w-full text-xs text-destructive font-semibold py-2 flex items-center justify-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5" /> Mark as failed
        </button>
      )}

      {showFailed && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 space-y-2">
          <p className="text-sm font-semibold text-red-700 flex items-center gap-1.5"><AlertTriangle className="w-4 h-4" /> Mark delivery as failed</p>
          <textarea value={failedReason} onChange={(e) => setFailedReason(e.target.value)} placeholder="Reason (e.g. customer unreachable, wrong address)" rows={2} className="w-full rounded-md border border-red-200 bg-white px-3 py-2 text-sm" />
          <div className="flex gap-2">
            <Button onClick={markFailed} disabled={busy} variant="destructive" className="flex-1">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Flag className="w-4 h-4" />} Confirm failed
            </Button>
            <Button onClick={() => setShowFailed(false)} variant="outline">Cancel</Button>
          </div>
        </div>
      )}

      {/* Delivery receipt / proof */}
      {task.status === 'delivered' && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 space-y-1 text-sm">
          <div className="flex items-center gap-2 text-emerald-700 font-semibold">
            <CheckCircle2 className="w-5 h-5" /> Delivered
          </div>
          {task.delivered_to_name && <p className="text-xs text-muted-foreground">Received by: <span className="font-medium text-accent">{task.delivered_to_name}</span></p>}
          {task.delivered_at && <p className="text-xs text-muted-foreground">Time: {new Date(task.delivered_at).toLocaleString()}</p>}
          {task.delivery_notes && <p className="text-xs text-muted-foreground">Notes: {task.delivery_notes}</p>}
        </div>
      )}
      {task.status === 'failed' && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm">
          <p className="text-red-700 font-semibold flex items-center gap-1.5"><AlertTriangle className="w-4 h-4" /> Delivery failed</p>
          {task.failed_reason && <p className="text-xs text-muted-foreground mt-1">{task.failed_reason}</p>}
        </div>
      )}
    </div>
  );
}