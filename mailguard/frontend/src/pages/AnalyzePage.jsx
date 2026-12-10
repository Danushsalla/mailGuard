import React, { useState, useRef } from 'react';
import {
  Search, AlertTriangle, CheckCircle2,
  Trash2, Sparkles, Cpu, AlertCircle,
  ShieldAlert, Globe, ShieldCheck
} from 'lucide-react';
import { CategoryBadge, RiskLevelBadge } from '../components/RiskBadge';
import ProbabilityBar from '../components/ProbabilityBar';
import IndicatorCard from '../components/IndicatorCard';
import ScanningLoader from '../components/ScanningLoader';

export default function AnalyzePage({ onAnalyze, samples = [], loading }) {
  const [subject, setSubject] = useState('');
  const [sender, setSender] = useState('');
  const [body, setBody] = useState('');
  const [activeSampleId, setActiveSampleId] = useState(null);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const errorBannerRef = useRef(null);

  const runAnalysis = async (payload) => {
    setError(null);
    setIsScanning(true);
    setResult(null);

    try {
      const startTime = Date.now();
      const res = await onAnalyze(payload);
      const elapsed = Date.now() - startTime;
      const remainingTime = Math.max(0, 450 - elapsed);
      setTimeout(() => {
        setResult(res);
        setIsScanning(false);
      }, remainingTime);
    } catch (err) {
      setIsScanning(false);
      setError(err.message || 'An error occurred during email analysis.');
      requestAnimationFrame(() => errorBannerRef.current?.focus());
    }
  };

  // One-click sample test: populates fields and immediately analyzes
  const handleRunSample = (sample) => {
    const nextSubject = sample.subject || '';
    const nextSender = sample.sender || '';
    const nextBody = sample.body || '';
    setSubject(nextSubject);
    setSender(nextSender);
    setBody(nextBody);
    setActiveSampleId(sample.id);
    runAnalysis({ subject: nextSubject, sender: nextSender, body: nextBody });
  };

  const handleClear = () => {
    setSubject('');
    setSender('');
    setBody('');
    setActiveSampleId(null);
    setError(null);
    setResult(null);
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!subject.trim() && !body.trim()) {
      setError('Please provide at least an email subject or email body to analyze.');
      requestAnimationFrame(() => errorBannerRef.current?.focus());
      return;
    }
    setActiveSampleId(null);
    runAnalysis({ subject, sender, body });
  };

  const wordCount = body.split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
            Email Threat Inspector
          </h1>
          <p className="text-sm text-[#111111]/75 mt-0.5">
            Test any email against the TF-IDF classifier and heuristic phishing rules, or pick a 1-click sample below.
          </p>
        </div>
      </div>

      {/* 1-Click Sample Strip */}
      {samples.length > 0 && (
        <section className="nb-card p-3.5 bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-3" aria-label="Quick Sample Tests">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-[#111111] shrink-0">
            <Sparkles className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
            <span>1-Click Sample Tests:</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {samples.map((sample) => {
              const isSelected = activeSampleId === sample.id;
              const dotColor =
                sample.category === 'Phishing'
                  ? 'bg-[#EF4444]'
                  : sample.category === 'Spam'
                  ? 'bg-[#F59E0B]'
                  : 'bg-[#22C55E]';

              return (
                <button
                  key={sample.id}
                  type="button"
                  disabled={isScanning}
                  onClick={() => handleRunSample(sample)}
                  className={`nb-btn-flat nb-focus px-3 py-1.5 text-xs font-semibold flex items-center gap-2 ${
                    isSelected
                      ? 'bg-[#FFDE00] text-[#111111]'
                      : 'bg-[#FAF8F3] hover:bg-[#FFDE00]/50 text-[#111111]'
                  }`}
                >
                  <span className={`inline-block w-2.5 h-2.5 rounded-full border border-[#111111] shrink-0 ${dotColor}`} aria-hidden="true" />
                  <span>{sample.title}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Split Workbench: Form (Left) + Results (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Form */}
        <form onSubmit={handleSubmit} noValidate className="lg:col-span-5 nb-card p-5 bg-white space-y-4">
          {error && (
            <div
              ref={errorBannerRef}
              role="alert"
              tabIndex={-1}
              className="p-3.5 bg-[#FEE2E2] border-2 border-[#111111] text-[#111111] text-xs font-semibold flex items-start gap-2.5 nb-focus"
            >
              <AlertCircle className="w-4 h-4 shrink-0 stroke-[2.25] mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p>{error}</p>
                <a href="#email-subject" className="underline font-mono text-[11px] inline-block">
                  Go to Subject field
                </a>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="email-subject" className="block text-xs font-mono font-bold uppercase text-[#111111]">
              Subject Line <span aria-hidden="true">*</span>
            </label>
            <input
              id="email-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. URGENT: Verify your account now"
              className="nb-input w-full px-3.5 py-2 text-sm placeholder:text-[#111111]/40"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email-sender" className="block text-xs font-mono font-bold uppercase text-[#111111]">
              Sender Header <span className="text-[#111111]/55 font-normal">(Optional)</span>
            </label>
            <input
              id="email-sender"
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="e.g. Support <alert@micros0ft-verify.top>"
              className="nb-input w-full px-3.5 py-2 text-sm placeholder:text-[#111111]/40"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="email-body" className="block text-xs font-mono font-bold uppercase text-[#111111]">
                Email Body &amp; Links <span aria-hidden="true">*</span>
              </label>
              <span className="text-[11px] font-mono text-[#111111]/65 tabular-nums">
                {wordCount} words
              </span>
            </div>
            <textarea
              id="email-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={9}
              placeholder="Paste raw email text, headers, or links here..."
              className="nb-input w-full p-3.5 text-xs sm:text-sm font-mono leading-relaxed placeholder:text-[#111111]/40 resize-y"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleClear}
              className="nb-btn-flat nb-focus flex items-center gap-1.5 px-3.5 py-2 bg-[#FAF8F3] hover:bg-[#F2EFE6] text-[#111111] text-xs font-bold font-mono uppercase"
            >
              <Trash2 className="w-3.5 h-3.5 stroke-[2.25]" aria-hidden="true" />
              <span>Clear</span>
            </button>

            <button
              type="submit"
              disabled={isScanning || loading}
              className="nb-btn nb-focus flex items-center gap-2 px-5 py-2.5 bg-[#FFDE00] text-[#111111] font-bold font-mono uppercase text-xs"
            >
              <Search className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
              <span>{isScanning ? 'Scanning...' : 'Analyze Email'}</span>
            </button>
          </div>
        </form>

        {/* Right: Live Inspection Output */}
        <div className="lg:col-span-7">
          {isScanning && <ScanningLoader />}

          {!isScanning && !result && (
            <div className="nb-card p-6 sm:p-8 bg-white space-y-5">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-[#FFDE00] border-2 border-[#111111] shrink-0">
                  <ShieldCheck className="w-6 h-6 text-[#111111] stroke-[2.25]" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#111111]">
                    Ready to Inspect
                  </h2>
                  <p className="text-sm text-[#111111]/75 mt-1">
                    Enter an email on the left or click any 1-click sample above to view the hybrid security verdict here immediately.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 bg-[#FAF8F3] border-2 border-[#111111]">
                  <span className="text-xs font-mono font-bold uppercase block text-[#111111]">1. NLP Scoring</span>
                  <p className="text-xs text-[#111111]/75 mt-1">
                    TF-IDF n-grams + Logistic Regression class probabilities.
                  </p>
                </div>
                <div className="p-3.5 bg-[#FAF8F3] border-2 border-[#111111]">
                  <span className="text-xs font-mono font-bold uppercase block text-[#111111]">2. Rule Heuristics</span>
                  <p className="text-xs text-[#111111]/75 mt-1">
                    Detects raw IP URLs, shorteners, high-risk TLDs, and spoofing.
                  </p>
                </div>
                <div className="p-3.5 bg-[#FAF8F3] border-2 border-[#111111]">
                  <span className="text-xs font-mono font-bold uppercase block text-[#111111]">3. Explainability</span>
                  <p className="text-xs text-[#111111]/75 mt-1">
                    Highlights influential tokens and exact matched signatures.
                  </p>
                </div>
              </div>
            </div>
          )}

          {result && !isScanning && (
            <section aria-label="Threat Analysis Verdict" className="nb-card bg-white overflow-hidden">
              {/* Verdict Header */}
              <div
                className={`p-5 border-b-2 border-[#111111] flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  result.predicted_class === 'Phishing'
                    ? 'bg-[#FEE2E2]'
                    : result.predicted_class === 'Spam'
                    ? 'bg-[#FEF3C7]'
                    : 'bg-[#DCFCE7]'
                }`}
              >
                <div className="space-y-2">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111]/75 block">
                    Classification Verdict
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <CategoryBadge category={result.predicted_class} size="lg" />
                    <RiskLevelBadge level={result.risk_level} />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-white border-2 border-[#111111] px-3.5 py-2 text-right">
                    <span className="text-[10px] font-mono font-bold text-[#111111]/65 uppercase block">Threat Index</span>
                    <span className="text-xl font-mono font-bold text-[#111111] tabular-nums">
                      {result.risk_score}/100
                    </span>
                  </div>

                  <div className="bg-white border-2 border-[#111111] px-3.5 py-2 text-right">
                    <span className="text-[10px] font-mono font-bold text-[#111111]/65 uppercase block">Confidence</span>
                    <span className="text-xl font-mono font-bold text-[#111111] tabular-nums">
                      {result.confidence}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-5 bg-white">
                {/* Security Advisory */}
                <div className="p-4 bg-[#FFFBEB] border-2 border-[#111111] flex items-start gap-3">
                  {result.predicted_class === 'Phishing' ? (
                    <ShieldAlert className="w-5 h-5 shrink-0 text-[#111111] stroke-[2.25] mt-0.5" aria-hidden="true" />
                  ) : result.predicted_class === 'Spam' ? (
                    <AlertTriangle className="w-5 h-5 shrink-0 text-[#111111] stroke-[2.25] mt-0.5" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 shrink-0 text-[#111111] stroke-[2.25] mt-0.5" aria-hidden="true" />
                  )}
                  <div>
                    <h2 className="text-xs font-mono uppercase font-bold text-[#111111] mb-1">
                      Recommended Action
                    </h2>
                    <p className="text-xs font-medium text-[#111111]/90 leading-relaxed">{result.recommendation}</p>
                  </div>
                </div>

                {/* Probabilities & Rule Indicators */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* ML Decision */}
                  <div className="nb-card-flat p-4 bg-[#FAF8F3] space-y-4">
                    <div className="flex items-center justify-between border-b border-[#111111]/20 pb-2.5">
                      <div className="flex items-center gap-1.5">
                        <Cpu className="w-4 h-4 text-[#111111]" aria-hidden="true" />
                        <h3 className="text-xs font-mono uppercase font-bold text-[#111111]">
                          ML Probabilities
                        </h3>
                      </div>
                      <span className="text-[11px] font-mono text-[#111111]/65 tabular-nums">
                        {result.execution_time_ms} ms
                      </span>
                    </div>

                    <ProbabilityBar probabilities={result.probabilities} />

                    {result.influential_keywords && result.influential_keywords.length > 0 && (
                      <div className="pt-2 border-t border-[#111111]/15">
                        <span className="text-[11px] font-mono font-bold text-[#111111]/75 uppercase block mb-2">
                          Influential Keywords
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {result.influential_keywords.map((kw, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 text-[11px] font-mono font-semibold bg-white text-[#111111] border border-[#111111]"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Rule Indicators */}
                  <div className="nb-card-flat p-4 bg-[#FAF8F3] space-y-3">
                    <div className="flex items-center justify-between border-b border-[#111111]/20 pb-2.5">
                      <div className="flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-[#111111]" aria-hidden="true" />
                        <h3 className="text-xs font-mono uppercase font-bold text-[#111111]">
                          Rule Indicators
                        </h3>
                      </div>
                      <span className="px-1.5 py-0.5 bg-white border border-[#111111] text-[11px] font-bold font-mono tabular-nums">
                        {result.indicator_count} Flagged
                      </span>
                    </div>

                    {result.indicators.length === 0 ? (
                      <div className="p-3.5 bg-[#DCFCE7] border border-[#111111] text-[#111111] flex items-center gap-2.5 text-xs">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="font-medium">No suspicious URLs or credential requests detected.</span>
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                        {result.indicators.map((ind, idx) => (
                          <IndicatorCard key={idx} indicator={ind} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Extracted URLs */}
                {result.extracted_urls && result.extracted_urls.length > 0 && (
                  <div className="nb-card-flat p-4 bg-[#FAF8F3]">
                    <span className="text-xs font-mono font-bold uppercase text-[#111111] mb-2 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                      Extracted URLs ({result.extracted_urls.length})
                    </span>
                    <ul className="space-y-1.5">
                      {result.extracted_urls.map((u, idx) => (
                        <li
                          key={idx}
                          className="text-xs font-mono text-[#111111] bg-white p-2 border border-[#111111]"
                          style={{ overflowWrap: 'anywhere' }}
                        >
                          {u}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
