import React, { useState } from 'react';
import {
  Search, Trash2, Download, RefreshCw, Eye, AlertCircle, X
} from 'lucide-react';
import { CategoryBadge, RiskLevelBadge } from '../components/RiskBadge';
import { api } from '../services/api';

export default function HistoryPage({
  history,
  onRefresh,
  onDeleteRecord,
  onClearAll,
  onViewDetail,
  onAnalyzeClick,
  loading,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory
}) {
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const items = history?.items || [];
  const total = history?.total || 0;
  const hasFilters = Boolean(searchQuery.trim()) || selectedCategory !== 'all';

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'Legitimate', label: 'Legitimate' },
    { id: 'Spam', label: 'Spam' },
    { id: 'Phishing', label: 'Phishing' },
  ];

  const handleExportCsv = () => {
    window.location.href = api.getExportUrl();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

  return (
    <div className="space-y-6">
      {/* Compact Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
            Analysis History
          </h1>
          <p className="text-sm text-[#111111]/75 mt-0.5">
            Search, filter, inspect, or export every scanned email stored in SQLite.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="nb-btn nb-focus flex items-center gap-2 px-3.5 py-2 bg-[#FFDE00] text-[#111111] text-xs font-bold font-mono uppercase"
          >
            <Download className="w-3.5 h-3.5 stroke-[2.25]" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          {deleteConfirm ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setDeleteConfirm(false);
                }}
                className="nb-btn nb-focus px-3 py-2 bg-[#FCA5A5] text-[#111111] text-xs font-mono font-bold uppercase"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setDeleteConfirm(false)}
                className="nb-btn-flat nb-focus px-3 py-2 bg-white text-[#111111] text-xs font-mono font-bold uppercase"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setDeleteConfirm(true)}
              disabled={items.length === 0}
              className="nb-btn-flat nb-focus flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-[#FEE2E2] text-[#111111] text-xs font-bold font-mono uppercase"
            >
              <Trash2 className="w-3.5 h-3.5 stroke-[2.25]" aria-hidden="true" />
              <span>Clear All</span>
            </button>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Refresh History"
            className="nb-btn-flat nb-focus p-2 bg-white hover:bg-[#F2EFE6] text-[#111111]"
            title="Refresh History"
          >
            <RefreshCw className={`w-4 h-4 stroke-[2.25] ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <section className="nb-card p-3.5 bg-white flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="history-search" className="sr-only">
            Search analysis history
          </label>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111111]/60 stroke-[2.25]" aria-hidden="true" />
          <input
            id="history-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subject, sender, or snippet..."
            className="nb-input w-full pl-9 pr-9 py-2 text-xs sm:text-sm placeholder:text-[#111111]/45"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search query"
              className="nb-focus absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-[#111111]/70 hover:text-[#111111]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedCategory(cat.id)}
                className={`nb-btn-flat nb-focus px-3 py-1.5 text-xs font-mono font-bold uppercase ${
                  isSelected
                    ? 'bg-[#FFDE00] text-[#111111]'
                    : 'bg-[#FAF8F3] text-[#111111]/80 hover:bg-[#F2EFE6]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* History Data Table */}
      <section className="nb-card bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-[#111111] bg-[#FAF8F3] text-[11px] font-mono font-bold uppercase text-[#111111]/75">
                <th className="py-3 px-5">ID</th>
                <th className="py-3 px-5">Timestamp</th>
                <th className="py-3 px-5">Subject</th>
                <th className="py-3 px-5">Sender</th>
                <th className="py-3 px-5">Classification</th>
                <th className="py-3 px-5">Confidence</th>
                <th className="py-3 px-5">Risk</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111111]/15 text-xs">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 px-4">
                    <AlertCircle className="w-7 h-7 text-[#111111]/60 mx-auto mb-2" aria-hidden="true" />
                    <p className="text-sm font-semibold text-[#111111] mb-3">
                      {hasFilters
                        ? 'No records match your current search or category filter.'
                        : 'No email analysis records saved yet.'}
                    </p>
                    {hasFilters ? (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="nb-btn nb-focus px-4 py-2 bg-[#FFDE00] text-[#111111] text-xs font-bold font-mono uppercase"
                      >
                        Reset Filters
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onAnalyzeClick}
                        className="nb-btn nb-focus px-4 py-2 bg-[#FFDE00] text-[#111111] text-xs font-bold font-mono uppercase"
                      >
                        Scan an Email
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={item.id}
                    onClick={(e) => onViewDetail(item, e.currentTarget)}
                    className="hover:bg-[#FAF8F3] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-5 font-mono font-semibold text-[#111111]/75 tabular-nums">
                      #{item.id}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-[#111111]/75 whitespace-nowrap tabular-nums">
                      {item.created_at ? new Date(item.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'N/A'}
                    </td>
                    <td className="py-3.5 px-5 font-semibold text-[#111111] max-w-xs truncate" title={item.subject}>
                      {item.subject || '(No Subject)'}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-[#111111]/75 max-w-xs truncate" title={item.sender}>
                      {item.sender || '(Unknown)'}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <CategoryBadge category={item.predicted_class} size="sm" />
                    </td>
                    <td className="py-3.5 px-5 font-mono font-bold text-[#111111] whitespace-nowrap tabular-nums">
                      {Math.round((item.confidence || 0) * 100)}%
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <RiskLevelBadge level={item.risk_level} />
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewDetail(item, e.currentTarget);
                          }}
                          className="nb-btn-flat nb-focus px-2.5 py-1 bg-[#FAF8F3] hover:bg-[#FFDE00] text-[#111111] font-mono font-bold text-[11px] uppercase flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteRecord(item.id);
                          }}
                          aria-label={`Delete record #${item.id}`}
                          className="nb-btn-flat nb-focus p-1.5 bg-white hover:bg-[#FEE2E2] text-[#111111]"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t-2 border-[#111111] bg-[#FAF8F3] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#111111]/75">
          <span>Showing {items.length} of {total} records</span>
          <span>SQLite (mailguard.db)</span>
        </div>
      </section>
    </div>
  );
}
