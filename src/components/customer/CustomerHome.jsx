import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Package, ChevronRight, ShoppingCart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const quickPrompts = [
  "Weekly groceries for family of 4, halal, under AED 300",
  "Biryani ingredients for 6 people",
  "Filipino breakfast — Tocino, eggs, rice",
  "Fresh fruits and vegetables for the week",
];

const STATUS_MAP = {
  building: { label: 'Building', color: 'bg-yellow-100 text-yellow-800' },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800' },
  picking: { label: 'Picking', color: 'bg-purple-100 text-purple-800' },
  out_for_delivery: { label: 'Out for Delivery', color: 'bg-orange-100 text-orange-800' },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
};

export default function CustomerHome({ user, orders }) {
  const navigate = useNavigate();
  const activeOrders = (orders || []).filter(o => !['delivered', 'collected', 'cancelled'].includes(o.status));

  const openChat = (prompt) => {
    if (prompt) sessionStorage.setItem('vish_prompt', prompt);
    navigate('/chat');
  };

  return (
    <div className="p-4 space-y-4">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-bold text-2xl text-accent">
          Hello, {user?.full_name?.split(' ')[0] || 'Shopper'} 👋
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">What shall I get for you today?</p>
      </motion.div>

      {/* Active orders */}
      {activeOrders.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Active Orders</h2>
          {activeOrders.slice(0, 2).map(order => (
            <Card key={order.id} className="border-primary/20 bg-primary/5 mb-2">
              <CardContent className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-accent">#{order.order_number}</p>
                    <p className="text-xs text-muted-foreground">{order.delivery_partner} · AED {(order.total_amount || 0).toFixed(0)}</p>
                  </div>
                </div>
                <Badge className={`text-[10px] rounded-lg ${STATUS_MAP[order.status]?.color || 'bg-gray-100 text-gray-700'}`}>
                  {STATUS_MAP[order.status]?.label || order.status}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </motion.div>
      )}

      {/* Two shopping mode buttons */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-2 gap-3">
        {/* Chat / AI style */}
        <button onClick={() => openChat()}
          className="flex flex-col items-center gap-2.5 p-4 rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 hover:border-primary/60 hover:shadow-md active:scale-95 transition-all text-left">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-sm shadow-primary/30">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-heading font-bold text-accent text-sm">AI Chat</p>
            <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">Describe what you need — VISH builds your basket</p>
          </div>
        </button>

        {/* Cart / Browse style */}
        <button onClick={() => navigate('/shop')}
          className="flex flex-col items-center gap-2.5 p-4 rounded-2xl border-2 border-border hover:border-accent/40 hover:shadow-md active:scale-95 transition-all text-left bg-gradient-to-br from-background to-secondary/30">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shadow-sm shadow-accent/20">
            <ShoppingCart className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-heading font-bold text-accent text-sm">Browse & Cart</p>
            <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">Browse products and add to cart manually</p>
          </div>
        </button>
      </motion.div>

      {/* Quick prompts */}
      <div>
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Quick Ideas</p>
        <div className="grid grid-cols-1 gap-2">
          {quickPrompts.map((p, i) => (
            <button key={i} onClick={() => openChat(p)}
              className="text-left text-xs px-3 py-2.5 rounded-xl border border-border hover:border-primary/40 hover:bg-primary/5 text-muted-foreground hover:text-accent transition-all flex items-center justify-between group">
              <span>{p}</span>
              <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-60 transition-opacity flex-shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}