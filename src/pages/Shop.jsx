import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Search, ShoppingCart, X, Plus, Minus, CheckCircle, Sparkles, Star } from 'lucide-react';
import ProductReviewsModal from '@/components/products/ProductReviews';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import PaymentScreen from '@/components/payment/PaymentScreen';
import InvoiceScreen from '@/components/payment/InvoiceScreen';

const CATEGORIES = [
  { value: 'all', label: 'All', emoji: '🛒' },
  { value: 'promotions', label: 'Promotions', emoji: '🔥' },
  { value: 'fruits_vegetables', label: 'Fruits & Veg', emoji: '🥦' },
  { value: 'dairy_eggs', label: 'Dairy & Eggs', emoji: '🥛' },
  { value: 'meat_poultry', label: 'Meat & Poultry', emoji: '🍗' },
  { value: 'seafood', label: 'Seafood', emoji: '🐟' },
  { value: 'bakery', label: 'Bakery', emoji: '🍞' },
  { value: 'beverages', label: 'Beverages', emoji: '🧃' },
  { value: 'snacks', label: 'Snacks', emoji: '🍿' },
  { value: 'pantry', label: 'Pantry', emoji: '🫙' },
  { value: 'frozen', label: 'Frozen', emoji: '❄️' },
  { value: 'household', label: 'Household', emoji: '🧴' },
  { value: 'pharma', label: 'Pharma', emoji: '💊' },
];

const CUISINES = [
  { value: 'all', label: 'All Cuisines', emoji: '🌍' },
  { value: 'indian', label: 'Indian', emoji: '🇮🇳' },
  { value: 'arabic', label: 'Arabic', emoji: '🇦🇪' },
  { value: 'filipino', label: 'Filipino', emoji: '🇵🇭' },
];

const CUISINE_BRANDS = {
  indian: ['India Gate', 'Laxmi', 'Organic India', 'Pillsbury', 'ID Fresh', 'KLF Nirmal', 'Eastern', 'MDH', 'Shan', 'Mother Dairy', 'Amul', 'Patak\'s'],
  arabic: ['Al Ain', 'Al Foah', 'Bateel', 'Durra', 'Al Wadi', 'Al Hommous', 'Haifa', 'Almarai', 'Al Kabeer', 'Al Amira', 'Example Butcher', 'Ajmal', 'Brooke Bond', 'Al Rawabi', 'Modern Bakery'],
  filipino: ['Doña Maria', 'Clara Olé', 'Purefoods', 'Mang Inasal', 'SeaFresh', 'Mama Sita\'s', 'Lucky Me', 'Fil Choice', 'Tropicana PH'],
};

const categoryEmoji = {
  fruits_vegetables: '🥦', dairy_eggs: '🥛', meat_poultry: '🍗', seafood: '🐟',
  bakery: '🍞', beverages: '🧃', snacks: '🍿', pantry: '🫙', frozen: '❄️',
  household: '🧴', personal_care: '🪥', baby: '👶', pharma: '💊',
};

const VAT_RATE = 0.05;
const VAT_EXEMPT_CATEGORIES = ['pharma'];

function getLineVat(product, qty) {
  if (VAT_EXEMPT_CATEGORIES.includes(product.category)) return 0;
  return product.price * qty * VAT_RATE;
}

function ShopProductCard({ product, qty, stockInfo, reviewInfo, onAdd, onIncrease, onDecrease, onShowReviews }) {
  const emoji = categoryEmoji[product.category] || '🛒';
  const inCart = qty > 0;
  const effectiveInStock = stockInfo ? stockInfo.stock > 0 : product.in_stock;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`bg-white rounded-2xl border-2 transition-all duration-200 overflow-hidden flex flex-col ${
        inCart ? 'border-primary shadow-md shadow-primary/10' : 'border-gray-100 hover:border-gray-200 hover:shadow-sm'
      } ${!effectiveInStock ? 'opacity-60' : ''}`}
    >
      {/* Image area */}
      <div className="relative">
        <div className={`h-28 flex items-center justify-center text-4xl ${
          product.category === 'fruits_vegetables' ? 'bg-green-50' :
          product.category === 'dairy_eggs' ? 'bg-blue-50' :
          product.category === 'meat_poultry' ? 'bg-rose-50' :
          product.category === 'seafood' ? 'bg-cyan-50' :
          product.category === 'beverages' ? 'bg-amber-50' :
          product.category === 'bakery' ? 'bg-yellow-50' :
          product.category === 'frozen' ? 'bg-sky-50' :
          'bg-orange-50'
        }`}>
          {product.image_url
            ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
            : <span>{emoji}</span>
          }
        </div>
        {inCart && (
          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
            <CheckCircle className="w-3.5 h-3.5 text-white" />
          </div>
        )}
        {!effectiveInStock && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
            <span className="text-xs font-bold text-red-500 bg-white px-2 py-1 rounded-full border border-red-200">Out of Stock</span>
          </div>
        )}
        {stockInfo?.hasPromo && stockInfo.promoLabel && (
          <div className="absolute bottom-2 left-2 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow">{stockInfo.promoLabel}</div>
        )}
        {product.is_halal && (
          <div className="absolute top-2 left-2 bg-green-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">Halal ✓</div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        {product.brand && <p className="text-[10px] text-muted-foreground font-medium">{product.brand}</p>}
        <h3 className="font-semibold text-xs text-accent leading-snug line-clamp-2 flex-1">{product.name}</h3>
        {product.name_ar && <p className="text-[10px] text-muted-foreground text-right" dir="rtl">{product.name_ar}</p>}

        <button onClick={() => onShowReviews(product)} className="flex items-center gap-1 w-fit">
          <Star className={`w-3 h-3 ${reviewInfo?.count ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40'}`} />
          {reviewInfo?.count ? (
            <span className="text-[10px] font-semibold text-amber-600">{reviewInfo.avg.toFixed(1)} <span className="text-muted-foreground font-normal">({reviewInfo.count})</span></span>
          ) : (
            <span className="text-[10px] text-muted-foreground">No reviews</span>
          )}
        </button>

        {stockInfo && (
          <div className="flex items-center gap-1">
            {stockInfo.stock > 10 ? (
              <span className="text-[9px] text-emerald-600 font-medium">● In stock</span>
            ) : stockInfo.stock > 0 ? (
              <span className="text-[9px] text-amber-600 font-medium">● Only {stockInfo.stock} left</span>
            ) : (
              <span className="text-[9px] text-red-500 font-medium">● Out of stock</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between mt-auto pt-1.5">
          <div>
            {stockInfo?.hasPromo && stockInfo.promoPrice != null ? (
              <div className="flex flex-col">
                <span className="text-sm font-bold text-primary">AED {stockInfo.promoPrice.toFixed(2)}</span>
                <span className="text-[10px] text-muted-foreground line-through">AED {(stockInfo.regularPrice || product.price)?.toFixed(2)}</span>
              </div>
            ) : (
              <div>
                <span className="text-sm font-bold text-primary">AED {product.price?.toFixed(2)}</span>
                <span className="text-[10px] text-muted-foreground ml-0.5">/{product.unit}</span>
              </div>
            )}
          </div>

          {effectiveInStock ? (
            qty === 0 ? (
              <button
                onClick={() => onAdd(product)}
                className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors shadow-sm shadow-primary/30"
              >
                <Plus className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center gap-1">
                <button onClick={() => onDecrease(product.id)} className="w-6 h-6 rounded-full bg-secondary text-accent flex items-center justify-center hover:bg-secondary/80 transition-colors">
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-xs font-bold text-accent w-4 text-center">{qty}</span>
                <button onClick={() => onIncrease(product.id)} className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors">
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            )
          ) : (
            <span className="text-[10px] text-red-400 font-medium">Notify me</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function CartPanel({ cart, products, onIncrease, onDecrease, onRemove, onClear, onCheckout }) {
  const cartItems = Object.entries(cart).map(([id, qty]) => ({
    product: products.find(p => p.id === id),
    qty,
  })).filter(i => i.product);

  const subtotal = cartItems.reduce((sum, i) => sum + i.product.price * i.qty, 0);
  const totalVat = cartItems.reduce((sum, i) => sum + getLineVat(i.product, i.qty), 0);
  const total = subtotal + totalVat;
  const itemCount = cartItems.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-display font-bold text-lg text-accent">Your Basket</h2>
          <p className="text-xs text-muted-foreground">{itemCount} item{itemCount !== 1 ? 's' : ''}</p>
        </div>
        {cartItems.length > 0 && (
          <button onClick={onClear} className="text-xs text-red-400 hover:text-red-600 font-medium">Clear all</button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
          <div className="text-5xl mb-3">🛒</div>
          <p className="text-sm font-medium text-muted-foreground">Your basket is empty</p>
          <p className="text-xs text-muted-foreground mt-1">Add items from the store</p>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 -mr-1">
            <AnimatePresence>
              {cartItems.map(({ product, qty }) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-2 bg-secondary/40 rounded-xl p-2.5"
                >
                  <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-base flex-shrink-0">
                    {categoryEmoji[product.category] || '🛒'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-accent truncate">{product.name}</p>
                    <div className="flex items-center gap-1.5">
                      <p className="text-[10px] text-primary font-semibold">AED {(product.price * qty).toFixed(2)}</p>
                      {VAT_EXEMPT_CATEGORIES.includes(product.category)
                        ? <span className="text-[9px] bg-emerald-100 text-emerald-700 px-1 rounded font-medium">VAT 0%</span>
                        : <span className="text-[9px] text-muted-foreground">+VAT {(getLineVat(product, qty)).toFixed(2)}</span>
                      }
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button onClick={() => onDecrease(product.id)} className="w-8 h-8 rounded-lg bg-white border border-border flex items-center justify-center hover:bg-secondary transition-colors active:scale-95">
                      <Minus className="w-4 h-4 text-accent" />
                    </button>
                    <span className="text-sm font-bold w-6 text-center text-accent">{qty}</span>
                    <button onClick={() => onIncrease(product.id)} className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors active:scale-95">
                      <Plus className="w-4 h-4" />
                    </button>
                    <button onClick={() => onRemove(product.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors ml-1 active:scale-95">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="border-t border-border mt-3 pt-3 space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Subtotal ({itemCount} items)</span>
              <span>AED {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>VAT (5% on applicable items)</span>
              <span>AED {totalVat.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Delivery</span>
              <span className="text-emerald-600 font-medium">{total > 150 ? 'FREE' : 'AED 10.00'}</span>
            </div>
            <div className="flex items-center justify-between font-display font-bold text-accent border-t border-border pt-2">
              <span>Total</span>
              <span>AED {(total + (total > 150 ? 0 : 10)).toFixed(2)}</span>
            </div>
            {subtotal < 150 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-[10px] text-amber-700">
                Add AED {(150 - subtotal).toFixed(2)} more for free delivery!
              </div>
            )}
            <Button onClick={onCheckout} className="w-full rounded-xl h-11 shadow-lg shadow-primary/25">
              <ShoppingCart className="w-4 h-4 mr-2" />
              Checkout · AED {(total + (total > 150 ? 0 : 10)).toFixed(2)}
            </Button>
            <Link to="/chat">
              <button className="w-full text-xs text-primary font-medium flex items-center justify-center gap-1.5 py-1.5 hover:text-primary/80 transition-colors">
                <Sparkles className="w-3.5 h-3.5" />
                Or let VISH build your basket with AI
              </button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default function Shop() {
  const [cart, setCart] = useState({});
  const [category, setCategory] = useState('all');
  const [cuisine, setCuisine] = useState('all');
  const [search, setSearch] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [reviewProduct, setReviewProduct] = useState(null);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list('-created_date', 200),
  });

  const { data: storeProducts = [] } = useQuery({
    queryKey: ['storeProducts'],
    queryFn: () => base44.entities.StoreProduct.list('-created_date', 1000),
  });

  const { data: reviews = [], refetch: refetchReviews } = useQuery({
    queryKey: ['productReviews'],
    queryFn: () => base44.entities.ProductReview.list('-created_date', 2000),
  });

  // Avg rating + count per product
  const reviewMap = useMemo(() => {
    const map = {};
    reviews.forEach((r) => {
      if (!r.product_id) return;
      if (!map[r.product_id]) map[r.product_id] = { sum: 0, count: 0 };
      map[r.product_id].sum += r.rating || 0;
      map[r.product_id].count += 1;
    });
    Object.values(map).forEach((m) => { m.avg = m.sum / m.count; });
    return map;
  }, [reviews]);

  // Aggregate stock + promo info per product across all stores
  const stockMap = useMemo(() => {
    const map = {};
    storeProducts.forEach(sp => {
      const pid = sp.product_id;
      if (!pid) return;
      if (!map[pid]) map[pid] = { stock: 0, hasPromo: false, promoPrice: null, promoLabel: null, regularPrice: null };
      map[pid].stock += sp.stock_quantity || 0;
      if (sp.promo_price != null && sp.price_type === 'promo') {
        map[pid].hasPromo = true;
        map[pid].promoPrice = sp.promo_price;
        map[pid].promoLabel = sp.promo_label;
        map[pid].regularPrice = sp.regular_price;
      }
    });
    return map;
  }, [storeProducts]);

  const filtered = useMemo(() => products.filter(p => {
    const matchCat = category === 'all' || category === 'promotions' || p.category === category;
    const matchCuisine = cuisine === 'all' || (CUISINE_BRANDS[cuisine] || []).includes(p.brand);
    const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.brand?.toLowerCase().includes(search.toLowerCase());
    const matchPromo = category !== 'promotions' || stockMap[p.id]?.hasPromo;
    return matchCat && matchCuisine && matchSearch && matchPromo;
  }), [products, category, cuisine, search, stockMap]);

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartSubtotal = Object.entries(cart).reduce((sum, [id, qty]) => {
    const p = products.find(x => x.id === id);
    return sum + (p ? p.price * qty : 0);
  }, 0);
  const cartVat = Object.entries(cart).reduce((sum, [id, qty]) => {
    const p = products.find(x => x.id === id);
    return sum + (p ? getLineVat(p, qty) : 0);
  }, 0);
  const cartTotal = cartSubtotal + cartVat;

  const addToCart = (product) => setCart(c => ({ ...c, [product.id]: (c[product.id] || 0) + 1 }));
  const increase = (id) => setCart(c => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const decrease = (id) => setCart(c => {
    const next = { ...c, [id]: (c[id] || 1) - 1 };
    if (next[id] <= 0) delete next[id];
    return next;
  });
  const remove = (id) => setCart(c => { const next = { ...c }; delete next[id]; return next; });
  const clear = () => setCart({});

  const checkout = () => {
    if (cartTotal < 40) {
      window.alert(`Minimum order for delivery is AED 40. Your basket is AED ${cartTotal.toFixed(2)} — add AED ${(40 - cartTotal).toFixed(2)} more.`);
      return;
    }
    setShowCart(false);
    setShowPayment(true);
  };

  const handlePaymentConfirm = async (paymentMethod) => {
    const orderNum = `SH-${Date.now().toString().slice(-6)}`;
    const items = Object.entries(cart).map(([id, qty]) => {
      const p = products.find(x => x.id === id);
      if (!p) return null;
      return { product_id: id, product_name: p.name, quantity: qty, price: p.price };
    }).filter(Boolean);

    const deliveryFee = cartTotal > 150 ? 0 : 10;
    const grandTotal = cartTotal + deliveryFee;
    const user = await base44.auth.me().catch(() => null);

    try {
      const order = await base44.entities.Order.create({
        order_number: orderNum,
        status: 'confirmed',
        items,
        total_amount: grandTotal,
        subtotal: cartSubtotal,
        vat: cartVat,
        delivery_fee: deliveryFee,
        fulfilment_type: 'delivery',
        language: 'en',
      });
      setLastOrder({
        ...order,
        subtotal: cartSubtotal,
        vat: cartVat,
        delivery_fee: deliveryFee,
        customer_name: user?.full_name,
        customer_email: user?.email,
        address: user?.vish_address,
      });
      setShowPayment(false);
      clear();
    } catch (e) {
      console.error('Failed to save order', e);
      setShowPayment(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-border px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search groceries — Indian, Arabic, Filipino…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 rounded-xl h-10 bg-secondary/40 border-0 focus-visible:ring-1"
              />
            </div>
          </div>
          <button
            onClick={() => setShowCart(!showCart)}
            className="relative flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl font-medium text-sm hover:bg-primary/90 transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden sm:inline">Basket</span>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-accent text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
            {cartTotal > 0 && <span className="hidden md:inline text-white/80 text-xs">AED {cartTotal.toFixed(0)}</span>}
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex gap-6 px-4 py-5">
        {/* Main content */}
        <div className="flex-1 min-w-0">

          {/* Hero banner */}
          <div className="bg-gradient-to-r from-accent to-accent/80 rounded-2xl p-5 mb-5 text-white relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 w-32 flex items-center justify-center text-6xl opacity-20">🛒</div>
            <p className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-1">Example Retail</p>
            <h1 className="text-xl font-display font-bold mb-1">Fresh Groceries · Indian · Arabic · Filipino</h1>
            <p className="text-sm text-white/70">45 stores across all 7 UAE emirates · Halal certified · Same-day delivery</p>
            <div className="flex gap-2 mt-3">
              {['🇮🇳 Indian', '🇦🇪 Arabic', '🇵🇭 Filipino'].map(c => (
                <span key={c} className="bg-white/15 text-white text-xs px-3 py-1 rounded-full">{c}</span>
              ))}
            </div>
          </div>

          {/* Cuisine filter */}
          <div className="flex gap-2 mb-3 overflow-x-auto scrollbar-hide">
            {CUISINES.map(c => (
              <button
                key={c.value}
                onClick={() => setCuisine(c.value)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border transition-all ${
                  cuisine === c.value ? 'bg-accent text-white border-accent' : 'bg-white border-border text-muted-foreground hover:border-accent/40'
                }`}
              >
                {c.emoji} {c.label}
              </button>
            ))}
          </div>

          {/* Category pills */}
          <div className="flex gap-2 overflow-x-auto pb-1 mb-4 scrollbar-hide">
            {CATEGORIES.map(cat => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  category === cat.value ? 'bg-primary text-white border-primary' : 'bg-white border-border text-muted-foreground hover:border-primary/40'
                }`}
              >
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>

          {/* Results info */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-muted-foreground">
              {isLoading ? 'Loading…' : `${filtered.length} products`}
              {(category !== 'all' || cuisine !== 'all' || search) && ' · filtered'}
            </p>
            {(category !== 'all' || cuisine !== 'all' || search) && (
              <button onClick={() => { setCategory('all'); setCuisine('all'); setSearch(''); }} className="text-xs text-primary font-medium hover:underline">
                Clear filters
              </button>
            )}
          </div>

          {/* Grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="bg-card rounded-2xl border border-border h-52 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-3">🔍</div>
              <p className="text-muted-foreground font-medium">No products found</p>
              <p className="text-sm text-muted-foreground mt-1">Try a different category or search term</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              <AnimatePresence>
                {filtered.map(product => (
                  <ShopProductCard
                    key={product.id}
                    product={product}
                    qty={cart[product.id] || 0}
                    stockInfo={stockMap[product.id]}
                    reviewInfo={reviewMap[product.id]}
                    onAdd={addToCart}
                    onIncrease={increase}
                    onDecrease={decrease}
                    onShowReviews={setReviewProduct}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Desktop cart sidebar */}
        <div className="hidden lg:block w-80 flex-shrink-0">
          <div className="sticky top-20 bg-white border border-border rounded-2xl p-4 max-h-[calc(100vh-6rem)] overflow-hidden flex flex-col shadow-sm">
            <CartPanel
              cart={cart}
              products={products}
              onIncrease={increase}
              onDecrease={decrease}
              onRemove={remove}
              onClear={clear}
              onCheckout={checkout}
            />
          </div>
        </div>
      </div>

      {/* Mobile cart drawer */}
      <AnimatePresence>
        {showCart && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCart(false)}
              className="fixed inset-0 bg-black/40 z-50 lg:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 w-80 bg-white z-50 shadow-2xl p-4 lg:hidden flex flex-col"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-display font-bold text-accent text-lg">Basket</span>
                <button onClick={() => setShowCart(false)} className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <CartPanel
                cart={cart}
                products={products}
                onIncrease={increase}
                onDecrease={decrease}
                onRemove={remove}
                onClear={clear}
                onCheckout={checkout}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile sticky cart button */}
      <AnimatePresence>
        {cartCount > 0 && !showCart && (
          <motion.div
            initial={{ y: 80 }}
            animate={{ y: 0 }}
            exit={{ y: 80 }}
            className="fixed bottom-20 left-4 right-4 z-40 lg:hidden"
          >
            <button
              onClick={() => setShowCart(true)}
              className="w-full bg-primary text-white rounded-2xl py-3.5 px-5 flex items-center justify-between shadow-2xl shadow-primary/40 font-semibold"
            >
              <span className="bg-white/20 rounded-xl px-2.5 py-0.5 text-sm">{cartCount} items</span>
              <span className="flex items-center gap-2"><ShoppingCart className="w-4 h-4" /> View Basket</span>
              <span className="font-bold">AED {cartTotal.toFixed(2)}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment modal */}
      <AnimatePresence>
        {showPayment && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPayment(false)}
              className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4"
            >
              <div onClick={e => e.stopPropagation()} className="w-full max-w-md max-h-[90vh] overflow-y-auto">
                <PaymentScreen
                  subtotal={cartSubtotal}
                  vat={cartVat}
                  delivery={cartTotal > 150 ? 0 : 10}
                  total={cartTotal + (cartTotal > 150 ? 0 : 10)}
                  onConfirm={handlePaymentConfirm}
                  onCancel={() => setShowPayment(false)}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Invoice modal */}
      <AnimatePresence>
        {lastOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md max-h-[90vh] overflow-y-auto">
              <InvoiceScreen
                order={lastOrder}
                title="Order Confirmed!"
                subtitle={`Paid · ${lastOrder.order_number}`}
                onClose={() => setLastOrder(null)}
                continueLabel="Continue Shopping"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product reviews modal */}
      <ProductReviewsModal
        product={reviewProduct}
        reviews={reviewProduct ? reviews.filter((r) => r.product_id === reviewProduct.id) : []}
        open={!!reviewProduct}
        onClose={() => setReviewProduct(null)}
        onSubmitted={refetchReviews}
      />
    </div>
  );
}