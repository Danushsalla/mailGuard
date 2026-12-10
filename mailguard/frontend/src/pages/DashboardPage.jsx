import React from 'react';
import { 
  ShieldCheck, AlertTriangle, AlertOctagon, Mail, Zap, 
  ArrowUpRight, RefreshCw, BarChart3, PieChart as PieChartIcon, 
  Clock, ExternalLink, ShieldAlert
} from 'lucide-react';
import { 
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import StatCard from '../components/StatCard';
import { CategoryBadge, RiskLevelBadge } from '../components/RiskBadge';

export default function DashboardPage({ stats, history, onAnalyzeClick, onViewDetail, onRefresh, loading }) {
  const distributionData = stats?.distribution || [
    { name: 'Legitimate', value: stats?.legitimate_count || 0, color: '#10b981' },
    { name: 'Spam', value: stats?.spam_count || 0, color: '#f59e0b' },
    { name: 'Phishing', value: stats?.phishing_count || 0, color: '#ef4444' }
  ];

  const dailyData = (stats?.daily_stats || []).map(item => ({
    ...item,
    formattedDate: item.date ? item.date.slice(5) : ''
  }));

  const recentItems = (history?.items || []).slice(0, 5);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Welcome / Headline banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 glass-panel rounded-2xl border border-cyan-500/20 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              CYBER DEFENSE INTELLIGENCE
            </span>
            <span className="text-slate-500 text-xs font-mono">• Multi-Class NLP Classifier</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            MailGuard Threat Telemetry
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Real-time classification pipeline analyzing incoming email streams for legitimate correspondence, promotional bulk spam, and credential harvesting phishing attacks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono border border-slate-700 transition-all disabled:opacity-50"
            title="Refresh Metrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
            <span>SYNC</span>
          </button>

          <button
            onClick={onAnalyzeClick}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black text-xs font-bold font-mono shadow-glow-cyan transition-all"
          >
            <Zap className="w-4 h-4 fill-black" />
            <span>NEW SCAN</span>
          </button>
        </div>
      </div>

      {/* 5 Core Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Scanned"
          value={stats?.total_analyzed || 0}
          subtitle="Processed email records"
          icon={Mail}
          color="cyan"
          change="All Time"
        />
        <StatCard
          title="Legitimate"
          value={stats?.legitimate_count || 0}
          subtitle={`${Math.round(((stats?.legitimate_count || 0) / (stats?.total_analyzed || 1)) * 100)}% of total`}
          icon={ShieldCheck}
          color="emerald"
        />
        <StatCard
          title="Spam Detected"
          value={stats?.spam_count || 0}
          subtitle={`${Math.round(((stats?.spam_count || 0) / (stats?.total_analyzed || 1)) * 100)}% of total`}
          icon={AlertTriangle}
          color="amber"
        />
        <StatCard
          title="Phishing Threats"
          value={stats?.phishing_count || 0}
          subtitle={`${Math.round(((stats?.phishing_count || 0) / (stats?.total_analyzed || 1)) * 100)}% of total`}
          icon={AlertOctagon}
          color="red"
        />
        <StatCard
          title="ML Accuracy"
          value={`${stats?.model_accuracy || 100.0}%`}
          subtitle="Trained model benchmark"
          icon={Zap}
          color="blue"
          change="Evaluated"
        />
      </div>

      {/* Charts Section: Pie Distribution + Daily Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Classification Distribution Pie Chart */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Threat Classification Ratio
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-mono">3 Classes</span>
          </div>

          <div className="flex-1 min-h-[260px] flex items-center justify-center">
            {stats?.total_analyzed === 0 ? (
              <p className="text-sm text-slate-500 font-mono">No analyses recorded yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#0f172a" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      color: '#f8fafc',
                      fontSize: '12px',
                      fontFamily: 'monospace'
                    }}
                  />
                  <Legend
                    formatter={(val) => <span className="text-xs text-slate-300 font-mono mr-2">{val}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Quick summary footer */}
          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-800/80 text-center">
            <div>
              <span className="text-[11px] text-emerald-400 font-mono block">Legit</span>
              <span className="text-base font-bold text-white font-mono">{stats?.legitimate_count || 0}</span>
            </div>
            <div>
              <span className="text-[11px] text-amber-400 font-mono block">Spam</span>
              <span className="text-base font-bold text-white font-mono">{stats?.spam_count || 0}</span>
            </div>
            <div>
              <span className="text-[11px] text-red-400 font-mono block">Phishing</span>
              <span className="text-base font-bold text-white font-mono">{stats?.phishing_count || 0}</span>
            </div>
          </div>
        </div>

        {/* Daily Email Analysis Statistics Bar Chart */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Analysis Velocity & Activity Timeline
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-mono">Daily Breakdown</span>
          </div>

          <div className="flex-1 min-h-[260px] flex items-center justify-center">
            {dailyData.length === 0 ? (
              <p className="text-sm text-slate-500 font-mono">Awaiting daily activity logs</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="formattedDate" stroke="#64748b" fontSize={11} fontFamily="monospace" />
                  <YAxis stroke="#64748b" fontSize={11} fontFamily="monospace" allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      color: '#f8fafc',
                      fontSize: '12px',
                      fontFamily: 'monospace'
                    }}
                  />
                  <Legend
                    formatter={(val) => <span className="text-xs text-slate-300 font-mono capitalize">{val}</span>}
                  />
                  <Bar dataKey="legitimate" name="Legitimate" fill="#10b981" radius={[4, 4, 0, 0]} stackId="a" />
                  <Bar dataKey="spam" name="Spam" fill="#f59e0b" radius={[4, 4, 0, 0]} stackId="a" />
                  <Bar dataKey="phishing" name="Phishing" fill="#ef4444" radius={[4, 4, 0, 0]} stackId="a" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Average confidence bar */}
          <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
            <span>Average Model Decision Confidence:</span>
            <span className="text-cyan-400 font-bold">{stats?.average_confidence || 98.2}%</span>
          </div>
        </div>
      </div>

      {/* Recent Email Analysis History Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              Recent Analysis Feed
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Latest emails inspected by the hybrid NLP & Rule engine
            </p>
          </div>
          <button
            onClick={() => onAnalyzeClick('history')}
            className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 font-mono group"
          >
            <span>VIEW ALL</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-950/40 text-[11px] font-mono uppercase text-slate-400">
                <th className="py-3 px-6">Timestamp</th>
                <th className="py-3 px-6">Subject</th>
                <th className="py-3 px-6">Sender</th>
                <th className="py-3 px-6">Classification</th>
                <th className="py-3 px-6">Confidence</th>
                <th className="py-3 px-6">Risk Level</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {recentItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-500 font-mono">
                    No recent analyses found. Click "NEW SCAN" to test an email.
                  </td>
                </tr>
              ) : (
                recentItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-6 font-mono text-slate-400 whitespace-nowrap">
                      {item.created_at ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                    </td>
                    <td className="py-3.5 px-6 font-medium text-slate-200 max-w-xs truncate" title={item.subject}>
                      {item.subject || '(No Subject)'}
                    </td>
                    <td className="py-3.5 px-6 font-mono text-slate-400 max-w-xs truncate" title={item.sender}>
                      {item.sender || '(Unknown)'}
                    </td>
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      <CategoryBadge category={item.predicted_class} size="sm" />
                    </td>
                    <td className="py-3.5 px-6 font-mono font-bold text-white whitespace-nowrap">
                      {Math.round((item.confidence || 0) * 100)}%
                    </td>
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      <RiskLevelBadge level={item.risk_level} />
                    </td>
                    <td className="py-3.5 px-6 text-right whitespace-nowrap">
                      <button
                        onClick={() => onViewDetail(item)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-400 hover:text-cyan-300 font-mono text-[11px] transition-colors"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

