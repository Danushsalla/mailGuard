import React from 'react';

export default function ProbabilityBar({ probabilities = {} }) {
  const legitPct = Math.round((probabilities.Legitimate || 0) * 100);
  const spamPct = Math.round((probabilities.Spam || 0) * 100);
  const phishPct = Math.round((probabilities.Phishing || 0) * 100);

  const classes = [
    {
      name: 'Legitimate',
      pct: legitPct,
      color: 'bg-emerald-500',
      textColor: 'text-emerald-400',
      bgColor: 'bg-emerald-950/30'
    },
    {
      name: 'Spam',
      pct: spamPct,
      color: 'bg-amber-500',
      textColor: 'text-amber-400',
      bgColor: 'bg-amber-950/30'
    },
    {
      name: 'Phishing',
      pct: phishPct,
      color: 'bg-red-500',
      textColor: 'text-red-400',
      bgColor: 'bg-red-950/30'
    }
  ];

  return (
    <div className="space-y-3">
      {classes.map((item) => (
        <div key={item.name} className="space-y-1">
          <div className="flex justify-between items-center text-xs">
            <span className="font-medium text-slate-300">{item.name}</span>
            <span className={`font-mono font-bold ${item.textColor}`}>{item.pct}%</span>
          </div>
          <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden border border-slate-700/60">
            <div
              className={`h-full rounded-full transition-all duration-500 ${item.color}`}
              style={{ width: `${item.pct}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

