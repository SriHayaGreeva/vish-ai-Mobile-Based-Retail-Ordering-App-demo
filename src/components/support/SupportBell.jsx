import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Bell, X, Loader2, CheckCheck } from 'lucide-react';
import { NOTIFICATION_TYPES, timeAgo } from '@/lib/supportConfig';

export default function SupportBell({ notifications, onRefresh }) {
  const [open, setOpen] = useState(false);
  const [marking, setMarking] = useState(false);

  const unread = useMemo(() => notifications.filter(n => !n.is_read), [notifications]);
  const sorted = useMemo(() => [...notifications].sort((a, b) => new Date(b.created_date) - new Date(a.created_date)).slice(0, 30), [notifications]);

  const markAllRead = async () => {
    setMarking(true);
    try {
      const ids = unread.map(n => n.id);
      for (const id of ids) {
        try { await base44.entities.SupportNotification.update(id, { is_read: true }); } catch {}
      }
      onRefresh();
    } catch {}
    setMarking(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="relative w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
      >
        <Bell className="w-4 h-4" />
        {unread.length > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-primary text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {unread.length > 9 ? '9+' : unread.length}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-11 w-80 max-h-[420px] bg-white rounded-xl shadow-2xl border border-border z-50 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-border/50">
              <h4 className="font-heading font-bold text-accent text-sm">Notifications</h4>
              <div className="flex items-center gap-2">
                {unread.length > 0 && (
                  <button onClick={markAllRead} disabled={marking} className="text-[10px] text-primary font-semibold hover:underline flex items-center gap-1 disabled:opacity-50">
                    {marking ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCheck className="w-3 h-3" />}
                    Mark all read
                  </button>
                )}
                <button onClick={() => setOpen(false)}><X className="w-3.5 h-3.5 text-muted-foreground" /></button>
              </div>
            </div>
            {/* List */}
            <div className="flex-1 overflow-y-auto">
              {sorted.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                  <Bell className="w-6 h-6 mb-2 opacity-30" />
                  <p className="text-xs">No notifications.</p>
                </div>
              ) : (
                sorted.map(n => {
                  const meta = NOTIFICATION_TYPES[n.type] || {};
                  return (
                    <div key={n.id} className={`p-3 border-b border-border/30 hover:bg-secondary/20 transition-colors ${!n.is_read ? 'bg-primary/5' : ''}`}>
                      <div className="flex items-start gap-2">
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${meta.color || 'bg-slate-100 text-slate-600'}`}>
                          {meta.label || n.type}
                        </span>
                        {!n.is_read && <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1 flex-shrink-0" />}
                      </div>
                      <p className="text-xs font-semibold text-accent mt-1">{n.title}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{n.message}</p>
                      <p className="text-[9px] text-muted-foreground mt-1">{timeAgo(n.created_date)}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}