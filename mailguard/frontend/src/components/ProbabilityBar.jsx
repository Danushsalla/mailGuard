import React from 'react';

export default function ProbabilityBar({ probabilities = {} }) {
  const legitPct = Math.round((probabilities.Legitimate || 0) * 100);
  const spamPct = Math.round((probabilities.Spam || 0) * 100);
  const phishPct = Math.round((probabilities.Phishing || 0) * 100);

  const classes = [
    { name: 'Legitimate', pct: legitPct, barColor: 'bg-[#4ADE80]' },
    { name: 'Spam', pct: spamPct, barColor: 'bg-[#FBBF24]' },
    { name: 'Phishing', pct: phishPct, barColor: 'bg-[#F87171]' },
  ];

  return (
    <div className="space-y-3">
      {classes.map((item) => (
        <div key={item.name} className="space-y-1">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="font-semibold text-[#111111]">{item.name}</span>
            <span className="font-bold text-[#111111] tabular-nums">{item.pct}%</span>
          </div>
          <div
            className="w-full bg-[#FAF8F3] h-3.5 overflow-hidden border-2 border-[#111111]"
            role="progressbar"
            aria-label={`${item.name} probability`}
            aria-valuenow={item.pct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`h-full transition-all duration-300 ${item.barColor} ${item.pct > 0 && item.pct < 100 ? 'border-r-2 border-[#111111]' : ''}`}
              style={{ width: `${item.pct}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
