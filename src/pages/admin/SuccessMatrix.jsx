import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Target, Plus } from 'lucide-react';
import GoalCard, { kpiProgress } from '@/components/admin/success/GoalCard';
import GoalForm from '@/components/admin/success/GoalForm';
import AamadmiLogo from '../../components/AamadmiLogo';

const WZ_RED = '#E31D2B';
const WZ_GREEN = '#8DC63F';
const WZ_BLACK = '#000000';

export default function SuccessMatrix() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => base44.entities.SuccessGoal.list('-created_date', 100)
    .then(g => { setGoals(g); setLoading(false); })
    .catch(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const save = async (payload) => {
    if (editing) await base44.entities.SuccessGoal.update(editing.id, payload);
    else await base44.entities.SuccessGoal.create(payload);
    setFormOpen(false);
    setEditing(null);
    load();
  };

  const remove = async (goal) => {
    if (!confirm(`Delete goal "${goal.title}"?`)) return;
    await base44.entities.SuccessGoal.delete(goal.id);
    setGoals(prev => prev.filter(g => g.id !== goal.id));
  };

  const visible = goals.filter(g => g.status !== 'archived');
  const archived = goals.filter(g => g.status === 'archived');
  const allKpis = visible.flatMap(g => g.kpis || []);
  const avgProgress = allKpis.length ? Math.round(allKpis.reduce((s, k) => s + kpiProgress(k), 0) / allKpis.length) : 0;

  if (loading) return <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: `${WZ_RED}33`, borderTopColor: WZ_RED }} /></div>;

  return (
    <div className="space-y-4">
      {/* AAMADMI branded header */}
      <div className="rounded-2xl p-5 flex items-center justify-between" style={{ background: WZ_BLACK }}>
        <div className="flex items-center gap-3">
          <AamadmiLogo className="h-9 w-auto" />
          <div>
            <h2 className="font-heading font-bold text-base" style={{ color: WZ_GREEN }}>Success Matrix</h2>
            <p className="text-xs" style={{ color: '#ffffff80' }}>
              {visible.length} goal(s) · {allKpis.length} KPI(s) · {avgProgress}% avg progress
            </p>
          </div>
        </div>
        <Button size="sm" onClick={() => { setEditing(null); setFormOpen(true); }} className="rounded-xl text-white font-semibold" style={{ background: WZ_GREEN, borderColor: WZ_GREEN }}>
          <Plus className="w-4 h-4" /> New Goal
        </Button>
      </div>

      <div className="space-y-3">
        {visible.map(g => (
          <GoalCard key={g.id} goal={g} onEdit={goal => { setEditing(goal); setFormOpen(true); }} onDelete={remove} />
        ))}
        {visible.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Target className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-medium">No goals yet</p>
            <p className="text-xs mt-1">Create your first goal and break it into measurable KPIs.</p>
          </div>
        )}
      </div>

      {archived.length > 0 && (
        <>
          <p className="text-xs font-bold text-muted-foreground pt-2">Archived</p>
          <div className="space-y-3 opacity-70">
            {archived.map(g => (
              <GoalCard key={g.id} goal={g} onEdit={goal => { setEditing(goal); setFormOpen(true); }} onDelete={remove} />
            ))}
          </div>
        </>
      )}

      {formOpen && <GoalForm goal={editing} onSave={save} onClose={() => { setFormOpen(false); setEditing(null); }} />}
    </div>
  );
}