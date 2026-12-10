import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import AnalyzePage from './pages/AnalyzePage';
import HistoryPage from './pages/HistoryPage';
import ModelPerformancePage from './pages/ModelPerformancePage';
import HistoryDetailModal from './components/HistoryDetailModal';
import { api } from './services/api';
import { Shield, Terminal, CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState({ items: [], total: 0 });
  const [metrics, setMetrics] = useState(null);
  const [samples, setSamples] = useState([]);
  const [isOnline, setIsOnline] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  // History filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Load initial datasets
  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      // Check health
      await api.getHealth();
      setIsOnline(true);

      // Load stats, metrics, samples
      const [statsData, metricsData, samplesData] = await Promise.all([
        api.getStats().catch(() => null),
        api.getModelMetrics().catch(() => null),
        api.getSamples().catch(() => [])
      ]);

      if (statsData) setStats(statsData);
      if (metricsData) setMetrics(metricsData);
      if (samplesData) setSamples(samplesData);
    } catch (err) {
      console.warn('Backend connection issue:', err);
      setIsOnline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch paginated/filtered history
  const fetchHistory = useCallback(async () => {
    try {
      const data = await api.getHistory({
        limit: 50,
        offset: 0,
        search: searchQuery,
        category: selectedCategory
      });
      setHistory(data);
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  }, [searchQuery, selectedCategory]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Handle new email analysis
  const handleAnalyzeEmail = async (emailData) => {
    const result = await api.analyzeEmail(emailData);
    // Refresh stats and history in background
    api.getStats().then(setStats).catch(() => {});
    fetchHistory();
    return result;
  };

  // Delete single history record
  const handleDeleteRecord = async (id) => {
    try {
      await api.deleteHistory(id);
      fetchHistory();
      api.getStats().then(setStats).catch(() => {});
    } catch (err) {
      alert(`Could not delete record: ${err.message}`);
    }
  };

  // Clear all history
  const handleClearAll = async () => {
    try {
      await api.clearAllHistory();
      fetchHistory();
      api.getStats().then(setStats).catch(() => {});
    } catch (err) {
      alert(`Could not clear history: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#080d1a] text-slate-100 selection:bg-cyan-500 selection:text-black">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        modelAccuracy={metrics?.accuracy || stats?.model_accuracy}
        isOnline={isOnline}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <DashboardPage
            stats={stats}
            history={history}
            onAnalyzeClick={() => setActiveTab('analyze')}
            onViewDetail={(item) => setSelectedRecord(item)}
            onRefresh={fetchAllData}
            loading={loading}
          />
        )}

        {activeTab === 'analyze' && (
          <AnalyzePage
            onAnalyze={handleAnalyzeEmail}
            samples={samples}
            loading={loading}
          />
        )}

        {activeTab === 'history' && (
          <HistoryPage
            history={history}
            onRefresh={fetchHistory}
            onDeleteRecord={handleDeleteRecord}
            onClearAll={handleClearAll}
            onViewDetail={(item) => setSelectedRecord(item)}
            loading={loading}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
          />
        )}

        {activeTab === 'model' && (
          <ModelPerformancePage
            metrics={metrics}
            onRefresh={fetchAllData}
            loading={loading}
          />
        )}
      </main>

      {/* Detail Modal */}
      {selectedRecord && (
        <HistoryDetailModal
          analysis={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/70 py-6 text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-300 font-bold">MailGuard Intelligence System</span>
            <span>—</span>
            <span>AI-Powered Spam & Phishing Defense</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span>Stack: React • Vite • Tailwind • Flask • Scikit-learn • SQLite</span>
            <span>•</span>
            <span className="text-cyan-400">Computer Science Engineering Capstone</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

