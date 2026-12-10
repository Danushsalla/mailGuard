import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon, ShieldAlert, CheckCircle2 } from 'lucide-react';

export function CategoryBadge({ category, size = 'md' }) {
  const cat = (category || '').toLowerCase();
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-xs md:text-sm font-semibold',
    lg: 'px-4 py-1.5 text-sm md:text-base font-bold'
  }[size] || 'px-3 py-1 text-sm font-semibold';

  if (cat === 'legitimate') {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 ${sizeClasses}`}>
        <ShieldCheck className={size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} />
        Legitimate
      </span>
    );
  }
  
  if (cat === 'spam') {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 ${sizeClasses}`}>
        <AlertTriangle className={size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} />
        Spam
      </span>
    );
  }

  // Phishing
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/40 shadow-glow-red/20 ${sizeClasses}`}>
      <AlertOctagon className={size === 'lg' ? 'w-5 h-5 animate-pulse' : 'w-4 h-4'} />
      Phishing
    </span>
  );
}

export function RiskLevelBadge({ level }) {
  const lvl = (level || '').toLowerCase();

  const configs = {
    safe: {
      bg: 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400',
      icon: CheckCircle2,
      label: 'Safe'
    },
    low: {
      bg: 'bg-blue-950/40 border-blue-500/30 text-blue-400',
      icon: ShieldCheck,
      label: 'Low Risk'
    },
    medium: {
      bg: 'bg-amber-950/40 border-amber-500/30 text-amber-400',
      icon: AlertTriangle,
      label: 'Medium Risk'
    },
    high: {
      bg: 'bg-orange-950/40 border-orange-500/40 text-orange-400',
      icon: ShieldAlert,
      label: 'High Risk'
    },
    critical: {
      bg: 'bg-red-950/50 border-red-500/50 text-red-400 shadow-glow-red/30',
      icon: AlertOctagon,
      label: 'Critical Threat'
    }
  };

  const current = configs[lvl] || configs.medium;
  const Icon = current.icon;

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium border ${current.bg}`}>
      <Icon className="w-3.5 h-3.5" />
      {current.label}
    </span>
  );
}

export function SeverityBadge({ severity }) {
  const sev = (severity || '').toLowerCase();

  const configs = {
    critical: 'bg-red-500/20 text-red-300 border-red-500/40',
    high: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
    medium: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    low: 'bg-blue-500/20 text-blue-300 border-blue-500/30'
  };

  const current = configs[sev] || configs.medium;

  return (
    <span className={`px-2 py-0.5 rounded text-[11px] font-mono uppercase tracking-wider border ${current}`}>
      {severity}
    </span>
  );
}

