import React from 'react';
import {
  ShieldCheck, AlertTriangle, AlertOctagon, Mail, Zap,
  ArrowUpRight, RefreshCw, BarChart3, PieChart as PieChartIcon,
  Clock
} from 'lucide-react';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import StatCard from '../components/StatCard';
import { CategoryBadge, RiskLevelBadge } from '../components/RiskBadge';

export default function DashboardPage({
  stats,
  history,
  onAnalyzeClick,
  onHistoryClick,
  onViewDetail,
  onRefresh,
  loading
}) {
  const rawDistribution = [
    { name: 'Legitimate', value: stats?.legitimate_count || 0, color: '#4ADE80' },
    { name: 'Spam', value: stats?.spam_count || 0, color: '#FBBF24' },
    { name: 'Phishing', value: stats?.phishing_count || 0, color: '#F87171' }
  ];
  const distributionData = rawDistribution.filter((item) => item.value > 0);

  const dailyData = (stats?.daily_stats || []).map((item) => ({
    ...item,
    formattedDate: item.date ? item.date.slice(5) : ''
  }));

  const recentItems = (history?.items || []).slice(0, 5);
  const totalCount = stats?.total_analyzed || 0;

  return (
    <div className="space-y-6">
      {/* Compact Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
            Threat Telemetry
          </h1>
          <p className="text-sm text-[#111111]/75 mt-0.5">
            Live overview of scanned emails, threat distribution, and classifier confidence.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="nb-btn nb-focus flex items-center gap-2 px-3.5 py-2 bg-white text-[#111111] text-xs font-bold font-mono uppercase"
          >
            <RefreshCw className={`w-3.5 h-3.5 stroke-[2.25] ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Sync</span>
          </button>

          <button
            type="button"
            onClick={onAnalyzeClick}
            className="nb-btn nb-focus flex items-center gap-2 px-4 py-2 bg-[#FFDE00] text-[#111111] text-xs font-bold font-mono uppercase"
          >
            <Zap className="w-3.5 h-3.5 fill-[#111111]" aria-hidden="true" />
            <span>New Scan</span>
          </button>
        </div>
      </div>

      {/* 5 Core Metric Cards */}
      <section aria-label="Key Telemetry Metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Scanned"
          value={totalCount}
          subtitle="All inspected emails"
          icon={Mail}
          color="cyan"
        />
        <StatCard
          title="Legitimate"
          value={stats?.legitimate_count || 0}
          subtitle={`${totalCount ? Math.round(((stats?.legitimate_count || 0) / totalCount) * 100) : 0}% • Click to filter`}
          icon={ShieldCheck}
          color="emerald"
          onClick={() => onHistoryClick('Legitimate')}
        />
        <StatCard
          title="Spam"
          value={stats?.spam_count || 0}
          subtitle={`${totalCount ? Math.round(((stats?.spam_count || 0) / totalCount) * 100) : 0}% • Click to filter`}
          icon={AlertTriangle}
          color="amber"
          onClick={() => onHistoryClick('Spam')}
        />
        <StatCard
          title="Phishing"
          value={stats?.phishing_count || 0}
          subtitle={`${totalCount ? Math.round(((stats?.phishing_count || 0) / totalCount) * 100) : 0}% • Click to filter`}
          icon={AlertOctagon}
          color="red"
          onClick={() => onHistoryClick('Phishing')}
        />
        <StatCard
          title="ML Accuracy"
          value={`${stats?.model_accuracy || 100.0}%`}
          subtitle="Holdout test benchmark"
          icon={Zap}
          color="blue"
          change="Ready"
        />
      </section>

      {/* Charts Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Classification Distribution Pie Chart */}
        <div className="lg:col-span-5 nb-card p-5 flex flex-col bg-white">
          <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-[#111111]/15">
            <div className="flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-[#111111] stroke-[2.25]" aria-hidden="true" />
              <h2 className="text-sm font-bold text-[#111111]">
                Classification Ratio
              </h2>
            </div>
            <span className="text-xs text-[#111111]/65 font-mono">3 Classes</span>
          </div>

          <div className="flex-1 min-h-[240px] flex items-center justify-center">
            {distributionData.length === 0 ? (
              <div className="text-center space-y-3 py-6">
                <p className="text-sm text-[#111111]/75 font-medium">
                  No email scans recorded yet.
                </p>
                <button
                  type="button"
                  onClick={onAnalyzeClick}
                  className="nb-btn nb-focus px-4 py-2 bg-[#FFDE00] text-[#111111] text-xs font-bold font-mono uppercase"
                >
                  Scan First Email
                </button>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#111111" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '2px solid #111111',
                      boxShadow: '3px 3px 0px #111111',
                      borderRadius: '0px',
                      color: '#111111',
                      fontSize: '12px',
                      fontWeight: 600,
                      fontFamily: 'JetBrains Mono, monospace'
                    }}
                  />
                  <Legend
                    formatter={(val) => <span className="text-xs text-[#111111] font-semibold font-mono mr-2">{val}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t-2 border-[#111111]/15 text-center">
            <div className="p-2 bg-[#DCFCE7] border border-[#111111]">
              <span className="text-[11px] text-[#111111]/75 font-semibold font-mono block">Legit</span>
              <span className="text-base font-bold text-[#111111] font-mono tabular-nums">{stats?.legitimate_count || 0}</span>
            </div>
            <div className="p-2 bg-[#FEF3C7] border border-[#111111]">
              <span className="text-[11px] text-[#111111]/75 font-semibold font-mono block">Spam</span>
              <span className="text-base font-bold text-[#111111] font-mono tabular-nums">{stats?.spam_count || 0}</span>
            </div>
            <div className="p-2 bg-[#FEE2E2] border border-[#111111]">
              <span className="text-[11px] text-[#111111]/75 font-semibold font-mono block">Phishing</span>
              <span className="text-base font-bold text-[#111111] font-mono tabular-nums">{stats?.phishing_count || 0}</span>
            </div>
          </div>
        </div>

        {/* Daily Email Analysis Statistics Bar Chart */}
        <div className="lg:col-span-7 nb-card p-5 flex flex-col bg-white">
          <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-[#111111]/15">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#111111] stroke-[2.25]" aria-hidden="true" />
              <h2 className="text-sm font-bold text-[#111111]">
                Daily Scan Activity
              </h2>
            </div>
            <span className="text-xs text-[#111111]/65 font-mono">Timeline</span>
          </div>

          <div className="flex-1 min-h-[240px] flex items-center justify-center">
            {dailyData.length === 0 ? (
              <p className="text-sm text-[#111111]/70 font-medium">
                Daily breakdown will appear after your first scan.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={dailyData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#111111" strokeOpacity={0.15} />
                  <XAxis dataKey="formattedDate" stroke="#111111" tick={{ fill: '#111111', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
                  <YAxis stroke="#111111" tick={{ fill: '#111111', fontSize: 11, fontFamily: 'JetBrains Mono' }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '2px solid #111111',
                      boxShadow: '3px 3px 0px #111111',
                      borderRadius: '0px',
                      color: '#111111',
                      fontSize: '12px',
                      fontWeight: 600,
                      fontFamily: 'JetBrains Mono, monospace'
                    }}
                  />
                  <Legend
                    formatter={(val) => <span className="text-xs text-[#111111] font-semibold font-mono capitalize">{val}</span>}
                  />
                  <Bar dataKey="legitimate" name="Legitimate" fill="#4ADE80" stroke="#111111" strokeWidth={1.5} stackId="a" />
                  <Bar dataKey="spam" name="Spam" fill="#FBBF24" stroke="#111111" strokeWidth={1.5} stackId="a" />
                  <Bar dataKey="phishing" name="Phishing" fill="#F87171" stroke="#111111" strokeWidth={1.5} stackId="a" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="mt-3 pt-3 border-t-2 border-[#111111]/15 flex items-center justify-between text-xs font-mono">
            <span className="text-[#111111]/75">Average Decision Confidence</span>
            <span className="px-2 py-0.5 bg-[#FFDE00] border border-[#111111] font-bold text-[#111111] tabular-nums">
              {stats?.average_confidence || 98.2}%
            </span>
          </div>
        </div>
      </section>

      {/* Recent Email Analysis History Table */}
      <section className="nb-card bg-white overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b-2 border-[#111111] bg-[#FAF8F3]">
          <div>
            <h2 className="text-sm font-bold text-[#111111] flex items-center gap-2">
              <Clock className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
              Recent Analyses
            </h2>
            <p className="text-xs text-[#111111]/70 mt-0.5">
              Click any row to inspect ML probabilities and heuristic indicators.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onHistoryClick('all')}
            className="nb-btn nb-focus self-start sm:self-auto flex items-center gap-1 px-3 py-1.5 bg-white text-[#111111] text-xs font-bold font-mono uppercase"
          >
            <span>View All</span>
            <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.25]" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-[#111111] bg-white text-[11px] font-mono font-bold uppercase text-[#111111]/70">
                <th className="py-3 px-5">Time</th>
                <th className="py-3 px-5">Subject</th>
                <th className="py-3 px-5">Sender</th>
                <th className="py-3 px-5">Classification</th>
                <th className="py-3 px-5">Confidence</th>
                <th className="py-3 px-5">Risk</th>
                <th className="py-3 px-5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111111]/15 text-xs">
              {recentItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-[#111111]/70 font-medium">
                    No recent analyses found. Click &quot;New Scan&quot; to test an email.
                  </td>
                </tr>
              ) : (
                recentItems.map((item) => (
                  <tr
                    key={item.id}
                    onClick={(e) => onViewDetail(item, e.currentTarget)}
                    className="hover:bg-[#FAF8F3] transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-5 font-mono text-[#111111]/75 whitespace-nowrap tabular-nums">
                      {item.created_at ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                    </td>
                    <td className="py-3 px-5 font-semibold text-[#111111] max-w-xs truncate" title={item.subject}>
                      {item.subject || '(No Subject)'}
                    </td>
                    <td className="py-3 px-5 font-mono text-[#111111]/75 max-w-xs truncate" title={item.sender}>
                      {item.sender || '(Unknown)'}
                    </td>
                    <td className="py-3 px-5 whitespace-nowrap">
                      <CategoryBadge category={item.predicted_class} size="sm" />
                    </td>
                    <td className="py-3 px-5 font-mono font-bold text-[#111111] whitespace-nowrap tabular-nums">
                      {Math.round((item.confidence || 0) * 100)}%
                    </td>
                    <td className="py-3 px-5 whitespace-nowrap">
                      <RiskLevelBadge level={item.risk_level} />
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewDetail(item, e.currentTarget);
                        }}
                        className="nb-btn-flat nb-focus px-2.5 py-1 bg-[#FAF8F3] hover:bg-[#FFDE00] text-[#111111] font-mono font-bold text-[11px] uppercase"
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
      </section>
    </div>
  );
}
