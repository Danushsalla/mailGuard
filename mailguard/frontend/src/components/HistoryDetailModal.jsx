import React from 'react';
import { X, ShieldAlert, Cpu, Calendar, Clock, User, Mail, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { CategoryBadge, RiskLevelBadge } from './RiskBadge';
import ProbabilityBar from './ProbabilityBar';
import IndicatorCard from './IndicatorCard';

export default function HistoryDetailModal({ analysis, onClose }) {
  if (!analysis) return null;

  const indicators = analysis.indicators || [];
  const probabilities = analysis.probabilities || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <CategoryBadge category={analysis.predicted_class} size="lg" />
            <RiskLevelBadge level={analysis.risk_level} />
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Metadata Card */}
          <div className="glass-panel p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-start gap-2 text-slate-300">
              <Mail className="w-4 h-4 text-cyan-400 mt-1 shrink-0" />
              <div>
                <span className="text-xs uppercase font-mono text-slate-500 block">Subject</span>
                <span className="text-sm font-semibold text-white">{analysis.subject || '(No Subject)'}</span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-slate-300">
              <User className="w-4 h-4 text-cyan-400 mt-1 shrink-0" />
              <div>
                <span className="text-xs uppercase font-mono text-slate-500 block">Sender Address</span>
                <span className="text-xs font-mono text-slate-300">{analysis.sender || '(Unknown Sender)'}</span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 border-t border-slate-800/80 font-mono">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                {analysis.created_at ? new Date(analysis.created_at).toLocaleString() : 'N/A'}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Scan Latency: {analysis.execution_time_ms || 0} ms
              </span>
            </div>
          </div>

          {/* Model Confidence & Probabilities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <h4 className="text-xs font-mono uppercase text-slate-400 mb-3 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                ML Classification Confidence
              </h4>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-3xl font-extrabold font-mono text-white">
                  {Math.round((analysis.confidence || 0) * 100)}%
                </span>
                <span className="text-xs text-slate-400">confidence score</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Evaluated against the trained TF-IDF multi-class classification model.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <h4 className="text-xs font-mono uppercase text-slate-400 mb-3">
                Class Probabilities Breakdown
              </h4>
              <ProbabilityBar probabilities={probabilities} />
            </div>
          </div>

          {/* Email Body Snippet */}
          {analysis.body_preview && (
            <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800">
              <span className="text-xs font-mono uppercase text-slate-400 block mb-2">
                Email Content Snippet
              </span>
              <pre className="text-xs text-slate-300 font-sans whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                {analysis.body_preview}
              </pre>
            </div>
          )}

          {/* Rule-Based Detected Indicators */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono uppercase text-slate-300 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-400" />
                Rule-Based Suspicious Indicators ({indicators.length})
              </h4>
              <span className="text-xs text-slate-400 font-mono">
                Heuristic Scanner
              </span>
            </div>

            {indicators.length === 0 ? (
              <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-emerald-400 flex items-center gap-3 text-sm">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>No rule-based threat signatures or suspicious URLs were detected in this email.</span>
              </div>
            ) : (
              <div className="space-y-2">
                {indicators.map((ind, idx) => (
                  <IndicatorCard key={idx} indicator={ind} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}

