import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import ProductCard from '@/components/products/ProductCard';
import { AnimatePresence, motion } from 'framer-motion';

const CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'fruits_vegetables', label: '🥦 Fruits & Veg' },
  { value: 'dairy_eggs', label: '🥛 Dairy & Eggs' },
  { value: 'meat_poultry', label: '🍗 Meat & Poultry' },
  { value: 'seafood', label: '🐟 Seafood' },
  { value: 'bakery', label: '🍞 Bakery' },
  { value: 'beverages', label: '🧃 Beverages' },
  { value: 'snacks', label: '🍿 Snacks' },
  { value: 'pantry', label: '🫙 Pantry' },
  { value: 'frozen', label: '❄️ Frozen' },
  { value: 'household', label: '🧴 Household' },
  { value: 'personal_care', label: '🪥 Personal Care' },
  { value: 'baby', label: '👶 Baby' },
];

const STOCK_FILTERS = [
  { value: 'all', label: 'All Items' },
  { value: 'in_stock', label: 'In Stock' },
  { value: 'out_of_stock', label: 'Out of Stock' },
];

export default function Products() {
  const [category, setCategory] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [search, setSearch] = useState('');

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list(),
  });

  const filtered = products.filter(p => {
    const matchCat = category === 'all' || p.category === category;
    const matchStock =
      stockFilter === 'all' ||
      (stockFilter === 'in_stock' && p.in_stock) ||
      (stockFilter === 'out_of_stock' && !p.in_stock);
    const matchSearch =
      !search ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.brand?.toLowerCase().includes(search.toLowerCase()) ||
      p.name_ar?.includes(search);
    return matchCat && matchStock && matchSearch;
  });

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-accent">Products</h1>
        <p className="text-sm text-muted-foreground mt-1">{products.length} items across all categories</p>
      </div>

      {/* Search + stock filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or brand..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 rounded-xl"
          />
        </div>
        <div className="flex gap-2">
          {STOCK_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setStockFilter(f.value)}
              className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                stockFilter === f.value
                  ? 'bg-primary text-white border-primary'
                  : 'bg-card border-border text-muted-foreground hover:border-primary/40'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        {CATEGORIES.map(cat => (
          <button
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-all ${
              category === cat.value
                ? 'bg-accent text-white border-accent'
                : 'bg-card border-border text-muted-foreground hover:border-accent/40'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="bg-card rounded-2xl border border-border h-64 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <SlidersHorizontal className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>No products match your filters.</p>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
        >
          <AnimatePresence>
            {filtered.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}