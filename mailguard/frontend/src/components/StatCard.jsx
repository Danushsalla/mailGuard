import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'cyan', change, onClick }) {
  const iconBg = {
    cyan: 'bg-[#67E8F9]',
    emerald: 'bg-[#86EFAC]',
    amber: 'bg-[#FCD34D]',
    red: 'bg-[#FCA5A5]',
    blue: 'bg-[#FFDE00]',
  }[color] || 'bg-[#FFDE00]';

  const cardClass = onClick ? 'nb-card-interactive text-left w-full' : 'nb-card';

  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-mono font-bold uppercase tracking-wide text-[#111111]/75">
          {title}
        </span>
        <div className={`p-2 border-2 border-[#111111] shrink-0 ${iconBg}`}>
          <Icon className="w-4 h-4 text-[#111111] stroke-[2.25]" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <div className="text-3xl font-bold tracking-tight text-[#111111] font-mono tabular-nums">
          {value}
        </div>
        {change && (
          <span className="px-1.5 py-0.5 bg-[#F2EFE6] border border-[#111111] text-[10px] font-semibold uppercase font-mono text-[#111111]">
            {change}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-2 text-xs font-medium text-[#111111]/70">
          {subtitle}
        </p>
      )}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`p-4 nb-focus ${cardClass}`}>
        {content}
      </button>
    );
  }

  return <div className={`p-4 ${cardClass}`}>{content}</div>;
}
