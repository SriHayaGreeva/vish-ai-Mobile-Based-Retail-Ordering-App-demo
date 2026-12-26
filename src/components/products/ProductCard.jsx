import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { getProductImage } from '@/lib/productImages';

const categoryEmoji = {
  fruits_vegetables: '🥦',
  dairy_eggs: '🥛',
  meat_poultry: '🍗',
  seafood: '🐟',
  bakery: '🍞',
  beverages: '🧃',
  snacks: '🍿',
  pantry: '🫙',
  frozen: '❄️',
  household: '🧴',
  personal_care: '🪥',
  baby: '👶',
};

export default function ProductCard({ product }) {
  const emoji = categoryEmoji[product.category] || '🛒';
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgUrl = getProductImage(product);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-card rounded-2xl border border-border p-4 flex flex-col gap-3 transition-shadow hover:shadow-md ${
        !product.in_stock ? 'opacity-60' : ''
      }`}
    >
      {/* Product image — lazy-loaded, compressed WebP */}
      <div className="w-full h-32 rounded-xl bg-secondary flex items-center justify-center text-4xl overflow-hidden relative">
        {!imgLoaded && <span className="absolute">{emoji}</span>}
        <img
          src={imgUrl}
          alt={product.name}
          loading="lazy"
          decoding="async"
          onLoad={() => setImgLoaded(true)}
          className={`w-full h-full object-cover rounded-xl transition-opacity duration-300 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      </div>

      {/* Details */}
      <div className="flex-1">
        <p className="text-xs text-muted-foreground mb-0.5">{product.brand}</p>
        <h3 className="font-heading font-semibold text-sm text-accent leading-snug line-clamp-2">{product.name}</h3>
        {product.name_ar && (
          <p className="text-xs text-muted-foreground mt-0.5 text-right" dir="rtl">{product.name_ar}</p>
        )}
      </div>

      {/* Stock & Halal */}
      <div className="flex items-center gap-2 flex-wrap">
        {product.in_stock ? (
          <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
            <CheckCircle className="w-3 h-3" /> In Stock
          </span>
        ) : (
          <span className="flex items-center gap-1 text-xs text-destructive font-medium">
            <XCircle className="w-3 h-3" /> Out of Stock
          </span>
        )}
        {product.is_halal && (
          <Badge variant="outline" className="text-xs px-1.5 py-0 border-emerald-300 text-emerald-700">Halal ✓</Badge>
        )}
      </div>

      {/* Price + CTA */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-lg font-display font-bold text-primary">AED {product.price?.toFixed(2)}</span>
          <span className="text-xs text-muted-foreground ml-1">/ {product.unit}</span>
        </div>
        <Button size="sm" className="rounded-xl h-8 px-3" disabled={!product.in_stock}>
          <ShoppingCart className="w-3.5 h-3.5 mr-1" />
          Add
        </Button>
      </div>
    </motion.div>
  );
}