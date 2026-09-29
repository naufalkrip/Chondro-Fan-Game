import React from 'react';
import { Card } from '../common/Card';

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  color?: 'red' | 'gold' | 'emerald' | 'cyan';
}

export const StatsCard: React.FC<StatsCardProps> = ({
  label,
  value,
  icon,
  trend,
  color = 'red'
}) => {
  const colorMap = {
    red: 'border-chondro-red/40 text-chondro-red bg-chondro-red/10',
    gold: 'border-amber-500/40 text-amber-400 bg-amber-500/10',
    emerald: 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10',
    cyan: 'border-cyan-500/40 text-cyan-400 bg-cyan-500/10'
  };

  return (
    <Card variant="glass" className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase font-extrabold tracking-wider text-slate-400">{label}</span>
        <div className={`p-2.5 rounded-xl border ${colorMap[color]}`}>{icon}</div>
      </div>

      <div className="space-y-1">
        <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight">{value}</h3>
        {trend && <p className="text-[11px] font-semibold text-emerald-400">{trend}</p>}
      </div>
    </Card>
  );
};
