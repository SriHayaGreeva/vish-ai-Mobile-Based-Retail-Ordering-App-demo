import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { LogOut, Inbox, AlertOctagon, CheckCircle2, Clock, PhoneCall, Bell, Tickets, ArrowLeft } from 'lucide-react';
import TicketQueue from '@/components/support/TicketQueue';
import TicketDetail from '@/components/support/TicketDetail';
import CallLog from '@/components/support/CallLog';
import SupportBell from '@/components/support/SupportBell';
import { slaStatus } from '@/lib/supportConfig';
import { Link } from 'react-router-dom';
import AamadmiLogo from '../components/AamadmiLogo';

export default function SupportDashboard() {
  const [tickets, setTickets] = useState([]);
  const [calls, setCalls] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('queue');
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [t, c, n, u, me] = await Promise.all([
        base44.entities.SupportTicket.list('-created_date', 500),
        base44.entities.SupportCall.list('-created_date', 200),
        base44.entities.SupportNotification.list('-created_date', 100),
        base44.entities.User.list(),
        base44.auth.me(),
      ]);
      setTickets(t);
      setCalls(c);
      setNotifications(n);
      setUsers(u);
      setCurrentUser(me);
      // Auto-select first open ticket if none selected and a filter param exists
      const params = new URLSearchParams(window.location.search);
      const ticketParam = params.get('ticket');
      if (ticketParam) setSelectedTicketId(ticketParam);
      else if (t.length > 0 && !selectedTicketId) setSelectedTicketId(t.find(x => x.status === 'open')?.id || t[0].id);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [selectedTicketId]);

  useEffect(() => { loadData(); }, []);

  // Realtime subscription for new tickets
  useEffect(() => {
    const unsub = base44.entities.SupportTicket.subscribe(() => { loadData(); });
    return unsub;
  }, [loadData]);

  const selectedTicket = tickets.find(t => t.id === selectedTicketId);

  // KPIs
  const openCount = tickets.filter(t => !['resolved', 'closed', 'cancelled'].includes(t.status)).length;
  const slaBreaches = tickets.filter(t => !['resolved', 'closed', 'cancelled'].includes(t.status) && slaStatus(t.sla_deadline).breached).length;
  const resolvedToday = tickets.filter(t => {
    if (!['resolved', 'closed'].includes(t.status)) return false;
    return t.resolved_at?.slice(0, 10) === new Date().toISOString().slice(0, 10);
  }).length;
  const resolvedAll = tickets.filter(t => ['resolved', 'closed'].includes(t.status) && t.resolved_at);
  const avgResolutionHours = resolvedAll.length > 0
    ? resolvedAll.reduce((s, t) => {
        if (!t.resolved_at) return s;
        return s + (new Date(t.resolved_at) - new Date(t.created_date)) / 3600000;
      }, 0) / resolvedAll.length
    : 0;

  const tabs = [
    { id: 'queue', label: 'Ticket Queue', icon: Tickets, count: openCount },
    { id: 'calls', label: 'Call Log', icon: PhoneCall, count: calls.length },
    { id: 'notifications', label: 'Notifications', icon: Bell, count: notifications.filter(n => !n.is_read).length },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <div className="bg-accent text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link to="/admin" className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <AamadmiLogo className="h-9 w-auto rounded-lg" />
          <div>
            <p className="font-heading font-bold text-sm leading-tight">Support Console</p>
            <p className="text-white/60 text-xs">Ticket & issue resolution dashboard</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <SupportBell notifications={notifications} onRefresh={loadData} />
          <button onClick={() => base44.auth.logout()} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-accent/90 px-4 flex gap-1 sticky top-[61px] z-20">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all ${tab === t.id ? 'border-primary text-primary' : 'border-transparent text-white/60 hover:text-white/80'}`}>
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
            {t.count > 0 && <span className="bg-primary text-white text-[9px] px-1 rounded-full">{t.count}</span>}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* QUEUE TAB — KPIs + master-detail */}
          {tab === 'queue' && (
            <div className="flex-1 flex flex-col">
              {/* KPI cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4">
                {[
                  { label: 'Open Tickets', value: openCount, icon: Inbox, color: 'text-blue-600', bg: 'bg-blue-50' },
                  { label: 'SLA Breaches', value: slaBreaches, icon: AlertOctagon, color: slaBreaches > 0 ? 'text-red-500' : 'text-emerald-600', bg: slaBreaches > 0 ? 'bg-red-50' : 'bg-emerald-50' },
                  { label: 'Resolved Today', value: resolvedToday, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                  { label: 'Avg Resolution', value: `${avgResolutionHours.toFixed(1)}h`, icon: Clock, color: 'text-violet-600', bg: 'bg-violet-50' },
                ].map((kpi, i) => (
                  <div key={i} className="bg-white rounded-xl border border-border/50 p-4">
                    <div className={`w-8 h-8 rounded-xl ${kpi.bg} flex items-center justify-center mb-2`}>
                      <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
                    </div>
                    <p className="text-2xl font-display font-bold text-accent">{kpi.value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{kpi.label}</p>
                  </div>
                ))}
              </div>

              {/* Master-detail layout */}
              <div className="flex-1 flex border-t border-border/50 min-h-0">
                {/* Left: queue */}
                <div className="w-full md:w-96 border-r border-border/50 bg-white flex flex-col shrink-0">
                  <TicketQueue tickets={tickets} users={users} loading={false} selectedId={selectedTicketId} onSelect={setSelectedTicketId} />
                </div>
                {/* Right: detail */}
                <div className="hidden md:flex flex-1 bg-white min-h-0">
                  <TicketDetail ticket={selectedTicket} users={users} currentUser={currentUser} onRefresh={loadData} />
                </div>
              </div>

              {/* Mobile detail overlay */}
              {selectedTicket && (
                <div className="md:hidden fixed inset-0 z-50 bg-black/40 flex items-end">
                  <div className="w-full bg-white h-[92vh] rounded-t-2xl flex flex-col">
                    <div className="flex items-center justify-between p-3 border-b border-border/50">
                      <span className="text-xs font-semibold text-muted-foreground" onClick={() => setSelectedTicketId(null)}>Back to list</span>
                      <button onClick={() => setSelectedTicketId(null)} className="text-muted-foreground">✕</button>
                    </div>
                    <div className="flex-1 min-h-0">
                      <TicketDetail ticket={selectedTicket} users={users} currentUser={currentUser} onRefresh={loadData} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CALLS TAB */}
          {tab === 'calls' && (
            <div className="flex-1 p-4 max-w-5xl mx-auto w-full">
              <CallLog calls={calls} loading={false} onRefresh={loadData} />
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {tab === 'notifications' && (
            <div className="flex-1 p-4 max-w-2xl mx-auto w-full">
              <NotificationsPanel notifications={notifications} onRefresh={loadData} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Inline lightweight notifications panel for the tab
function NotificationsPanel({ notifications, onRefresh }) {
  const sorted = [...notifications].sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
  return (
    <div className="space-y-2">
      {sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
          <Bell className="w-8 h-8 mb-2 opacity-30" />
          <p className="text-sm">No notifications.</p>
        </div>
      ) : sorted.map(n => (
        <div key={n.id} className={`bg-white rounded-xl border p-3 ${!n.is_read ? 'border-primary/40 bg-primary/5' : 'border-border/50'}`}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-accent">{n.title}</span>
            {!n.is_read && <span className="w-2 h-2 rounded-full bg-primary" />}
          </div>
          <p className="text-xs text-muted-foreground">{n.message}</p>
          <p className="text-[10px] text-muted-foreground mt-1">{new Date(n.created_date).toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
}