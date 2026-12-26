import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Settings, Home, AlertTriangle, MapPin, Coins, ArrowLeft, LifeBuoy } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import CustomerHome from '@/components/customer/CustomerHome';
import CustomerOrders from '@/components/customer/CustomerOrders';
import CustomerSettings from '@/components/customer/CustomerSettings';
import NearestStore from '@/components/customer/NearestStore';
import CustomerLoyalty from '@/components/customer/CustomerLoyalty';
import CustomerSupport from '@/components/customer/CustomerSupport';
import AamadmiLogo from '../components/AamadmiLogo';

const NAV = [
  { id: 'home', label: 'Shop', icon: Home },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'loyalty', label: 'Rewards', icon: Coins },
  { id: 'stores', label: 'Stores', icon: MapPin },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function CustomerApp() {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [budgetAlert, setBudgetAlert] = useState(null);
  const [selectedStore, setSelectedStore] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('vish_store')); } catch { return null; }
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const [me, allOrders] = await Promise.all([
        base44.auth.me(),
        base44.entities.Order.filter({ created_by_id: (await base44.auth.me()).id }, '-created_date', 50),
      ]);
      setUser(me);
      setOrders(allOrders);

      // Check budget alerts
      const now = new Date();
      const thisMonth = allOrders.filter(o => {
        const d = new Date(o.created_date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && o.status !== 'cancelled';
      });
      const monthTotal = thisMonth.reduce((s, o) => s + (o.total_amount || 0), 0);

      if (me.monthly_budget && monthTotal > me.monthly_budget) {
        setBudgetAlert({ type: 'monthly', spent: monthTotal, limit: me.monthly_budget });
      }
    } catch (e) { console.error(e); }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-accent to-accent/90 text-white px-5 py-4 flex items-center justify-between" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1rem)' }}>
        <div className="flex items-center gap-2.5">
          {activeTab !== 'home' && (
            <button onClick={() => setActiveTab('home')} className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors mr-1">
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <AamadmiLogo className="h-9 w-auto rounded-lg" />
          <div>
            <p className="font-heading font-bold text-base">VISH</p>
            <p className="text-white/60 text-[10px]">
              {selectedStore ? `📍 ${selectedStore.name}` : 'Smart Grocery · UAE'}
            </p>
          </div>
        </div>
        {user && (
          <div className="flex items-center gap-2">
            {budgetAlert && (
              <div className="flex items-center gap-1 bg-red-500/20 text-red-300 text-[10px] px-2 py-1 rounded-full">
                <AlertTriangle className="w-3 h-3" /> Over budget
              </div>
            )}
            <button
              onClick={() => setActiveTab('support')}
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${activeTab === 'support' ? 'bg-primary text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
              <LifeBuoy className="w-4 h-4" />
            </button>
            <div className="w-8 h-8 rounded-full bg-primary/30 flex items-center justify-center font-bold text-sm">
              {(user.full_name || user.email || '?')[0].toUpperCase()}
            </div>
          </div>
        )}
      </div>

      {/* Budget Alert Banner */}
      <AnimatePresence>
        {budgetAlert && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-red-500 text-white px-4 py-2.5 flex items-center justify-between"
          >
            <div className="flex items-center gap-2 text-xs">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>Monthly budget exceeded! Spent <strong>AED {budgetAlert.spent.toFixed(0)}</strong> of AED {budgetAlert.limit} limit</span>
            </div>
            <button onClick={() => setActiveTab('spend')} className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full whitespace-nowrap ml-2">View Analysis</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-20">
        {activeTab === 'home' && <CustomerHome user={user} orders={orders} onOrderPlaced={loadUserData} />}
        {activeTab === 'orders' && <CustomerOrders orders={orders} onRefresh={loadUserData} />}
        {activeTab === 'loyalty' && <CustomerLoyalty user={user} orders={orders} />}
        {activeTab === 'stores' && <NearestStore onSelect={(store) => { sessionStorage.setItem('vish_store', JSON.stringify(store)); setSelectedStore(store); setActiveTab('home'); }} />}
        {activeTab === 'settings' && <CustomerSettings user={user} onUpdate={loadUserData} />}
        {activeTab === 'support' && <CustomerSupport user={user} />}
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border backdrop-blur-xl z-20 pb-safe">
        <div className="flex">
          {NAV.map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 transition-all ${activeTab === item.id ? 'text-primary' : 'text-muted-foreground'}`}>
              <item.icon className={`w-5 h-5 transition-transform ${activeTab === item.id ? 'scale-110' : ''}`} />
              <span className="text-[10px] font-semibold">{item.label}</span>
              {activeTab === item.id && <div className="absolute top-0 w-8 h-0.5 bg-primary rounded-b-full" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}