import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { LogOut, Truck, ArrowLeft, Navigation, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import TaskList from '@/components/driver/TaskList';
import TaskDetail from '@/components/driver/TaskDetail';
import AamadmiLogo from '../components/AamadmiLogo';

export default function DriverApp() {
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active');
  const [selectedId, setSelectedId] = useState(null);

  const loadTasks = useCallback(async () => {
    if (!base44?.entities?.DeliveryTask) { setLoading(false); return; }
    try {
      const me = await base44.auth.me();
      setUser(me);
      if (me) {
        const allTasks = await base44.entities.DeliveryTask.filter({ driver_id: me.id });
        allTasks.sort((a, b) => new Date(b.assigned_at || b.created_date) - new Date(a.assigned_at || a.created_date));
        setTasks(allTasks);
        if (!selectedId && allTasks.length > 0) {
          const firstActive = allTasks.find((t) => !['delivered', 'failed', 'cancelled'].includes(t.status));
          setSelectedId(firstActive?.id || allTasks[0].id);
        }
      }
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [selectedId]);

  useEffect(() => { loadTasks(); }, []);
  useEffect(() => {
    const unsub = base44?.entities?.DeliveryTask?.subscribe?.(() => loadTasks());
    return () => { if (unsub) unsub(); };
  }, [loadTasks]);

  const selected = tasks.find((t) => t.id === selectedId);

  const activeCount = tasks.filter((t) => !['delivered', 'failed', 'cancelled'].includes(t.status)).length;
  const inTransitCount = tasks.filter((t) => t.status === 'in_transit').length;
  const deliveredToday = tasks.filter((t) => t.status === 'delivered' && t.delivered_at?.slice(0, 10) === new Date().toISOString().slice(0, 10)).length;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <div className="bg-accent text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link to="/" className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <AamadmiLogo className="h-9 w-auto rounded-lg" />
          <div>
            <p className="font-heading font-bold text-sm leading-tight">Driver Console</p>
            <p className="text-white/60 text-xs">{user?.full_name || 'Loading…'}</p>
          </div>
        </div>
        <button onClick={() => base44.auth.logout()} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-3 p-4">
        {[
          { label: 'Active', value: activeCount, icon: Truck, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'In Transit', value: inTransitCount, icon: Navigation, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Delivered Today', value: deliveredToday, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map((kpi, i) => (
          <div key={i} className="bg-white rounded-xl border border-border/50 p-3">
            <div className={`w-7 h-7 rounded-lg ${kpi.bg} flex items-center justify-center mb-1.5`}>
              <kpi.icon className={`w-3.5 h-3.5 ${kpi.color}`} />
            </div>
            <p className="text-xl font-display font-bold text-accent">{kpi.value}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{kpi.label}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex-1 flex border-t border-border/50 min-h-0">
          <div className="w-full md:w-96 border-r border-border/50 bg-white shrink-0 flex flex-col">
            <TaskList tasks={tasks} selectedId={selectedId} onSelect={setSelectedId} filter={filter} onFilter={setFilter} />
          </div>
          <div className="hidden md:flex flex-1 bg-muted/20 min-h-0 overflow-y-auto">
            {selected ? <TaskDetail task={selected} onRefresh={loadTasks} /> : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground px-8 text-center">
                <Truck className="w-12 h-12 mb-3 opacity-20" />
                <p className="text-sm font-semibold">Select a delivery</p>
                <p className="text-xs mt-1">Pick a task on the left to view customer details, broadcast your location, and confirm delivery.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile detail overlay */}
      {selected && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/40 flex items-end">
          <div className="w-full bg-white h-[92vh] rounded-t-2xl flex flex-col">
            <div className="flex items-center justify-between p-3 border-b border-border/50">
              <button onClick={() => setSelectedId(null)} className="text-xs font-semibold text-primary">← Back to list</button>
              <button onClick={() => setSelectedId(null)} className="text-muted-foreground">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <TaskDetail task={selected} onRefresh={loadTasks} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}