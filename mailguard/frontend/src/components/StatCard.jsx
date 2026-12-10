import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'cyan', change }) {
  const colorStyles = {
    cyan: {
      border: 'border-cyan-500/20 hover:border-cyan-500/40',
      iconBg: 'bg-cyan-500/10 text-cyan-400',
      glow: 'group-hover:shadow-glow-cyan',
      textColor: 'text-cyan-400'
    },
    emerald: {
      border: 'border-emerald-500/20 hover:border-emerald-500/40',
      iconBg: 'bg-emerald-500/10 text-emerald-400',
      glow: 'group-hover:shadow-glow-green',
      textColor: 'text-emerald-400'
    },
    amber: {
      border: 'border-amber-500/20 hover:border-amber-500/40',
      iconBg: 'bg-amber-500/10 text-amber-400',
      glow: 'group-hover:shadow-glow-amber',
      textColor: 'text-amber-400'
    },
    red: {
      border: 'border-red-500/20 hover:border-red-500/40',
      iconBg: 'bg-red-500/10 text-red-400',
      glow: 'group-hover:shadow-glow-red',
      textColor: 'text-red-400'
    },
    blue: {
      border: 'border-blue-500/20 hover:border-blue-500/40',
      iconBg: 'bg-blue-500/10 text-blue-400',
      glow: 'group-hover:shadow-glow-blue',
      textColor: 'text-blue-400'
    }
  }[color] || {
    border: 'border-cyan-500/20',
    iconBg: 'bg-cyan-500/10 text-cyan-400',
    glow: '',
    textColor: 'text-cyan-400'
  };

  return (
    <div className={`group glass-panel rounded-xl p-5 border transition-all duration-300 ${colorStyles.border} ${colorStyles.glow}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">{title}</span>
        <div className={`p-2.5 rounded-lg ${colorStyles.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      
      <div className="mt-4 flex items-baseline justify-between">
        <div className="text-3xl font-extrabold tracking-tight text-white font-mono">
          {value}
        </div>
        {change && (
          <span className="text-xs font-medium text-slate-400 font-mono">
            {change}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1.5 text-xs text-slate-400 flex items-center gap-1.5">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-500"></span>
          {subtitle}
        </p>
      )}
    </div>
  );
}

