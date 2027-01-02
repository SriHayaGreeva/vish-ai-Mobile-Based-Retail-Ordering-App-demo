import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, MapPin, ChevronRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ChatMessage from '@/components/chat/ChatMessage';
import BasketCard from '@/components/chat/BasketCard';
import SubstitutionCard from '@/components/chat/SubstitutionCard';
import SlotPicker from '@/components/chat/SlotPicker';
import TypingIndicator from '@/components/chat/TypingIndicator';
import PaymentScreen from '@/components/payment/PaymentScreen';
import InvoiceScreen from '@/components/payment/InvoiceScreen';
import { base44 } from '@/api/base44Client';
import { buildBasketFromMessage } from '@/lib/groceryCatalog';

const quickPrompts = [
  "Weekly groceries for a family of 4, halal, under AED 350",
  "مكونات مچبوس لـ ٦ أشخاص",
  "6 लोगों के लिए बिरयानी सामग्री",
  "Filipino breakfast items — Sinangag, Tocino, eggs",
];

const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ar', label: 'العربية', flag: '🇦🇪' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ml', label: 'മലയാളം', flag: '🇮🇳' },
  { code: 'tl', label: 'Tagalog', flag: '🇵🇭' },
];

const DIETARY_OPTIONS = [
  { id: 'halal', label: 'Halal', emoji: '✅' },
  { id: 'no_pork', label: 'No Pork', emoji: '🚫' },
  { id: 'vegetarian', label: 'Vegetarian', emoji: '🥦' },
  { id: 'vegan', label: 'Vegan', emoji: '🌱' },
  { id: 'low_sodium', label: 'Low Sodium', emoji: '🧂' },
  { id: 'gluten_free', label: 'Gluten Free', emoji: '🌾' },
  { id: 'dairy_free', label: 'Dairy Free', emoji: '🥛' },
  { id: 'low_sugar', label: 'Low Sugar', emoji: '🍬' },
];

const EMIRATES = ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'];

// ── Onboarding wizard shown before first chat ────────────────────────────────
function OnboardingWizard({ onComplete }) {
  const [step, setStep] = useState(0); // 0=language, 1=dietary, 2=address, 3=done
  const [lang, setLang] = useState('en');
  const [dietary, setDietary] = useState(['halal']);
  const [address, setAddress] = useState({
    name: '',
    flat: '',
    building: '',
    area: '',
    emirate: 'Dubai',
    phone: '',
  });

  const toggleDiet = (id) => {
    setDietary(prev => prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]);
  };

  const addressValid = address.flat && address.area && address.emirate && address.phone;

  const steps = [
    { title: 'Choose your language', sub: 'VISH will chat with you in this language' },
    { title: 'Dietary preferences', sub: 'We\'ll only suggest products that match' },
    { title: 'Delivery address', sub: 'Used for all your orders — save once, shop forever' },
  ];

  return (
    <div className="flex-1 flex items-center justify-center p-4 bg-gradient-to-b from-secondary/30 to-background overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-xl border border-border w-full max-w-md overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-accent to-accent/80 px-6 pt-6 pb-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-display font-bold text-lg leading-tight">Welcome to VISH</p>
              <p className="text-white/60 text-xs">Quick setup — takes 30 seconds</p>
            </div>
          </div>
          {/* Progress */}
          <div className="flex gap-1.5">
            {[0, 1, 2].map(i => (
              <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= step ? 'bg-primary' : 'bg-white/20'}`} />
            ))}
          </div>
        </div>

        <div className="p-6">
          {step < 3 && (
            <div className="mb-5">
              <h2 className="font-heading font-bold text-accent text-base">{steps[step].title}</h2>
              <p className="text-xs text-muted-foreground mt-0.5">{steps[step].sub}</p>
            </div>
          )}

          {/* Step 0: Language */}
          {step === 0 && (
            <div className="space-y-2">
              {LANGUAGES.map(l => (
                <button
                  key={l.code}
                  onClick={() => setLang(l.code)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${
                    lang === l.code ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'
                  }`}
                >
                  <span className="text-xl">{l.flag}</span>
                  <span className={`font-medium text-sm ${lang === l.code ? 'text-primary' : 'text-accent'}`}>{l.label}</span>
                  {lang === l.code && <CheckCircle className="w-4 h-4 text-primary ml-auto" />}
                </button>
              ))}
            </div>
          )}

          {/* Step 1: Dietary */}
          {step === 1 && (
            <div className="grid grid-cols-2 gap-2">
              {DIETARY_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => toggleDiet(opt.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm transition-all ${
                    dietary.includes(opt.id)
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-800 font-medium'
                      : 'border-border hover:border-emerald-200 text-muted-foreground'
                  }`}
                >
                  <span>{opt.emoji}</span>
                  <span>{opt.label}</span>
                  {dietary.includes(opt.id) && <CheckCircle className="w-3.5 h-3.5 text-emerald-500 ml-auto" />}
                </button>
              ))}
            </div>
          )}

          {/* Step 2: Address */}
          {step === 2 && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Flat / Villa No. *</label>
                  <Input
                    placeholder="e.g. 12B"
                    value={address.flat}
                    onChange={e => setAddress(a => ({ ...a, flat: e.target.value }))}
                    className="rounded-xl h-10 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Building / Street</label>
                  <Input
                    placeholder="e.g. Al Reef Tower"
                    value={address.building}
                    onChange={e => setAddress(a => ({ ...a, building: e.target.value }))}
                    className="rounded-xl h-10 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1 block">Area / Neighbourhood *</label>
                <Input
                  placeholder="e.g. Dubai Marina, JLT, Downtown…"
                  value={address.area}
                  onChange={e => setAddress(a => ({ ...a, area: e.target.value }))}
                  className="rounded-xl h-10 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1 block">Emirate *</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {EMIRATES.map(em => (
                    <button
                      key={em}
                      onClick={() => setAddress(a => ({ ...a, emirate: em }))}
                      className={`py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                        address.emirate === em ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1 block">Mobile Number (UAE) *</label>
                <Input
                  placeholder="+971 50 123 4567"
                  value={address.phone}
                  onChange={e => setAddress(a => ({ ...a, phone: e.target.value }))}
                  className="rounded-xl h-10 text-sm"
                />
              </div>
              <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Used for delivery only — you can change this anytime in Profile
              </p>
            </div>
          )}

          {/* Step 3: Done */}
          {step === 3 && (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-primary" />
              </div>
              <h2 className="font-display font-bold text-xl text-accent mb-2">You're all set! 🎉</h2>
              <p className="text-sm text-muted-foreground mb-1">
                Delivering to <strong>{address.flat}{address.building ? `, ${address.building}` : ''}, {address.area}, {address.emirate}</strong>
              </p>
              <p className="text-xs text-muted-foreground">
                {dietary.length > 0 ? `Diet: ${dietary.map(d => DIETARY_OPTIONS.find(o => o.id === d)?.label).join(', ')}` : 'No dietary filters set'}
              </p>
            </div>
          )}

          {/* Nav buttons */}
          <div className="flex gap-3 mt-5">
            {step > 0 && step < 3 && (
              <Button variant="outline" onClick={() => setStep(s => s - 1)} className="flex-1 rounded-xl">Back</Button>
            )}
            {step < 2 && (
              <Button onClick={() => setStep(s => s + 1)} className="flex-1 rounded-xl">
                {step === 1 && dietary.length === 0 ? 'Skip' : 'Next'} <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
            {step === 2 && (
              <Button
                onClick={() => setStep(3)}
                disabled={!addressValid}
                className="flex-1 rounded-xl"
              >
                Save Address <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
            {step === 3 && (
              <Button
                onClick={() => onComplete({ lang, dietary, address })}
                className="w-full rounded-xl shadow-lg shadow-primary/25"
              >
                <Sparkles className="w-4 h-4 mr-2" /> Start Shopping with VISH
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ── Main Chat ────────────────────────────────────────────────────────────────
export default function Chat() {
  const [onboarded, setOnboarded] = useState(false);
  const [userPrefs, setUserPrefs] = useState(null);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [basketItems, setBasketItems] = useState([]);
  const [budget, setBudget] = useState(0);
  const [step, setStep] = useState('chat');
  const [pendingSlot, setPendingSlot] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Load persisted prefs on mount — skip onboarding if address already saved
  useEffect(() => {
    (async () => {
      try {
        const user = await base44.auth.me();
        if (user?.vish_address) {
          setUserPrefs({
            lang: user.vish_lang || 'en',
            dietary: user.vish_dietary || ['halal'],
            address: user.vish_address,
          });
          setOnboarded(true);
          setMessages([{
            role: 'assistant',
            content: `Welcome back! 👋\n\nDelivering to **${user.vish_address.flat ? user.vish_address.flat + ', ' : ''}${user.vish_address.area}, ${user.vish_address.emirate}**\n\nTell me what you need!`,
            type: 'text',
          }]);
        }
      } catch (e) { /* not logged in yet */ }
    })();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, step]);

  const handleOnboardingComplete = async (prefs) => {
    setUserPrefs(prefs);
    setOnboarded(true);
    // Persist address & preferences to user account
    try {
      await base44.auth.updateMe({
        vish_address: prefs.address,
        vish_dietary: prefs.dietary,
        vish_lang: prefs.lang,
      });
    } catch (e) { /* non-blocking */ }
    const dietList = prefs.dietary.map(d => DIETARY_OPTIONS.find(o => o.id === d)?.label).filter(Boolean).join(', ');
    setMessages([{
      role: 'assistant',
      content: `مرحباً! I'm VISH, your personal shopping assistant 🛒\n\nDelivering to **${prefs.address.flat ? prefs.address.flat + ', ' : ''}${prefs.address.area}, ${prefs.address.emirate}**${dietList ? `\nPreferences: ${dietList}` : ''}\n\nTell me what you need and I'll build your basket — in any language!`,
      type: 'text',
    }]);
  };

  const addMessage = (role, content, type = 'text') => {
    setMessages(prev => [...prev, { role, content, type, timestamp: new Date().toISOString() }]);
  };

  const simulateResponse = async (userMessage) => {
    setIsTyping(true);
    await new Promise(r => setTimeout(r, 1200));

    addMessage('assistant', "I'm building your basket now! 🛒 Scanning 800+ articles across 3 nearby stores...");
    setIsTyping(false);

    await new Promise(r => setTimeout(r, 1800));
    setIsTyping(true);
    await new Promise(r => setTimeout(r, 1000));

    const { basket, budget: detectedBudget, substitution } = buildBasketFromMessage(
      userMessage,
      userPrefs?.dietary || []
    );

    const total = basket.reduce((s, i) => s + i.price * i.quantity, 0);
    const subNote = substitution
      ? ` — 1 substitution needs your approval`
      : '';
    addMessage('assistant', `Found **${basket.length} items** (AED ${total.toFixed(2)})${subNote}. Here's your basket:`);
    setIsTyping(false);
    setBasketItems(basket);
    setBudget(detectedBudget);
    // store substitution for later step
    if (substitution) {
      window.__vishSub = substitution;
    }
    setStep('basket');
  };

  const handleSend = () => {
    if (!input.trim()) return;
    addMessage('user', input.trim());
    const msg = input.trim();
    setInput('');
    simulateResponse(msg);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const getTotal = () => basketItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleUpdateQuantity = (index, newQty) => {
    if (newQty < 1) return;
    setBasketItems(prev => prev.map((item, i) => i === index ? { ...item, quantity: newQty } : item));
  };

  const handleConfirmBasket = () => {
    setStep('address_confirm');
    addMessage('system', 'Basket confirmed! Please confirm your delivery address.');
  };

  const handleAddressConfirmed = () => {
    const sub = window.__vishSub;
    if (sub) {
      setStep('substitution');
      addMessage('system', 'Reviewing substitutions...');
    } else {
      setStep('slot');
      addMessage('assistant', 'Now choose your delivery or pickup slot.');
    }
  };

  const handleSubApprove = () => {
    setStep('slot');
    addMessage('assistant', 'Substitution approved ✅ Now choose your delivery or pickup slot.');
  };

  const handleSubReject = () => {
    setBasketItems(prev => prev.filter(item => !item.is_substitution));
    setStep('slot');
    addMessage('assistant', 'Substitution removed. Choose your delivery or pickup slot.');
  };

  const handleSlotConfirm = (mode, slotText) => {
    if (mode === 'delivery' && getTotal() < 40) {
      addMessage('system', `⚠️ Minimum order for delivery is AED 40. Your basket is AED ${getTotal().toFixed(2)} — add AED ${(40 - getTotal()).toFixed(2)} more or choose pickup.`);
      return;
    }
    setPendingSlot({ mode, slotText });
    setStep('payment');
    addMessage('assistant', `Got it — ${mode === 'delivery' ? 'delivery' : 'pickup'} ${slotText}. Pick a payment method to confirm your order.`);
  };

  const handlePaymentConfirm = async (paymentMethod) => {
    if (!pendingSlot) return;
    const { mode, slotText } = pendingSlot;
    setStep('invoice');

    const addr = userPrefs?.address;
    const deliveryLine = mode === 'delivery' && addr
      ? `Delivering to ${addr.flat ? addr.flat + ', ' : ''}${addr.area}, ${addr.emirate}`
      : `Pickup: ${slotText}`;
    addMessage('system', `Payment via ${paymentMethod} confirmed. Order placed! ${deliveryLine}`);

    const orderNum = `BM-${Date.now().toString().slice(-6)}`;
    const total = getTotal();
    const items = basketItems.map(it => ({
      product_id: it.product_id || it.id,
      product_name: it.name || it.product_name,
      quantity: it.quantity,
      price: it.price,
      is_substitution: !!it.is_substitution,
    }));
    const subtotal = items.reduce((s, it) => s + (it.price || 0) * it.quantity, 0);
    const vat = subtotal * 0.05;

    try {
      const lastMsg = messages.find(m => m.role === 'user');
      const me = await base44.auth.me().catch(() => null);
      const order = await base44.entities.Order.create({
        order_number: orderNum,
        status: 'confirmed',
        items,
        total_amount: total,
        budget_cap: budget,
        fulfilment_type: mode,
        delivery_slot: slotText,
        language: userPrefs?.lang || 'en',
        original_request: lastMsg?.content || '',
      });
      setLastOrder({
        ...order,
        subtotal,
        vat,
        delivery_fee: 0,
        customer_name: me?.full_name,
        customer_email: me?.email,
        address: addr,
      });
      addMessage('assistant', `Your order #${orderNum} is confirmed! 🎉\n\n📦 ${deliveryLine}\n🕐 ${slotText}\n\nYour tax invoice is ready to download or email below. You can also track it in the **Orders** tab.\n\nشكراً! 🙏`);
    } catch (e) {
      console.error('Failed to save order', e);
      addMessage('system', '⚠️ Order could not be saved — please try again.');
      setStep('slot');
    }
  };

  // Show onboarding wizard first
  if (!onboarded) {
    return (
      <div className="h-screen flex flex-col bg-background">
        <div className="bg-card border-b border-border px-4 py-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-heading font-semibold text-accent">VISH</h1>
            <p className="text-xs text-emerald-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block" />
              Online — Example Retail
            </p>
          </div>
        </div>
        <OnboardingWizard onComplete={handleOnboardingComplete} />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-3 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-heading font-semibold text-accent">VISH</h1>
            <p className="text-xs text-emerald-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block" />
              Online — Example Retail
            </p>
          </div>
        </div>
        {/* Address pill */}
        {userPrefs?.address && (
          <div className="flex items-center gap-1.5 bg-secondary/60 rounded-full px-3 py-1.5 text-xs text-muted-foreground max-w-[180px] overflow-hidden">
            <MapPin className="w-3 h-3 flex-shrink-0 text-primary" />
            <span className="truncate">{userPrefs.address.area}, {userPrefs.address.emirate}</span>
          </div>
        )}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((msg, i) => (
            <ChatMessage key={i} message={msg} />
          ))}
        </AnimatePresence>

        {isTyping && <TypingIndicator />}

        {step === 'basket' && basketItems.length > 0 && (
          <BasketCard
            items={basketItems}
            budget={budget}
            total={getTotal()}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleUpdateQuantity}
            onConfirm={handleConfirmBasket}
          />
        )}

        {step === 'address_confirm' && userPrefs?.address && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-border rounded-2xl p-4 max-w-md mx-auto"
          >
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-5 h-5 text-primary" />
              <h3 className="font-heading font-bold text-accent text-sm">Delivery Address</h3>
            </div>
            <div className="bg-secondary/40 rounded-xl p-3 mb-4">
              <p className="text-sm font-medium text-accent">
                {userPrefs.address.flat}{userPrefs.address.building ? ', ' + userPrefs.address.building : ''}
              </p>
              <p className="text-sm text-muted-foreground">{userPrefs.address.area}, {userPrefs.address.emirate}</p>
              <p className="text-xs text-muted-foreground mt-1">📱 {userPrefs.address.phone}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAddressConfirmed} className="flex-1 rounded-xl">Confirm & Continue</Button>
              <Button variant="outline" onClick={() => window.location.href = '/profile'} className="rounded-xl text-xs">Edit in Profile</Button>
            </div>
          </motion.div>
        )}

        {step === 'address_confirm' && !userPrefs?.address && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-amber-50 border border-amber-200 rounded-2xl p-4 max-w-md mx-auto"
          >
            <p className="text-sm text-amber-800 mb-3">⚠️ No delivery address saved. Please add one in your Profile first.</p>
            <Button onClick={() => window.location.href = '/profile'} className="w-full rounded-xl">Go to Profile</Button>
          </motion.div>
        )}

        {step === 'substitution' && (() => {
          const sub = window.__vishSub || {
            original: { name: 'Al Rawabi Laban 1L', price: 5.50 },
            substitute: { name: 'Al Ain Laban 1L', price: 5.25 },
          };
          return (
            <SubstitutionCard
              original={sub.original}
              substitute={sub.substitute}
              onApprove={handleSubApprove}
              onReject={handleSubReject}
            />
          );
        })()}

        {step === 'slot' && (
          <SlotPicker onConfirm={handleSlotConfirm} />
        )}

        {step === 'payment' && pendingSlot && (
          <PaymentScreen
            subtotal={basketItems.reduce((s, it) => s + (it.price || 0) * it.quantity, 0)}
            vat={basketItems.reduce((s, it) => s + (it.price || 0) * it.quantity * 0.05, 0)}
            delivery={0}
            total={getTotal()}
            onConfirm={handlePaymentConfirm}
            onCancel={() => setStep('slot')}
          />
        )}

        {step === 'invoice' && lastOrder && (
          <InvoiceScreen
            order={lastOrder}
            title="Order Confirmed!"
            subtitle={`Paid · ${lastOrder.order_number}`}
            onClose={() => {
              setStep('chat');
              setBasketItems([]);
              setLastOrder(null);
              setPendingSlot(null);
            }}
            continueLabel="Continue Shopping"
          />
        )}
      </div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {quickPrompts.map((prompt, i) => (
              <button
                key={i}
                onClick={() => { setInput(prompt); addMessage('user', prompt); simulateResponse(prompt); }}
                className="flex-shrink-0 bg-card border border-border rounded-xl px-3 py-2 text-xs text-muted-foreground hover:border-primary/30 hover:text-accent transition-all"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 bg-card border-t border-border">
        <div className="flex items-center gap-2 bg-secondary/50 rounded-2xl px-4 py-1">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tell VISH what you need…"
            className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm"
          />
          <Button
            onClick={handleSend}
            size="icon"
            className="rounded-xl h-9 w-9 flex-shrink-0"
            disabled={!input.trim()}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}