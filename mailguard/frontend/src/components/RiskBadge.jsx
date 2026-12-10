import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon, ShieldAlert, CheckCircle2 } from 'lucide-react';

export function CategoryBadge({ category, size = 'md' }) {
  const cat = (category || '').toLowerCase();

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3.5 py-1.5 text-sm'
  }[size] || 'px-2.5 py-1 text-xs';

  const iconSize = size === 'lg' ? 'w-4 h-4 stroke-[2.5]' : 'w-3.5 h-3.5 stroke-[2.25]';

  if (cat === 'legitimate') {
    return (
      <span className={`inline-flex items-center gap-1.5 bg-[#86EFAC] text-[#111111] border-2 border-[#111111] font-bold font-mono ${sizeClasses}`}>
        <ShieldCheck className={iconSize} aria-hidden="true" />
        <span>Legitimate</span>
      </span>
    );
  }

  if (cat === 'spam') {
    return (
      <span className={`inline-flex items-center gap-1.5 bg-[#FCD34D] text-[#111111] border-2 border-[#111111] font-bold font-mono ${sizeClasses}`}>
        <AlertTriangle className={iconSize} aria-hidden="true" />
        <span>Spam</span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 bg-[#FCA5A5] text-[#111111] border-2 border-[#111111] font-bold font-mono ${sizeClasses}`}>
      <AlertOctagon className={iconSize} aria-hidden="true" />
      <span>Phishing</span>
    </span>
  );
}

export function RiskLevelBadge({ level }) {
  const lvl = (level || '').toLowerCase();

  const configs = {
    safe: { bg: 'bg-[#DCFCE7]', icon: CheckCircle2, label: 'Safe' },
    low: { bg: 'bg-[#E0F2FE]', icon: ShieldCheck, label: 'Low Risk' },
    medium: { bg: 'bg-[#FEF3C7]', icon: AlertTriangle, label: 'Medium Risk' },
    high: { bg: 'bg-[#FFEDD5]', icon: ShieldAlert, label: 'High Risk' },
    critical: { bg: 'bg-[#FEE2E2]', icon: AlertOctagon, label: 'Critical Threat' }
  };

  const current = configs[lvl] || configs.medium;
  const Icon = current.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 border-2 border-[#111111] text-[11px] font-semibold font-mono text-[#111111] ${current.bg}`}>
      <Icon className="w-3.5 h-3.5 stroke-[2.25]" aria-hidden="true" />
      <span>{current.label}</span>
    </span>
  );
}

export function SeverityBadge({ severity }) {
  const sev = (severity || '').toLowerCase();

  const configs = {
    critical: 'bg-[#FCA5A5]',
    high: 'bg-[#FDBA74]',
    medium: 'bg-[#FCD34D]',
    low: 'bg-[#BAE6FD]'
  };

  const bg = configs[sev] || configs.medium;

  return (
    <span className={`px-2 py-0.5 border-2 border-[#111111] text-[10px] font-mono font-bold uppercase tracking-wider text-[#111111] ${bg}`}>
      {severity}
    </span>
  );
}
