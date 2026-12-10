import React, { useState } from 'react';
import { 
  Search, Shield, AlertTriangle, AlertOctagon, CheckCircle2, 
  Trash2, Sparkles, Cpu, Link as LinkIcon, AlertCircle, FileText, 
  ArrowRight, ShieldAlert, Key, Globe, Clock, Check
} from 'lucide-react';
import { CategoryBadge, RiskLevelBadge, SeverityBadge } from '../components/RiskBadge';
import ProbabilityBar from '../components/ProbabilityBar';
import IndicatorCard from '../components/IndicatorCard';
import ScanningLoader from '../components/ScanningLoader';

export default function AnalyzePage({ onAnalyze, samples = [], loading }) {
  const [subject, setSubject] = useState('');
  const [sender, setSender] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  // Load a preset sample
  const handleLoadSample = (sample) => {
    setSubject(sample.subject || '');
    setSender(sample.sender || '');
    setBody(sample.body || '');
    setError(null);
    setResult(null);
  };

  const handleClear = () => {
    setSubject('');
    setSender('');
    setBody('');
    setError(null);
    setResult(null);
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!subject.trim() && !body.trim()) {
      setError('Please provide at least an email subject or email body to analyze.');
      return;
    }

    setError(null);
    setIsScanning(true);
    setResult(null);

    try {
      // Simulate brief scan animation for dramatic cybersecurity feel
      const startTime = Date.now();
      const res = await onAnalyze({ subject, sender, body });
      const elapsed = Date.now() - startTime;
      
      // Keep loader visible for at least 600ms so animation feels deliberate
      const remainingTime = Math.max(0, 600 - elapsed);
      setTimeout(() => {
        setResult(res);
        setIsScanning(false);
      }, remainingTime);
    } catch (err) {
      setIsScanning(false);
      setError(err.message || 'An error occurred during email analysis.');
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            INSPECTION ENGINE
          </span>
          <span className="text-slate-500 text-xs font-mono">• NLP & Threat Analysis</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
          Email Threat Inspection Module
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Paste the subject, sender, and raw content of any suspicious email to evaluate machine learning probabilities and extract rule-based indicator signatures.
        </p>
      </div>

      {/* Quick Test Samples Selector */}
      {samples.length > 0 && (
        <div className="glass-panel p-4 rounded-xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              Quick Test Demonstrations:
            </span>
            <span className="text-[11px] text-slate-500 font-mono">1-Click Preload</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {samples.map((sample) => {
              const isPhish = sample.category === 'Phishing';
              const isSpam = sample.category === 'Spam';
              const btnStyle = isPhish 
                ? 'hover:border-red-500/50 hover:bg-red-950/20 text-red-300' 
                : isSpam 
                ? 'hover:border-amber-500/50 hover:bg-amber-950/20 text-amber-300' 
                : 'hover:border-emerald-500/50 hover:bg-emerald-950/20 text-emerald-300';

              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleLoadSample(sample)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-900 border border-slate-800 transition-all text-left flex items-center gap-2 ${btnStyle}`}
                >
                  <span className="inline-block w-2 h-2 rounded-full bg-current opacity-80" />
                  <span>{sample.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Input Form Card */}
      <form onSubmit={handleSubmit} className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-5">
        {/* Subject and Sender Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 space-y-1.5">
            <label className="block text-xs font-mono uppercase text-slate-400">
              Email Subject Line <span className="text-cyan-400">*</span>
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. URGENT: Unusual sign-in attempt detected on your account"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-sm font-sans transition-all"
            />
          </div>

          <div className="md:col-span-5 space-y-1.5">
            <label className="block text-xs font-mono uppercase text-slate-400">
              Sender Email / Header <span className="text-slate-500 text-[11px]">(Optional)</span>
            </label>
            <input
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="e.g. Security Center <support@micros0ft-verify.top>"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-sm font-sans transition-all"
            />
          </div>
        </div>

        {/* Email Body Text Area */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-mono uppercase text-slate-400">
              Email Body Content & Links <span className="text-cyan-400">*</span>
            </label>
            <span className="text-[11px] font-mono text-slate-500">
              {body.length} characters • {body.split(/\s+/).filter(Boolean).length} words
            </span>
          </div>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={8}
            placeholder="Paste raw email text, headers, or HTML links here... (e.g. Dear user, your account has been suspended within 24 hours. Click http://192.168.1.1/login to verify your credentials)"
            className="w-full p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-xs md:text-sm font-sans leading-relaxed transition-all resize-y"
          />
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>CLEAR FORM</span>
          </button>

          <button
            type="submit"
            disabled={isScanning || loading}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold font-mono text-xs md:text-sm shadow-glow-cyan transition-all disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
            <span>{isScanning ? 'ANALYZING THREATS...' : 'ANALYZE EMAIL'}</span>
          </button>
        </div>
      </form>

      {/* Loading Scanning Animation */}
      {isScanning && <ScanningLoader />}

      {/* Comprehensive Result Presentation Card */}
      {result && !isScanning && (
        <div className="glass-panel rounded-2xl border border-slate-700/80 overflow-hidden shadow-2xl animate-fadeIn space-y-6">
          {/* Result Banner Header */}
          <div className={`p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${
            result.predicted_class === 'Phishing'
              ? 'bg-red-950/40 border-red-500/30'
              : result.predicted_class === 'Spam'
              ? 'bg-amber-950/30 border-amber-500/30'
              : 'bg-emerald-950/30 border-emerald-500/30'
          }`}>
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
                Primary Classification Verdict
              </span>
              <div className="flex items-center gap-3">
                <CategoryBadge category={result.predicted_class} size="lg" />
                <RiskLevelBadge level={result.risk_level} />
              </div>
            </div>

            <div className="flex items-center gap-6">
              {/* Risk Score Dial */}
              <div className="text-right">
                <span className="text-[11px] font-mono text-slate-400 uppercase block">Threat Index</span>
                <span className={`text-2xl font-mono font-extrabold ${
                  result.risk_score >= 70 ? 'text-red-400' : result.risk_score >= 35 ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  {result.risk_score} / 100
                </span>
              </div>

              {/* Confidence Score */}
              <div className="text-right pl-6 border-l border-slate-700/60">
                <span className="text-[11px] font-mono text-slate-400 uppercase block">ML Confidence</span>
                <span className="text-2xl font-mono font-extrabold text-white">
                  {result.confidence}%
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 pt-0 space-y-6">
            {/* Security Advisory Box */}
            <div className={`p-4 rounded-xl border flex items-start gap-3 ${
              result.predicted_class === 'Phishing'
                ? 'bg-red-950/30 border-red-500/40 text-red-300'
                : result.predicted_class === 'Spam'
                ? 'bg-amber-950/30 border-amber-500/40 text-amber-300'
                : 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
            }`}>
              {result.predicted_class === 'Phishing' ? (
                <ShieldAlert className="w-5 h-5 shrink-0 text-red-400 mt-0.5" />
              ) : result.predicted_class === 'Spam' ? (
                <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400 mt-0.5" />
              )}
              <div>
                <h4 className="text-xs font-mono uppercase font-bold tracking-wider mb-1">
                  SECURITY ADVISORY & MITIGATION
                </h4>
                <p className="text-xs leading-relaxed">{result.recommendation}</p>
              </div>
            </div>

            {/* Clear Separation: Section A (ML Model) & Section B (Rule Indicators) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* SECTION A: Machine Learning Decision */}
              <div className="p-5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-xs font-mono uppercase font-bold text-white tracking-wider">
                      Section A: Machine Learning Model
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">TF-IDF Vectorizer</span>
                </div>

                <div>
                  <span className="text-xs font-medium text-slate-400 block mb-2">
                    Class Probability Distribution
                  </span>
                  <ProbabilityBar probabilities={result.probabilities} />
                </div>

                {/* Influential Keywords / Model features */}
                {result.influential_keywords && result.influential_keywords.length > 0 && (
                  <div className="pt-2 border-t border-slate-800">
                    <span className="text-[11px] font-mono text-slate-400 uppercase block mb-2">
                      Top Influential Features In This Email:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {result.influential_keywords.map((kw, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded text-[11px] font-mono bg-cyan-950/40 text-cyan-300 border border-cyan-500/30">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="text-[11px] text-slate-500 font-mono pt-1">
                  Inference latency: {result.execution_time_ms} ms
                </div>
              </div>

              {/* SECTION B: Rule-Based Suspicious Indicator Detector */}
              <div className="p-5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-red-400" />
                    <h3 className="text-xs font-mono uppercase font-bold text-white tracking-wider">
                      Section B: Rule-Based Indicators
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {result.indicator_count} Flagged
                  </span>
                </div>

                {result.indicators.length === 0 ? (
                  <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-emerald-400 flex items-center gap-3 text-xs">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <div>
                      <p className="font-semibold">Zero Rule Signatures Triggered</p>
                      <p className="text-slate-400 text-[11px] mt-0.5">No IP hosts, shortened URLs, or urgent credential requests were detected.</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                    {result.indicators.map((ind, idx) => (
                      <IndicatorCard key={idx} indicator={ind} />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Extracted URLs inspected */}
            {result.extracted_urls && result.extracted_urls.length > 0 && (
              <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800">
                <span className="text-xs font-mono uppercase text-slate-400 block mb-2 flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-cyan-400" />
                  Extracted Links Analyzed ({result.extracted_urls.length})
                </span>
                <ul className="space-y-1">
                  {result.extracted_urls.map((u, idx) => (
                    <li key={idx} className="text-xs font-mono text-cyan-300 break-all bg-slate-900/60 p-1.5 rounded border border-slate-800">
                      {u}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

