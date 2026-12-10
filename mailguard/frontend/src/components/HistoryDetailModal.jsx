import React, { useEffect, useRef } from 'react';
import { X, ShieldAlert, Cpu, Calendar, Clock, User, Mail, CheckCircle2 } from 'lucide-react';
import { CategoryBadge, RiskLevelBadge } from './RiskBadge';
import ProbabilityBar from './ProbabilityBar';
import IndicatorCard from './IndicatorCard';

export default function HistoryDetailModal({ analysis, onClose }) {
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!analysis) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [analysis, onClose]);

  if (!analysis) return null;

  const indicators = analysis.indicators || [];
  const probabilities = analysis.probabilities || {};

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/60"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-analysis-title"
        className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-white border-2 border-[#111111] shadow-brutal-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b-2 border-[#111111] bg-[#FAF8F3]">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 id="modal-analysis-title" className="sr-only">
              Analysis details for {analysis.subject || 'email record'}
            </h2>
            <CategoryBadge category={analysis.predicted_class} size="lg" />
            <RiskLevelBadge level={analysis.risk_level} />
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close analysis details"
            className="nb-btn nb-focus p-1.5 bg-white text-[#111111]"
          >
            <X className="w-5 h-5 stroke-[2.25]" aria-hidden="true" />
          </button>
        </div>

        {/* Content body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-white">
          {/* Metadata */}
          <div className="nb-card-flat p-4 space-y-2.5 bg-[#FAF8F3]">
            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-[#111111] mt-0.5 shrink-0 stroke-[2.25]" aria-hidden="true" />
              <div className="min-w-0">
                <span className="text-[11px] uppercase font-mono font-bold text-[#111111]/60 block">Subject</span>
                <span className="text-sm font-bold text-[#111111] break-words">{analysis.subject || '(No Subject)'}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <User className="w-4 h-4 text-[#111111] mt-0.5 shrink-0 stroke-[2.25]" aria-hidden="true" />
              <div className="min-w-0">
                <span className="text-[11px] uppercase font-mono font-bold text-[#111111]/60 block">Sender</span>
                <span className="text-xs font-mono text-[#111111] break-all">{analysis.sender || '(Unknown Sender)'}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#111111]/75 pt-2 border-t border-[#111111]/15 font-mono">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                {analysis.created_at ? new Date(analysis.created_at).toLocaleString() : 'N/A'}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Latency: {analysis.execution_time_ms || 0} ms
              </span>
            </div>
          </div>

          {/* Model Confidence & Probabilities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="nb-card-flat p-4 bg-[#FAF8F3]">
              <h3 className="text-xs font-mono font-bold uppercase text-[#111111]/75 mb-2 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#111111]" aria-hidden="true" />
                ML Confidence
              </h3>
              <div className="flex items-baseline gap-2 mb-1.5">
                <span className="text-4xl font-bold font-mono text-[#111111] tabular-nums">
                  {Math.round((analysis.confidence || 0) * 100)}%
                </span>
              </div>
              <p className="text-xs text-[#111111]/75 leading-relaxed">
                Evaluated against the TF-IDF multi-class classification model.
              </p>
            </div>

            <div className="nb-card-flat p-4 bg-white">
              <h3 className="text-xs font-mono font-bold uppercase text-[#111111]/75 mb-3">
                Class Probabilities
              </h3>
              <ProbabilityBar probabilities={probabilities} />
            </div>
          </div>

          {/* Email Body Snippet */}
          {analysis.body_preview && (
            <div className="nb-card-flat p-4 bg-white">
              <span className="text-xs font-mono font-bold uppercase text-[#111111]/75 block mb-2">
                Email Content Snippet
              </span>
              <pre className="text-xs text-[#111111] font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto bg-[#FAF8F3] p-3 border border-[#111111]">
                {analysis.body_preview}
              </pre>
            </div>
          )}

          {/* Rule-Based Detected Indicators */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold uppercase text-[#111111] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                Rule-Based Indicators ({indicators.length})
              </h3>
            </div>

            {indicators.length === 0 ? (
              <div className="p-4 bg-[#DCFCE7] border-2 border-[#111111] text-[#111111] flex items-center gap-3 text-xs font-semibold">
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>No rule-based threat signatures or suspicious URLs were detected.</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {indicators.map((ind, idx) => (
                  <IndicatorCard key={idx} indicator={ind} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t-2 border-[#111111] bg-[#FAF8F3] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="nb-btn nb-focus px-5 py-2 bg-[#FFDE00] text-[#111111] text-xs font-bold font-mono uppercase"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
