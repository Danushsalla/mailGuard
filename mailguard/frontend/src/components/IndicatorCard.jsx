import React from 'react';
import { Link2, Globe, Clock, Key, ShieldAlert } from 'lucide-react';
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
    <div className="p-3.5 bg-[#FAF8F3] border-2 border-[#111111]">
      <div className="flex items-start justify-between gap-3 mb-1.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 bg-[#FFDE00] border-2 border-[#111111] shrink-0">
            <Icon className="w-3.5 h-3.5 text-[#111111] stroke-[2.25]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-[#111111] leading-snug">{indicator.title}</h4>
            <span className="text-[11px] text-[#111111]/65 font-mono">{indicator.category}</span>
          </div>
        </div>
        <SeverityBadge severity={indicator.severity} />
      </div>

      <p className="text-xs text-[#111111]/85 mt-1.5 leading-relaxed">
        {indicator.description}
      </p>

      {indicator.evidence && (
        <div className="mt-2.5 p-2 bg-white border border-[#111111]">
          <span className="text-[10px] uppercase font-mono font-bold text-[#111111]/60 block mb-0.5">
            Matched Signature
          </span>
          <code className="text-xs text-[#111111] font-mono break-words" style={{ overflowWrap: 'anywhere' }}>
            {indicator.evidence}
          </code>
        </div>
      )}
    </div>
  );
}
