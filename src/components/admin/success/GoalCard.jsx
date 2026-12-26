import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, User, Calendar } from 'lucide-react';

const WZ_RED = '#E31D2B';
const WZ_GREEN = '#8DC63F';

const STATUS = {
  on_track: { label: 'On Track', cls: 'bg-emerald-100 text-emerald-700' },
  at_risk: { label: 'At Risk', cls: 'bg-amber-100 text-amber-700' },
  off_track: { label: 'Off Track', cls: 'bg-red-100 text-red-700' },
  achieved: { label: 'Achieved', cls: 'bg-blue-100 text-blue-700' },
  archived: { label: 'Archived', cls: 'bg-gray-100 text-gray-600' },
};

export function kpiProgress(k) {
  const target = k.target_value || 0;
  const current = k.current_value || 0;
  if (!target) return 0;
  const pct = k.direction === 'decrease'
    ? (current <= target ? 100 : Math.max(0, (target / current) * 100))
    : (current / target) * 100;
  return Math.min(100, Math.round(pct));
}

export default function GoalCard({ goal, onEdit, onDelete }) {
  const kpis = goal.kpis || [];
  const overall = kpis.length ? Math.round(kpis.reduce((s, k) => s + kpiProgress(k), 0) / kpis.length) : 0;
  const st = STATUS[goal.status] || STATUS.on_track;

  return (
    <Card className="border-border/50">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-heading font-bold text-accent text-sm">{goal.title}</h3>
              <Badge className={`text-[10px] rounded-lg ${st.cls}`}>{st.label}</Badge>
            </div>
            {goal.description && <p className="text-xs text-muted-foreground mt-0.5">{goal.description}</p>}
            <div className="flex items-center gap-3 text-[10px] text-muted-foreground mt-1">
              {goal.owner_name && <span className="flex items-center gap-1"><User className="w-3 h-3" />{goal.owner_name}</span>}
              {goal.period && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{goal.period}</span>}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="text-right mr-1">
              <p className="text-lg font-display font-bold" style={{ color: overall >= 100 ? WZ_GREEN : WZ_RED }}>{overall}%</p>
              <p className="text-[9px] text-muted-foreground -mt-1">overall</p>
            </div>
            <button onClick={() => onEdit(goal)} className="p-1.5 rounded-lg border border-border hover:bg-secondary">
              <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
            <button onClick={() => onDelete(goal)} className="p-1.5 rounded-lg border border-border hover:bg-red-50">
              <Trash2 className="w-3.5 h-3.5 text-red-500" />
            </button>
          </div>
        </div>

        <div className="mt-3 space-y-2.5">
          {kpis.map((k, i) => {
            const pct = kpiProgress(k);
            const barColor = pct >= 100 ? WZ_GREEN : pct >= 60 ? WZ_RED : pct >= 30 ? '#fbbf24' : '#ef4444';
            return (
              <div key={i}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-accent">{k.name} <span className="text-muted-foreground">({k.direction === 'decrease' ? '↓' : '↑'})</span></span>
                  <span className="text-muted-foreground">
                    {k.current_value ?? 0}{k.unit ? ` ${k.unit}` : ''} / <span className="font-semibold text-accent">{k.target_value ?? 0}{k.unit ? ` ${k.unit}` : ''}</span> · {pct}%
                  </span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: barColor }} />
                </div>
              </div>
            );
          })}
          {kpis.length === 0 && <p className="text-xs text-muted-foreground">No KPIs defined yet — edit the goal to add some.</p>}
        </div>
      </CardContent>
    </Card>
  );
}