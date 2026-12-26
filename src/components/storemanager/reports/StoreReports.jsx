import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import PerformanceReport from '@/components/storemanager/reports/PerformanceReport';
import OrdersReport from '@/components/storemanager/reports/OrdersReport';
import ReviewsReport from '@/components/storemanager/reports/ReviewsReport';
import CollectionReport from '@/components/storemanager/reports/CollectionReport';
import InventoryReport from '@/components/storemanager/reports/InventoryReport';
import PriceHistory from '@/components/storemanager/reports/PriceHistory';

const SUBTABS = [
  ['performance', '📈 Sales & Performance'],
  ['orders', '📦 Orders'],
  ['reviews', '⭐ Driver Reviews'],
  ['collection', '💰 Collection'],
  ['inventory', '📋 Inventory'],
  ['prices', '🏷️ Price History'],
];

export default function StoreReports({ store, storeProducts }) {
  const [subtab, setSubtab] = useState('performance');
  const [data, setData] = useState({ tasks: [], reviews: [], priceLogs: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.functions.invoke('getStoreReport', { store_id: store.id }).then(res => {
      setData(res.data || { tasks: [], reviews: [], priceLogs: [] });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [store.id]);

  if (loading) return (
    <div className="flex justify-center py-10">
      <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 flex-wrap">
        {SUBTABS.map(([id, label]) => (
          <button key={id} onClick={() => setSubtab(id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${subtab === id ? 'bg-primary text-white' : 'bg-secondary text-muted-foreground hover:text-accent'}`}>
            {label}
          </button>
        ))}
      </div>

      {subtab === 'performance' && <PerformanceReport tasks={data.tasks} reviews={data.reviews} />}
      {subtab === 'orders' && <OrdersReport tasks={data.tasks} />}
      {subtab === 'reviews' && <ReviewsReport reviews={data.reviews} />}
      {subtab === 'collection' && <CollectionReport tasks={data.tasks} />}
      {subtab === 'inventory' && <InventoryReport storeProducts={storeProducts} />}
      {subtab === 'prices' && <PriceHistory logs={data.priceLogs} />}
    </div>
  );
}