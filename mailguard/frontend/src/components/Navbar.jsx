import React from 'react';
import { Shield, LayoutDashboard, Search, History, BarChart2 } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, modelAccuracy, isOnline = true }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
    { id: 'analyze', label: 'Analyze Email', shortLabel: 'Analyze', icon: Search },
    { id: 'history', label: 'History', shortLabel: 'History', icon: History },
    { id: 'model', label: 'Model Metrics', shortLabel: 'Model', icon: BarChart2 },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-[#111111] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer group text-left nb-focus shrink-0"
          >
            <div className="flex items-center justify-center w-9 h-9 bg-[#FFDE00] border-2 border-[#111111] shadow-brutal-sm group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
              <Shield className="w-5 h-5 text-[#111111] stroke-[2.25]" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-bold tracking-tight text-[#111111]">
                MailGuard
              </span>
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-bold bg-[#F2EFE6] text-[#111111] border border-[#111111]">
                v2.4
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`nb-focus flex items-center gap-2 px-3.5 py-2 text-sm font-semibold border-2 transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[#FFDE00] border-[#111111] shadow-brutal-sm text-[#111111]'
                      : 'bg-transparent border-transparent text-[#111111]/75 hover:text-[#111111] hover:bg-[#F2EFE6] hover:border-[#111111]'
                  }`}
                >
                  <Icon className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Live System Status */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className={`flex items-center gap-2 px-2.5 py-1 border-2 border-[#111111] text-xs font-mono font-semibold ${
                isOnline ? 'bg-[#DCFCE7] text-[#111111]' : 'bg-[#FEE2E2] text-[#111111]'
              }`}
              role="status"
              aria-live="polite"
            >
              <span
                className={`inline-block h-2 w-2 rounded-full border border-[#111111] ${
                  isOnline ? 'bg-[#22C55E]' : 'bg-[#EF4444]'
                }`}
                aria-hidden="true"
              />
              <span>{isOnline ? 'Model Active' : 'Offline'}</span>
              {modelAccuracy && (
                <span className="hidden sm:inline text-[#111111]/80 tabular-nums">
                  • {modelAccuracy}%
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Navigation Strip */}
        <nav
          aria-label="Mobile Navigation"
          className="grid grid-cols-4 gap-1.5 pb-2.5 md:hidden"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`nb-focus flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 text-[11px] font-semibold border-2 ${
                  isActive
                    ? 'bg-[#FFDE00] border-[#111111] text-[#111111]'
                    : 'bg-[#FAF8F3] border-[#111111]/25 text-[#111111]/80'
                }`}
              >
                <Icon className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
