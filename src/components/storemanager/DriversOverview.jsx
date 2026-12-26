import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Star, Truck, Store as StoreIcon, Users } from 'lucide-react';

export default function DriversOverview() {
  const [storeGroups, setStoreGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.functions.invoke('getStoreDrivers', {}).then(res => {
      setStoreGroups(res.data?.stores || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex justify-center py-10">
      <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-5">
      {storeGroups.map(group => (
        <div key={group.store_id}>
          <div className="flex items-center gap-2 mb-2">
            <StoreIcon className="w-4 h-4 text-primary" />
            <h3 className="font-heading font-bold text-accent text-sm">{group.store_name}</h3>
            <span className="text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded-full font-mono">{group.store_code}</span>
            <span className="text-[10px] text-muted-foreground">{group.emirate}</span>
          </div>
          {group.drivers.length === 0 ? (
            <p className="text-xs text-muted-foreground pl-6 pb-2">No drivers assigned to this store.</p>
          ) : (
            <div className="space-y-2">
              {group.drivers.map(d => (
                <Card key={d.user_id} className="border-border/50">
                  <CardContent className="p-3 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Truck className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-accent text-sm truncate">{d.name}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{d.email}{d.vehicle_plate ? ` · 🚗 ${d.vehicle_plate}` : ''}</p>
                    </div>
                    <div className="flex items-center gap-4 flex-shrink-0 text-center">
                      <div>
                        <div className="flex items-center gap-1 justify-center">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span className="font-bold text-accent text-sm">{d.avg_rating !== null ? d.avg_rating.toFixed(1) : '—'}</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground">{d.review_count} review{d.review_count === 1 ? '' : 's'}</p>
                      </div>
                      <div>
                        <p className="font-bold text-accent text-sm">{d.total_deliveries}</p>
                        <p className="text-[10px] text-muted-foreground">delivered</p>
                      </div>
                      {d.active_tasks > 0 && (
                        <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-2 py-1 rounded-full font-semibold">{d.active_tasks} active</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      ))}
      {storeGroups.length === 0 && (
        <div className="text-center py-10">
          <Users className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No stores found.</p>
        </div>
      )}
    </div>
  );
}