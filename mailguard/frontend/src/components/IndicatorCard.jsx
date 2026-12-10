import React from 'react';
import { AlertCircle, Link2, Globe, Clock, Key, ShieldAlert } from 'lucide-react';
import { SeverityBadge } from './RiskBadge';

export default function IndicatorCard({ indicator }) {
  const getCategoryIcon = (category = '') => {
    const cat = category.toLowerCase();
    if (cat.includes('url') || cat.includes('tld')) return Globe;
    if (cat.includes('link') || cat.includes('anchor')) return Link2;
    if (cat.includes('urgent') || cat.includes('time')) return Clock;
    if (cat.includes('credential') || cat.includes('password') || cat.includes('harvest')) return Key;
    return ShieldAlert;
  };

  const Icon = getCategoryIcon(indicator.category);

  return (
    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-800 text-slate-300">
            <Icon className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-200">{indicator.title}</h4>
            <span className="text-[11px] text-slate-400 font-mono">{indicator.category}</span>
          </div>
        </div>
        <SeverityBadge severity={indicator.severity} />
      </div>

      <p className="text-xs text-slate-300 mt-2 leading-relaxed">
        {indicator.description}
      </p>

      {indicator.evidence && (
        <div className="mt-3 p-2 rounded bg-slate-950/80 border border-slate-800/80">
          <span className="text-[10px] uppercase font-mono text-slate-500 block mb-0.5">Matched Signature / Evidence:</span>
          <code className="text-xs text-cyan-300 font-mono break-all">
            {indicator.evidence}
          </code>
        </div>
      )}
    </div>
  );
}

