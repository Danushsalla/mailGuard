import React from 'react';
import {
  BarChart2, Cpu, Database, CheckCircle2, Award,
  Layers, Code, RefreshCw, Zap, Table, GitCommit
} from 'lucide-react';
import StatCard from '../components/StatCard';

export default function ModelPerformancePage({ metrics, onRefresh, loading }) {
  if (!metrics) {
    return (
      <div className="nb-card p-12 text-center bg-white">
        <RefreshCw className="w-7 h-7 text-[#111111] animate-spin mx-auto mb-3" aria-hidden="true" />
        <h2 className="text-base font-mono font-bold text-[#111111]">
          Loading Machine Learning Metrics...
        </h2>
      </div>
    );
  }

  const classes = metrics.classes || ['Legitimate', 'Phishing', 'Spam'];
  const cm = metrics.confusion_matrix || [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const classMetrics = metrics.class_metrics || {};
  const topKeywords = metrics.top_keywords_per_class || {};

  return (
    <div className="space-y-6">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
            Model Performance
          </h1>
          <p className="text-sm text-[#111111]/75 mt-0.5">
            Holdout test metrics, confusion matrix, and learned feature importance across all 3 classes.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="nb-btn nb-focus flex items-center gap-2 px-4 py-2 bg-white text-[#111111] text-xs font-bold font-mono uppercase self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 stroke-[2.25] ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Reload Metrics</span>
        </button>
      </div>

      {/* 4 Core Evaluation Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Evaluation Summary">
        <StatCard
          title="Test Accuracy"
          value={`${metrics.accuracy}%`}
          subtitle={`${metrics.test_samples} unseen samples`}
          icon={Award}
          color="blue"
        />
        <StatCard
          title="Macro Precision"
          value={`${metrics.precision_macro}%`}
          subtitle="Mean across 3 classes"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Macro Recall"
          value={`${metrics.recall_macro}%`}
          subtitle="Threat signal sensitivity"
          icon={Zap}
          color="cyan"
        />
        <StatCard
          title="Macro F1-Score"
          value={`${metrics.f1_macro}%`}
          subtitle="Precision/recall balance"
          icon={Cpu}
          color="amber"
        />
      </section>

      {/* Dataset Split Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4" aria-label="Dataset Partitioning">
        <div className="nb-card p-4 bg-white flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase font-mono font-bold text-[#111111]/65">Total Corpus</span>
            <div className="text-xl font-bold font-mono text-[#111111] tabular-nums">{metrics.total_samples} Emails</div>
          </div>
          <Database className="w-5 h-5 text-[#111111]/75" aria-hidden="true" />
        </div>

        <div className="nb-card p-4 bg-white flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase font-mono font-bold text-[#111111]/65">Training Split (80%)</span>
            <div className="text-xl font-bold font-mono text-[#111111] tabular-nums">{metrics.train_samples} Samples</div>
          </div>
          <Layers className="w-5 h-5 text-[#111111]/75" aria-hidden="true" />
        </div>

        <div className="nb-card p-4 bg-white flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase font-mono font-bold text-[#111111]/65">Holdout Test (20%)</span>
            <div className="text-xl font-bold font-mono text-[#111111] tabular-nums">{metrics.test_samples} Samples</div>
          </div>
          <GitCommit className="w-5 h-5 text-[#111111]/75" aria-hidden="true" />
        </div>
      </section>

      {/* Per-Class Evaluation Table & Confusion Matrix */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 nb-card p-5 bg-white flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 pb-3 border-b-2 border-[#111111]/15">
              <Table className="w-4 h-4 text-[#111111]" aria-hidden="true" />
              <h2 className="text-sm font-bold text-[#111111]">
                Per-Category Breakdown
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-[#111111] bg-[#FAF8F3] text-[11px] font-mono font-bold uppercase text-[#111111]/75">
                    <th className="py-2.5 px-3">Class</th>
                    <th className="py-2.5 px-3 text-right">Precision</th>
                    <th className="py-2.5 px-3 text-right">Recall</th>
                    <th className="py-2.5 px-3 text-right">F1-Score</th>
                    <th className="py-2.5 px-3 text-right">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#111111]/15 text-xs font-mono">
                  {classes.map((cls) => {
                    const row = classMetrics[cls] || {};
                    const tagBg =
                      cls === 'Legitimate'
                        ? 'bg-[#DCFCE7]'
                        : cls === 'Spam'
                        ? 'bg-[#FEF3C7]'
                        : 'bg-[#FEE2E2]';
                    return (
                      <tr key={cls} className="hover:bg-[#FAF8F3]">
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 border border-[#111111] font-bold text-[#111111] ${tagBg}`}>
                            {cls}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right text-[#111111] tabular-nums">
                          {row.precision !== undefined ? `${row.precision}%` : 'N/A'}
                        </td>
                        <td className="py-3 px-3 text-right text-[#111111] tabular-nums">
                          {row.recall !== undefined ? `${row.recall}%` : 'N/A'}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-[#111111] tabular-nums">
                          {row.f1_score !== undefined ? `${row.f1_score}%` : 'N/A'}
                        </td>
                        <td className="py-3 px-3 text-right text-[#111111]/75 tabular-nums">
                          {row.support || 0}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t-2 border-[#111111]/15 text-xs text-[#111111]/75 font-mono flex flex-wrap items-center justify-between gap-2">
            <span>Stratified 5-Fold Cross Validated</span>
            <span className="px-2 py-0.5 bg-[#FFDE00] border border-[#111111] font-bold text-[#111111] tabular-nums">
              Weighted F1: {metrics.f1_weighted}%
            </span>
          </div>
        </div>

        {/* 3x3 Confusion Matrix */}
        <div className="lg:col-span-5 nb-card p-5 bg-white flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-[#111111]/15">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-[#111111]" aria-hidden="true" />
                <h2 className="text-sm font-bold text-[#111111]">
                  Confusion Matrix
                </h2>
              </div>
              <span className="text-xs text-[#111111]/65 font-mono">Holdout Set</span>
            </div>

            <div>
              <div className="text-center text-[10px] font-mono font-bold text-[#111111]/65 uppercase tracking-wider mb-2">
                Predicted Class →
              </div>

              <div className="grid grid-cols-4 gap-1.5 text-center font-mono text-xs">
                <div className="p-2 text-[10px] font-bold text-[#111111]/65 flex items-center justify-center">
                  True ↓
                </div>
                {classes.map((cls) => (
                  <div key={cls} className="p-2 text-[11px] font-bold text-[#111111] bg-[#FAF8F3] border border-[#111111] truncate" title={cls}>
                    {cls.slice(0, 5)}
                  </div>
                ))}

                {classes.map((trueCls, rowIdx) => (
                  <React.Fragment key={trueCls}>
                    <div className="p-2 text-[11px] font-bold text-[#111111] bg-[#FAF8F3] border border-[#111111] flex items-center justify-center truncate" title={trueCls}>
                      {trueCls.slice(0, 5)}
                    </div>
                    {classes.map((predCls, colIdx) => {
                      const count = cm[rowIdx] ? cm[rowIdx][colIdx] : 0;
                      const isDiagonal = rowIdx === colIdx;
                      const bg = isDiagonal
                        ? 'bg-[#86EFAC] text-[#111111] font-bold'
                        : count > 0
                        ? 'bg-[#FCA5A5] text-[#111111] font-bold'
                        : 'bg-white text-[#111111]/50';

                      return (
                        <div
                          key={`${rowIdx}-${colIdx}`}
                          className={`p-3 border border-[#111111] flex items-center justify-center text-sm tabular-nums ${bg}`}
                          title={`True: ${trueCls}, Predicted: ${predCls} (${count})`}
                        >
                          {count}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t-2 border-[#111111]/15 text-xs text-[#111111]/75 font-mono flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#86EFAC] border border-[#111111] inline-block" aria-hidden="true" />
              Diagonal = Correct
            </span>
            <span className="tabular-nums">N = {metrics.test_samples}</span>
          </div>
        </div>
      </section>

      {/* Model Architecture & Learned Keywords */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="nb-card p-5 bg-white space-y-3.5">
          <div className="flex items-center gap-2 border-b-2 border-[#111111]/15 pb-3">
            <Code className="w-4 h-4 text-[#111111]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[#111111]">
              Classifier Specs
            </h2>
          </div>

          <div className="space-y-2.5 text-xs font-mono">
            <div className="flex justify-between gap-2 border-b border-[#111111]/15 pb-2">
              <span className="text-[#111111]/65">Algorithm</span>
              <span className="text-[#111111] font-semibold text-right">Logistic Regression</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[#111111]/15 pb-2">
              <span className="text-[#111111]/65">Solver</span>
              <span className="text-[#111111] font-semibold">L-BFGS (C=2.0)</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[#111111]/15 pb-2">
              <span className="text-[#111111]/65">Vectorizer</span>
              <span className="text-[#111111] font-semibold">TF-IDF</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[#111111]/15 pb-2">
              <span className="text-[#111111]/65">N-grams</span>
              <span className="text-[#111111] font-semibold">(1, 2) Unigrams + Bigrams</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[#111111]/15 pb-2">
              <span className="text-[#111111]/65">Vocabulary</span>
              <span className="text-[#111111] font-bold tabular-nums">{metrics.vocabulary_size} features</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#111111]/65">Sublinear TF</span>
              <span className="text-[#111111] font-semibold">Enabled</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 nb-card p-5 bg-white space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#111111]/15 pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#111111]" aria-hidden="true" />
              <h2 className="text-sm font-bold text-[#111111]">
                Top Discriminating Keywords (Explainable AI)
              </h2>
            </div>
            <span className="text-xs font-mono text-[#111111]/65">High Coefficient Weights</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3.5 bg-[#FAF8F3] border-2 border-[#111111] space-y-2.5">
              <span className="inline-block px-2 py-0.5 bg-[#DCFCE7] border border-[#111111] text-xs font-bold font-mono text-[#111111]">
                Legitimate
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(topKeywords['Legitimate'] || ['meeting', 'sprint', 'review', 'attached', 'thanks', 'architecture', 'team', 'calendar']).map((kw, i) => (
                  <span key={i} className="px-2 py-0.5 text-[11px] font-mono bg-white text-[#111111] border border-[#111111]">
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3.5 bg-[#FAF8F3] border-2 border-[#111111] space-y-2.5">
              <span className="inline-block px-2 py-0.5 bg-[#FEF3C7] border border-[#111111] text-xs font-bold font-mono text-[#111111]">
                Spam
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(topKeywords['Spam'] || ['free', 'discount', 'prize', 'winner', 'moneynumber', 'deal', 'casino', 'clearance']).map((kw, i) => (
                  <span key={i} className="px-2 py-0.5 text-[11px] font-mono bg-white text-[#111111] border border-[#111111]">
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3.5 bg-[#FAF8F3] border-2 border-[#111111] space-y-2.5">
              <span className="inline-block px-2 py-0.5 bg-[#FEE2E2] border border-[#111111] text-xs font-bold font-mono text-[#111111]">
                Phishing
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(topKeywords['Phishing'] || ['urgent', 'suspend', 'verify', 'ipaddr', 'httpaddr', 'password', 'security', 'restricted']).map((kw, i) => (
                  <span key={i} className="px-2 py-0.5 text-[11px] font-mono bg-white text-[#111111] border border-[#111111]">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
