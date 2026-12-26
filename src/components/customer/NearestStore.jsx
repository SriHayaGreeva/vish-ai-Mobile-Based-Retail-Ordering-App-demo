import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { MapPin, Navigation, Phone, Clock, Store, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

export default function NearestStore({ onSelect }) {
  const [stores, setStores] = useState([]);
  const [sorted, setSorted] = useState([]);
  const [locStatus, setLocStatus] = useState('idle'); // idle | loading | done | denied
  const [userLoc, setUserLoc] = useState(null);

  useEffect(() => {
    base44.entities.Store.filter({ is_active: true }).then(s => {
      setStores(s);
      setSorted(s);
    });
  }, []);

  const getLocation = () => {
    if (!navigator.geolocation) { setLocStatus('denied'); return; }
    setLocStatus('loading');
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude, longitude } = pos.coords;
        setUserLoc({ lat: latitude, lng: longitude });
        setLocStatus('done');
        const withDist = stores.map(s => ({
          ...s,
          distance: s.lat && s.lng ? haversine(latitude, longitude, s.lat, s.lng) : 9999,
        })).sort((a, b) => a.distance - b.distance);
        setSorted(withDist);
      },
      () => setLocStatus('denied')
    );
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-heading font-bold text-accent text-lg">Find a Store</h2>
        <Button size="sm" onClick={getLocation} disabled={locStatus === 'loading'} className="rounded-xl gap-1.5">
          <Navigation className="w-4 h-4" />
          {locStatus === 'loading' ? 'Locating…' : locStatus === 'done' ? 'Sorted by distance' : 'Use my location'}
        </Button>
      </div>

      {locStatus === 'denied' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700">
          Location access denied. Showing all stores. You can still tap a store to select it.
        </div>
      )}

      <div className="space-y-3">
        {sorted.map((s, i) => (
          <Card key={s.id} className={`border-border/50 cursor-pointer hover:border-primary/40 hover:shadow-md transition-all ${i === 0 && locStatus === 'done' ? 'border-primary/50 ring-1 ring-primary/20' : ''}`} onClick={() => onSelect && onSelect(s)}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Store className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-heading font-bold text-accent text-sm">{s.name}</p>
                      {i === 0 && locStatus === 'done' && <Badge className="text-[10px] bg-primary/10 text-primary rounded-lg">Nearest</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" />{s.area}, {s.emirate}
                    </p>
                    {s.address && <p className="text-[10px] text-muted-foreground mt-0.5">{s.address}</p>}
                    <div className="flex gap-3 mt-1.5 flex-wrap">
                      {s.phone && <p className="text-[10px] text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" />{s.phone}</p>}
                      {s.opening_hours && <p className="text-[10px] text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" />{s.opening_hours}</p>}
                      {s.delivery_radius_km && <p className="text-[10px] text-emerald-600 font-medium">Delivers up to {s.delivery_radius_km}km</p>}
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  {s.distance && s.distance < 9999 && (
                    <p className="text-sm font-bold text-accent">{s.distance.toFixed(1)} km</p>
                  )}
                  <ChevronRight className="w-4 h-4 text-muted-foreground mt-1 ml-auto" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {sorted.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Store className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No stores available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}