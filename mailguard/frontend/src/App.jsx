import React, { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import AnalyzePage from './pages/AnalyzePage';
import HistoryPage from './pages/HistoryPage';
import ModelPerformancePage from './pages/ModelPerformancePage';
import HistoryDetailModal from './components/HistoryDetailModal';
import { api } from './services/api';
import { Shield } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState({ items: [], total: 0 });
  const [metrics, setMetrics] = useState(null);
  const [samples, setSamples] = useState([]);
  const [isOnline, setIsOnline] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const lastTriggerRef = useRef(null);

  // History filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      await api.getHealth();
      setIsOnline(true);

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

  const handleAnalyzeEmail = async (emailData) => {
    const result = await api.analyzeEmail(emailData);
    api.getStats().then(setStats).catch(() => {});
    fetchHistory();
    return result;
  };

  const handleDeleteRecord = async (id) => {
    try {
      await api.deleteHistory(id);
      fetchHistory();
      api.getStats().then(setStats).catch(() => {});
    } catch (err) {
      alert(`Could not delete record: ${err.message}`);
    }
  };

  const handleClearAll = async () => {
    try {
      await api.clearAllHistory();
      fetchHistory();
      api.getStats().then(setStats).catch(() => {});
    } catch (err) {
      alert(`Could not clear history: ${err.message}`);
    }
  };

  const handleOpenDetail = (item, triggerEl) => {
    lastTriggerRef.current = triggerEl || document.activeElement;
    setSelectedRecord(item);
  };

  const handleCloseDetail = () => {
    setSelectedRecord(null);
    if (lastTriggerRef.current && typeof lastTriggerRef.current.focus === 'function') {
      requestAnimationFrame(() => lastTriggerRef.current?.focus());
    }
  };

  const handleJumpToHistory = (category = 'all') => {
    setSelectedCategory(category);
    setActiveTab('history');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#111111] selection:bg-[#FFDE00] selection:text-[#111111]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#FFDE00] focus:text-[#111111] focus:font-bold focus:border-2 focus:border-[#111111] focus:shadow-brutal"
      >
        Skip to main content
      </a>

      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        modelAccuracy={metrics?.accuracy || stats?.model_accuracy}
        isOnline={isOnline}
      />

      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <DashboardPage
            stats={stats}
            history={history}
            onAnalyzeClick={() => setActiveTab('analyze')}
            onHistoryClick={handleJumpToHistory}
            onViewDetail={handleOpenDetail}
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
            onViewDetail={handleOpenDetail}
            onAnalyzeClick={() => setActiveTab('analyze')}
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

      {selectedRecord && (
        <HistoryDetailModal
          analysis={selectedRecord}
          onClose={handleCloseDetail}
        />
      )}

      <footer className="border-t-2 border-[#111111] bg-white py-4 text-xs text-[#111111]/80 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#111111]" aria-hidden="true" />
            <span className="font-bold text-[#111111]">MailGuard</span>
            <span>— AI-Powered Spam &amp; Phishing Defense</span>
          </div>
          <span className="text-[11px]">React • Vite • Tailwind • Flask • Scikit-learn • SQLite</span>
        </div>
      </footer>
    </div>
  );
}
