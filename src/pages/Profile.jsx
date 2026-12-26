import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Globe, MapPin, Heart, Shield, LogOut, ChevronRight, Settings, Bell, CreditCard, Plus, Edit2, Check, X, UserPlus } from 'lucide-react';
import ChangeContactOTP from '@/components/profile/ChangeContactOTP';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { base44 } from '@/api/base44Client';

const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'ar', name: 'العربية', flag: '🇦🇪' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ml', name: 'മലയാളം', flag: '🇮🇳' },
  { code: 'tl', name: 'Tagalog', flag: '🇵🇭' },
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

const EMPTY_ADDRESS = { label: '', flat: '', building: '', area: '', emirate: 'Dubai', phone: '' };

function AddressForm({ address = EMPTY_ADDRESS, onSave, onCancel }) {
  const [form, setForm] = useState(address);
  const valid = form.flat && form.area && form.emirate && form.phone;

  return (
    <div className="space-y-3 bg-secondary/30 rounded-2xl p-4 border border-border">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-muted-foreground mb-1 block">Label</label>
          <Input placeholder="Home / Work / Mum's" value={form.label} onChange={e => setForm(f => ({...f, label: e.target.value}))} className="rounded-xl h-9 text-sm" />
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground mb-1 block">Flat / Villa *</label>
          <Input placeholder="12B" value={form.flat} onChange={e => setForm(f => ({...f, flat: e.target.value}))} className="rounded-xl h-9 text-sm" />
        </div>
      </div>
      <div>
        <label className="text-xs font-semibold text-muted-foreground mb-1 block">Building / Street</label>
        <Input placeholder="Al Reef Tower, Marina Walk" value={form.building} onChange={e => setForm(f => ({...f, building: e.target.value}))} className="rounded-xl h-9 text-sm" />
      </div>
      <div>
        <label className="text-xs font-semibold text-muted-foreground mb-1 block">Area / Neighbourhood *</label>
        <Input placeholder="Dubai Marina, JLT, Downtown…" value={form.area} onChange={e => setForm(f => ({...f, area: e.target.value}))} className="rounded-xl h-9 text-sm" />
      </div>
      <div>
        <label className="text-xs font-semibold text-muted-foreground mb-1 block">Emirate *</label>
        <div className="grid grid-cols-3 gap-1">
          {EMIRATES.map(em => (
            <button key={em} onClick={() => setForm(f => ({...f, emirate: em}))}
              className={`py-1.5 px-2 rounded-lg border text-xs font-medium transition-all ${form.emirate === em ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
              {em}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="text-xs font-semibold text-muted-foreground mb-1 block">Mobile (UAE) *</label>
        <Input placeholder="+971 50 123 4567" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} className="rounded-xl h-9 text-sm" />
      </div>
      <div className="flex gap-2 pt-1">
        <Button variant="outline" size="sm" onClick={onCancel} className="flex-1 rounded-xl"><X className="w-3.5 h-3.5 mr-1" /> Cancel</Button>
        <Button size="sm" disabled={!valid} onClick={() => onSave(form)} className="flex-1 rounded-xl"><Check className="w-3.5 h-3.5 mr-1" /> Save Address</Button>
      </div>
    </div>
  );
}

export default function Profile() {
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedDiet, setSelectedDiet] = useState(['halal']);
  const [selectedLang, setSelectedLang] = useState('en');
  const [notifications, setNotifications] = useState(true);
  const [autoSub, setAutoSub] = useState(true);
  const [addresses, setAddresses] = useState([]);
  const [addingAddress, setAddingAddress] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePassword, setInvitePassword] = useState('');
  const [inviteRole, setInviteRole] = useState('user');
  const [inviteStatus, setInviteStatus] = useState(null); // null | 'sending' | 'success' | 'error'

  const generateTempEmail = () => {
    const rand = Math.random().toString(36).slice(2, 8);
    setInviteEmail(`user_${rand}@barakahmart.local`);
  };

  const sendInvite = async () => {
    if (!inviteEmail.trim()) return;
    setInviteStatus('sending');
    try {
      await base44.users.inviteUser(inviteEmail.trim(), inviteRole);
      setInviteStatus('success');
      setInviteEmail('');
      setInvitePassword('');
      setTimeout(() => { setShowInvite(false); setInviteStatus(null); }, 2000);
    } catch (e) {
      setInviteStatus('error');
    }
  };

  // Load persisted data from user account
  useEffect(() => {
    (async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
        if (user?.vish_dietary) setSelectedDiet(user.vish_dietary);
        if (user?.vish_lang) setSelectedLang(user.vish_lang);
        if (user?.vish_addresses) setAddresses(user.vish_addresses);
        else if (user?.vish_address) setAddresses([{ ...user.vish_address, id: 1, label: 'Default', isDefault: true }]);
      } catch (e) { /* */ }
    })();
  }, []);

  const persist = async (updatedAddresses, diet, lang) => {
    try {
      const payload = { vish_addresses: updatedAddresses, vish_dietary: diet, vish_lang: lang };
      if (updatedAddresses.length > 0) {
        const def = updatedAddresses.find(a => a.isDefault) || updatedAddresses[0];
        payload.vish_address = { flat: def.flat, building: def.building, area: def.area, emirate: def.emirate, phone: def.phone };
      }
      await base44.auth.updateMe(payload);
    } catch (e) { /* non-blocking */ }
  };

  const toggleDiet = (id) => {
    const next = selectedDiet.includes(id) ? selectedDiet.filter(p => p !== id) : [...selectedDiet, id];
    setSelectedDiet(next);
    persist(addresses, next, selectedLang);
  };

  const saveAddress = (form) => {
    let updated;
    if (editingId) {
      updated = addresses.map(a => a.id === editingId ? { ...a, ...form } : a);
      setAddresses(updated);
      setEditingId(null);
    } else {
      updated = [...addresses, { ...form, id: Date.now(), isDefault: addresses.length === 0 }];
      setAddresses(updated);
      setAddingAddress(false);
    }
    persist(updated, selectedDiet, selectedLang);
  };

  const setDefault = (id) => {
    const updated = addresses.map(a => ({ ...a, isDefault: a.id === id }));
    setAddresses(updated);
    persist(updated, selectedDiet, selectedLang);
  };

  const deleteAddress = (id) => {
    const updated = addresses.filter(a => a.id !== id);
    setAddresses(updated);
    setAddingAddress(false);
    persist(updated, selectedDiet, selectedLang);
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto pb-24">
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-accent">Profile & Preferences</h1>
        <p className="text-sm text-muted-foreground mt-1">VISH uses these settings for every order</p>
      </div>

      {/* User card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-border/50 mb-5">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-amber-500 flex items-center justify-center flex-shrink-0">
                <User className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-heading font-bold text-lg text-accent">Barakah Mart Shopper</h2>
                <p className="text-sm text-muted-foreground">Loyalty Member since 2023</p>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <Badge className="bg-primary/10 text-primary rounded-lg text-xs">⭐ Gold Member</Badge>
                  <Badge variant="outline" className="rounded-lg text-xs">2,450 Points</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Delivery Addresses */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <Card className="border-border/50 mb-5">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-accent text-sm">Delivery Addresses</h3>
                  <p className="text-xs text-muted-foreground">VISH uses the default for all orders</p>
                </div>
              </div>
              {!addingAddress && !editingId && (
                <button onClick={() => setAddingAddress(true)} className="flex items-center gap-1 text-xs text-primary font-semibold hover:text-primary/80 transition-colors">
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              )}
            </div>

            <div className="space-y-2">
              {addresses.map(addr => (
                editingId === addr.id ? (
                  <AddressForm key={addr.id} address={addr} onSave={saveAddress} onCancel={() => setEditingId(null)} />
                ) : (
                  <div key={addr.id} className={`rounded-2xl border-2 p-3 transition-all ${addr.isDefault ? 'border-primary bg-primary/5' : 'border-border'}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          {addr.label && <span className="text-xs font-bold text-accent">{addr.label}</span>}
                          {addr.isDefault && <span className="text-[10px] bg-primary text-white px-1.5 py-0.5 rounded-full font-semibold">Default</span>}
                        </div>
                        <p className="text-sm text-accent">{addr.flat}{addr.building ? `, ${addr.building}` : ''}</p>
                        <p className="text-xs text-muted-foreground">{addr.area}, {addr.emirate}</p>
                        <p className="text-xs text-muted-foreground">{addr.phone}</p>
                      </div>
                      <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
                        <button onClick={() => setEditingId(addr.id)} className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
                          <Edit2 className="w-3 h-3 text-muted-foreground" />
                        </button>
                        {!addr.isDefault && (
                          <>
                            <button onClick={() => setDefault(addr.id)} className="text-[10px] text-primary font-semibold border border-primary/30 px-2 py-1 rounded-lg hover:bg-primary/5">
                              Set default
                            </button>
                            <button onClick={() => deleteAddress(addr.id)} className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center hover:bg-red-100 transition-colors">
                              <X className="w-3 h-3 text-red-400" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )
              ))}
              {addingAddress && (
                <AddressForm onSave={saveAddress} onCancel={() => setAddingAddress(false)} />
              )}
              {addresses.length === 0 && !addingAddress && (
                <div className="text-center py-6">
                  <MapPin className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No delivery address saved yet</p>
                  <button onClick={() => setAddingAddress(true)} className="text-primary text-sm font-semibold mt-1 hover:underline">+ Add your address</button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Language */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="border-border/50 mb-5">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-heading font-semibold text-accent text-sm">Language</h3>
                <p className="text-xs text-muted-foreground">VISH will talk to you in this language</p>
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => { setSelectedLang(lang.code); persist(addresses, selectedDiet, lang.code); }}
                  className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl border-2 text-xs font-medium transition-all ${
                    selectedLang === lang.code ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'
                  }`}
                >
                  <span className="text-lg">{lang.flag}</span>
                  <span>{lang.name}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Dietary preferences */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <Card className="border-border/50 mb-5">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Heart className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-heading font-semibold text-accent text-sm">Dietary Preferences</h3>
                <p className="text-xs text-muted-foreground">VISH filters products based on these</p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {DIETARY_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => toggleDiet(opt.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 text-xs font-medium transition-all ${
                    selectedDiet.includes(opt.id)
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                      : 'border-border text-muted-foreground hover:border-emerald-200'
                  }`}
                >
                  <span>{opt.emoji}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Settings */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card className="border-border/50 mb-5">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <Settings className="w-4 h-4" />
              </div>
              <h3 className="font-heading font-semibold text-accent text-sm">VISH Settings</h3>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-border/50">
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">Order notifications</span>
              </div>
              <Switch checked={notifications} onCheckedChange={setNotifications} />
            </div>

            <div className="flex items-center justify-between py-2 border-b border-border/50">
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-muted-foreground" />
                <div>
                  <span className="text-sm">Auto-approve substitutions</span>
                  <p className="text-xs text-muted-foreground">Within same brand/category</p>
                </div>
              </div>
              <Switch checked={autoSub} onCheckedChange={setAutoSub} />
            </div>

            <div className="flex items-center justify-between py-2 cursor-pointer hover:bg-secondary/30 -mx-2 px-2 rounded-lg transition-colors">
              <div className="flex items-center gap-3">
                <CreditCard className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">Payment methods</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Change Email / Mobile with OTP */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="mb-5">
        <ChangeContactOTP
          currentEmail={currentUser?.email || ''}
          currentMobile={currentUser?.mobile || ''}
          onSaved={async () => { const u = await base44.auth.me(); setCurrentUser(u); }}
        />
      </motion.div>

      {/* Invite User */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mb-4">
        {!showInvite ? (
          <Button onClick={() => setShowInvite(true)} variant="outline" className="w-full rounded-xl border-primary/30 text-primary hover:bg-primary/5">
            <UserPlus className="w-4 h-4 mr-2" /> Create / Invite User
          </Button>
        ) : (
          <Card className="border-border/50">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <UserPlus className="w-4 h-4 text-primary" />
                <h3 className="font-heading font-semibold text-accent text-sm">Invite New User</h3>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1 block">Email Address</label>
                <div className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="user@example.com"
                    value={inviteEmail}
                    onChange={e => setInviteEmail(e.target.value)}
                    className="rounded-xl h-9 text-sm flex-1"
                  />
                  <button onClick={generateTempEmail} className="text-[10px] text-primary font-semibold border border-primary/30 px-2 py-1 rounded-lg hover:bg-primary/5 whitespace-nowrap">
                    Auto
                  </button>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1 block">Password</label>
                <Input
                  type="password"
                  placeholder="Set initial password"
                  value={invitePassword}
                  onChange={e => setInvitePassword(e.target.value)}
                  className="rounded-xl h-9 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1 block">Role</label>
                <div className="flex gap-2">
                  {['user', 'admin'].map(r => (
                    <button key={r} onClick={() => setInviteRole(r)}
                      className={`flex-1 py-2 rounded-xl border-2 text-xs font-semibold capitalize transition-all ${inviteRole === r ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              {inviteStatus === 'success' && <p className="text-xs text-emerald-600 font-semibold">✅ Invite sent successfully!</p>}
              {inviteStatus === 'error' && <p className="text-xs text-red-500 font-semibold">❌ Failed to send invite. Try again.</p>}
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => { setShowInvite(false); setInviteStatus(null); setInviteEmail(''); }} className="flex-1 rounded-xl">Cancel</Button>
                <Button size="sm" onClick={sendInvite} disabled={!inviteEmail.trim() || inviteStatus === 'sending'} className="flex-1 rounded-xl">
                  {inviteStatus === 'sending' ? 'Sending…' : 'Send Invite'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>

      <Button variant="outline" className="w-full rounded-xl text-destructive hover:text-destructive border-destructive/20 hover:bg-destructive/5"
        onClick={() => base44.auth.logout()}
      >
        <LogOut className="w-4 h-4 mr-2" /> Sign Out
      </Button>
    </div>
  );
}