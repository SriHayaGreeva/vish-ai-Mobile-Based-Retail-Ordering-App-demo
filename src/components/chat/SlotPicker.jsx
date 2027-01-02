import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Truck, Store, Clock, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const deliverySlots = [
  { id: 1, time: 'Today, 2:00 PM – 4:00 PM', available: true },
  { id: 2, time: 'Today, 6:00 PM – 8:00 PM', available: true },
  { id: 3, time: 'Tomorrow, 9:00 AM – 11:00 AM', available: true },
  { id: 4, time: 'Tomorrow, 1:00 PM – 3:00 PM', available: false },
];

const stores = [
  { id: 1, name: 'Example Retail — Dubai Marina', distance: '2.3 km' },
  { id: 2, name: 'Example Retail — JBR', distance: '3.8 km' },
  { id: 3, name: 'Example Retail — Al Barsha', distance: '5.1 km' },
];

export default function SlotPicker({ onConfirm }) {
  const [mode, setMode] = useState('delivery');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedStore, setSelectedStore] = useState(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-2xl overflow-hidden"
    >
      <div className="p-4 border-b border-border">
        <h3 className="font-heading font-semibold mb-3">Choose fulfilment</h3>
        <div className="flex gap-2">
          <Button
            variant={mode === 'delivery' ? 'default' : 'outline'}
            size="sm"
            className="flex-1 rounded-xl"
            onClick={() => setMode('delivery')}
          >
            <Truck className="w-4 h-4 mr-1.5" /> Delivery
          </Button>
          <Button
            variant={mode === 'pickup' ? 'default' : 'outline'}
            size="sm"
            className="flex-1 rounded-xl"
            onClick={() => setMode('pickup')}
          >
            <Store className="w-4 h-4 mr-1.5" /> Pickup
          </Button>
        </div>
      </div>

      {mode === 'delivery' && (
        <div className="px-4 py-2 bg-amber-50 border-b border-amber-100 text-[10px] text-amber-700 flex items-center gap-1.5">
          <Truck className="w-3 h-3" /> Min. AED 40 · Delivery within 5km of store
        </div>
      )}

      <div className="p-4 space-y-2 max-h-48 overflow-y-auto">
        {mode === 'delivery' ? (
          deliverySlots.map(slot => (
            <button
              key={slot.id}
              disabled={!slot.available}
              onClick={() => setSelectedSlot(slot.id)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left",
                selectedSlot === slot.id
                  ? "border-primary bg-primary/5"
                  : slot.available
                    ? "border-border hover:border-primary/30"
                    : "border-border/50 opacity-40 cursor-not-allowed"
              )}
            >
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm flex-1">{slot.time}</span>
              {selectedSlot === slot.id && <Check className="w-4 h-4 text-primary" />}
            </button>
          ))
        ) : (
          stores.map(store => (
            <button
              key={store.id}
              onClick={() => setSelectedStore(store.id)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left",
                selectedStore === store.id
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/30"
              )}
            >
              <Store className="w-4 h-4 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">{store.name}</p>
                <p className="text-xs text-muted-foreground">{store.distance}</p>
              </div>
              {selectedStore === store.id && <Check className="w-4 h-4 text-primary" />}
            </button>
          ))
        )}
      </div>

      <div className="p-4 border-t border-border">
        <Button
          className="w-full rounded-xl h-11"
          disabled={mode === 'delivery' ? !selectedSlot : !selectedStore}
          onClick={() => {
            const slotText = mode === 'delivery'
              ? deliverySlots.find(s => s.id === selectedSlot)?.time
              : stores.find(s => s.id === selectedStore)?.name;
            onConfirm(mode, slotText);
          }}
        >
          Confirm & Place Order
        </Button>
      </div>
    </motion.div>
  );
}