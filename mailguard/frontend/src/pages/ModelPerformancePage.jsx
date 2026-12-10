import React from 'react';
import { 
  BarChart2, Cpu, Database, CheckCircle2, Award, 
  Layers, Code, RefreshCw, Zap, Table, GitCommit 
} from 'lucide-react';
import StatCard from '../components/StatCard';

export default function ModelPerformancePage({ metrics, onRefresh, loading }) {
  if (!metrics) {
    return (
      <div className="p-12 text-center glass-panel rounded-2xl border border-slate-800">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto mb-3" />
        <h3 className="text-base font-mono text-white">Loading Machine Learning Metrics...</h3>
      </div>
    );
  }

  const classes = metrics.classes || ['Legitimate', 'Phishing', 'Spam'];
  const cm = metrics.confusion_matrix || [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const classMetrics = metrics.class_metrics || {};
  const topKeywords = metrics.top_keywords_per_class || {};

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              EVALUATION REPORT
            </span>
            <span className="text-slate-500 text-xs font-mono">• Scikit-learn Classifier Benchmark</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Machine Learning Model Performance
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Empirical test set metrics, confusion matrix, and feature importance across all three classification categories.
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono border border-slate-700 transition-all self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          <span>RELOAD METRICS</span>
        </button>
      </div>

      {/* 4 Core Evaluation Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Overall Test Accuracy"
          value={`${metrics.accuracy}%`}
          subtitle={`Evaluated on ${metrics.test_samples} unseen samples`}
          icon={Award}
          color="cyan"
          change="Top Metric"
        />
        <StatCard
          title="Macro Precision"
          value={`${metrics.precision_macro}%`}
          subtitle="Mean across all 3 classes"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Macro Recall"
          value={`${metrics.recall_macro}%`}
          subtitle="Sensitivity to threat signals"
          icon={Zap}
          color="blue"
        />
        <StatCard
          title="Macro F1-Score"
          value={`${metrics.f1_macro}%`}
          subtitle="Harmonic mean of precision & recall"
          icon={Cpu}
          color="amber"
        />
      </div>

      {/* Dataset & Split Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl glass-panel border border-slate-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] uppercase font-mono text-slate-400">Total Samples</span>
            <div className="text-xl font-bold font-mono text-white">{metrics.total_samples} Emails</div>
          </div>
          <Database className="w-5 h-5 text-cyan-400 opacity-80" />
        </div>

        <div className="p-4 rounded-xl glass-panel border border-slate-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] uppercase font-mono text-slate-400">Training Split (80%)</span>
            <div className="text-xl font-bold font-mono text-white">{metrics.train_samples} Samples</div>
          </div>
          <Layers className="w-5 h-5 text-blue-400 opacity-80" />
        </div>

        <div className="p-4 rounded-xl glass-panel border border-slate-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] uppercase font-mono text-slate-400">Holdout Test Split (20%)</span>
            <div className="text-xl font-bold font-mono text-white">{metrics.test_samples} Samples</div>
          </div>
          <GitCommit className="w-5 h-5 text-emerald-400 opacity-80" />
        </div>
      </div>

      {/* Per-Class Evaluation Table & Confusion Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Per-Class Performance Table */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Table className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Per-Category Classification Breakdown
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                    <th className="py-2.5 px-3">Class</th>
                    <th className="py-2.5 px-3 text-right">Precision</th>
                    <th className="py-2.5 px-3 text-right">Recall</th>
                    <th className="py-2.5 px-3 text-right">F1-Score</th>
                    <th className="py-2.5 px-3 text-right">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs font-mono">
                  {classes.map((cls) => {
                    const row = classMetrics[cls] || {};
                    const badgeColor = cls === 'Legitimate' ? 'text-emerald-400' : cls === 'Spam' ? 'text-amber-400' : 'text-red-400';
                    return (
                      <tr key={cls} className="hover:bg-slate-800/30">
                        <td className={`py-3 px-3 font-semibold ${badgeColor}`}>
                          {cls}
                        </td>
                        <td className="py-3 px-3 text-right text-slate-200">
                          {row.precision !== undefined ? `${row.precision}%` : 'N/A'}
                        </td>
                        <td className="py-3 px-3 text-right text-slate-200">
                          {row.recall !== undefined ? `${row.recall}%` : 'N/A'}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-white">
                          {row.f1_score !== undefined ? `${row.f1_score}%` : 'N/A'}
                        </td>
                        <td className="py-3 px-3 text-right text-slate-400">
                          {row.support || 0}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] text-slate-500 font-mono flex items-center justify-between">
            <span>Stratified 5-Fold Cross Validated</span>
            <span>Weighted F1: {metrics.f1_weighted}%</span>
          </div>
        </div>

        {/* 3x3 Confusion Matrix Heatmap */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Confusion Matrix Heatmap
                </h3>
              </div>
              <span className="text-[11px] text-slate-500 font-mono">Test Partition</span>
            </div>

            <div className="mt-4">
              {/* Predicted class header */}
              <div className="text-center text-[10px] font-mono text-cyan-400 uppercase tracking-widest mb-2">
                Predicted Class →
              </div>

              <div className="grid grid-cols-4 gap-1 text-center font-mono text-xs">
                {/* Top left corner blank */}
                <div className="p-2 text-[10px] text-slate-500 flex items-center justify-center">
                  True ↓
                </div>
                {classes.map((cls) => (
                  <div key={cls} className="p-2 text-[11px] font-semibold text-slate-300 truncate" title={cls}>
                    {cls.slice(0, 4)}
                  </div>
                ))}

                {/* Matrix Rows */}
                {classes.map((trueCls, rowIdx) => (
                  <React.Fragment key={trueCls}>
                    <div className="p-2 text-[11px] font-semibold text-slate-300 flex items-center justify-end pr-2 truncate" title={trueCls}>
                      {trueCls.slice(0, 4)}
                    </div>
                    {classes.map((predCls, colIdx) => {
                      const count = cm[rowIdx] ? cm[rowIdx][colIdx] : 0;
                      const isDiagonal = rowIdx === colIdx;
                      const bg = isDiagonal 
                        ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 font-bold shadow-glow-cyan/10' 
                        : count > 0 
                        ? 'bg-red-500/20 border-red-500/30 text-red-300' 
                        : 'bg-slate-900/60 border-slate-800/80 text-slate-600';

                      return (
                        <div
                          key={`${rowIdx}-${colIdx}`}
                          className={`p-3 rounded-lg border flex items-center justify-center text-sm transition-all ${bg}`}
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

          <div className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] text-slate-400 font-mono flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded bg-cyan-400 inline-block" />
              Diagonal = Correct Predictions
            </span>
            <span className="text-slate-500">N = {metrics.test_samples}</span>
          </div>
        </div>
      </div>

      {/* Model Architecture & Learned Discriminating Keywords */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Architecture Specs */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Code className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-mono uppercase font-bold text-white tracking-wider">
              Classifier Architecture
            </h3>
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div className="flex justify-between border-b border-slate-900 pb-2">
              <span className="text-slate-500">Model Algorithm:</span>
              <span className="text-slate-200">Multinomial Logistic Regression</span>
            </div>
            <div className="flex justify-between border-b border-slate-900 pb-2">
              <span className="text-slate-500">Optimization Solver:</span>
              <span className="text-cyan-400">L-BFGS (C=2.0)</span>
            </div>
            <div className="flex justify-between border-b border-slate-900 pb-2">
              <span className="text-slate-500">Feature Extractor:</span>
              <span className="text-slate-200">TF-IDF Vectorizer</span>
            </div>
            <div className="flex justify-between border-b border-slate-900 pb-2">
              <span className="text-slate-500">N-gram Range:</span>
              <span className="text-slate-200">(1, 2) Unigrams + Bigrams</span>
            </div>
            <div className="flex justify-between border-b border-slate-900 pb-2">
              <span className="text-slate-500">Vocabulary Size:</span>
              <span className="text-cyan-400 font-bold">{metrics.vocabulary_size} Features</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Sublinear TF Scaling:</span>
              <span className="text-emerald-400">Enabled (log(tf) + 1)</span>
            </div>
          </div>
        </div>

        {/* Learned Top Features per Class */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-mono uppercase font-bold text-white tracking-wider">
                Top Discriminating Feature Keywords (Explainable AI)
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-500">High Coefficient Weights</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Legitimate Keywords */}
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-emerald-500/20 space-y-2">
              <span className="text-xs font-bold font-mono text-emerald-400 block border-b border-emerald-500/20 pb-1">
                Legitimate (Safe)
              </span>
              <div className="flex flex-wrap gap-1">
                {(topKeywords['Legitimate'] || ['meeting', 'sprint', 'review', 'attached', 'thanks', 'architecture', 'team', 'calendar']).map((kw, i) => (
                  <span key={i} className="px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-950/40 text-emerald-300 border border-emerald-500/30">
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            {/* Spam Keywords */}
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-amber-500/20 space-y-2">
              <span className="text-xs font-bold font-mono text-amber-400 block border-b border-amber-500/20 pb-1">
                Spam (Bulk)
              </span>
              <div className="flex flex-wrap gap-1">
                {(topKeywords['Spam'] || ['free', 'discount', 'prize', 'winner', 'moneynumber', 'deal', 'casino', 'clearance']).map((kw, i) => (
                  <span key={i} className="px-2 py-0.5 rounded text-[11px] font-mono bg-amber-950/40 text-amber-300 border border-amber-500/30">
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            {/* Phishing Keywords */}
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-red-500/20 space-y-2">
              <span className="text-xs font-bold font-mono text-red-400 block border-b border-red-500/20 pb-1">
                Phishing (Malicious)
              </span>
              <div className="flex flex-wrap gap-1">
                {(topKeywords['Phishing'] || ['urgent', 'suspend', 'verify', 'ipaddr', 'httpaddr', 'password', 'security', 'restricted']).map((kw, i) => (
                  <span key={i} className="px-2 py-0.5 rounded text-[11px] font-mono bg-red-950/40 text-red-300 border border-red-500/30">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

