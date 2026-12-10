import React, { useState } from 'react';
import { 
  Search, Filter, Trash2, Download, RefreshCw, Eye, 
  Calendar, ShieldCheck, AlertTriangle, AlertOctagon, FileSpreadsheet, AlertCircle 
} from 'lucide-react';
import { CategoryBadge, RiskLevelBadge } from '../components/RiskBadge';
import { api } from '../services/api';

export default function HistoryPage({ 
  history, 
  onRefresh, 
  onDeleteRecord, 
  onClearAll, 
  onViewDetail,
  onFilterChange,
  loading,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory
}) {
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const items = history?.items || [];
  const total = history?.total || 0;

  const categories = [
    { id: 'all', label: 'All Records' },
    { id: 'Legitimate', label: 'Legitimate' },
    { id: 'Spam', label: 'Spam' },
    { id: 'Phishing', label: 'Phishing' },
  ];

  const handleExportCsv = () => {
    window.location.href = api.getExportUrl();
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              AUDIT TRAIL
            </span>
            <span className="text-slate-500 text-xs font-mono">• SQLite Persistent Store</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Analysis History Log
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Browse, filter, inspect, and export all email scans recorded by the MailGuard inspection system.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono border border-slate-700 transition-all shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>EXPORT CSV</span>
          </button>

          {deleteConfirm ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onClearAll();
                  setDeleteConfirm(false);
                }}
                className="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-mono font-bold transition-all shadow-glow-red"
              >
                CONFIRM CLEAR
              </button>
              <button
                onClick={() => setDeleteConfirm(false)}
                className="px-3 py-2 rounded-xl bg-slate-800 text-slate-400 text-xs font-mono hover:text-white"
              >
                CANCEL
              </button>
            </div>
          ) : (
            <button
              onClick={() => setDeleteConfirm(true)}
              disabled={items.length === 0}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-950/30 hover:bg-red-900/40 text-red-400 text-xs font-mono border border-red-500/30 transition-all disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>CLEAR ALL</span>
            </button>
          )}

          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
            title="Refresh History"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by subject, sender, or snippet..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-950/80 border border-slate-800 text-slate-200 placeholder-slate-600 text-xs md:text-sm font-sans focus:outline-none focus:border-cyan-500 transition-all"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                  isSelected
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* History Data Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-950/40 text-[11px] font-mono uppercase text-slate-400">
                <th className="py-3.5 px-6">ID</th>
                <th className="py-3.5 px-6">Timestamp (UTC)</th>
                <th className="py-3.5 px-6">Subject</th>
                <th className="py-3.5 px-6">Sender</th>
                <th className="py-3.5 px-6">Classification</th>
                <th className="py-3.5 px-6">Confidence</th>
                <th className="py-3.5 px-6">Risk Level</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-500 font-mono">
                    <AlertCircle className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
                    No analysis records match your current filter criteria.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/40 transition-colors group">
                    <td className="py-4 px-6 font-mono text-slate-500">
                      #{item.id}
                    </td>
                    <td className="py-4 px-6 font-mono text-slate-400 whitespace-nowrap">
                      {item.created_at ? new Date(item.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'N/A'}
                    </td>
                    <td className="py-4 px-6 font-medium text-slate-200 max-w-xs truncate" title={item.subject}>
                      {item.subject || '(No Subject)'}
                    </td>
                    <td className="py-4 px-6 font-mono text-slate-400 max-w-xs truncate" title={item.sender}>
                      {item.sender || '(Unknown)'}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <CategoryBadge category={item.predicted_class} size="sm" />
                    </td>
                    <td className="py-4 px-6 font-mono font-bold text-white whitespace-nowrap">
                      {Math.round((item.confidence || 0) * 100)}%
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <RiskLevelBadge level={item.risk_level} />
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onViewDetail(item)}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-400 hover:text-cyan-300 font-mono text-[11px] transition-colors flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </button>
                        <button
                          onClick={() => onDeleteRecord(item.id)}
                          className="p-1.5 rounded hover:bg-red-950/40 text-slate-500 hover:text-red-400 transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer / count */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 flex items-center justify-between text-xs font-mono text-slate-400">
          <span>Showing {items.length} of {total} records</span>
          <span>Database: SQLite (mailguard.db)</span>
        </div>
      </div>
    </div>
  );
}

