/**
 * MailGuard Frontend API Client
 * Wraps all communication with the Flask backend.
 */

const API_BASE = '/api';

export const api = {
  // Health & System status
  async getHealth() {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('Failed to fetch system health');
    return res.json();
  },

  // Dashboard Aggregated Statistics
  async getStats() {
    const res = await fetch(`${API_BASE}/stats`);
    if (!res.ok) throw new Error('Failed to fetch dashboard metrics');
    return res.json();
  },

  // Analyze email text
  async analyzeEmail({ subject, sender, body }) {
    const res = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, sender, body })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Email analysis request failed');
    }
    return data;
  },

  // Analysis History
  async getHistory({ limit = 50, offset = 0, search = '', category = 'all' } = {}) {
    const params = new URLSearchParams({
      limit: String(limit),
      offset: String(offset)
    });
    if (search) params.append('search', search);
    if (category && category !== 'all') params.append('category', category);

    const res = await fetch(`${API_BASE}/history?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch analysis history');
    return res.json();
  },

  // Single History Record Detail
  async getHistoryDetail(id) {
    const res = await fetch(`${API_BASE}/history/${id}`);
    if (!res.ok) throw new Error('Failed to load analysis record');
    return res.json();
  },

  // Delete Record
  async deleteHistory(id) {
    const res = await fetch(`${API_BASE}/history/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to delete history record');
    return res.json();
  },

  // Clear all records
  async clearAllHistory() {
    const res = await fetch(`${API_BASE}/history`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to clear history');
    return res.json();
  },

  // Export CSV url
  getExportUrl() {
    return `${API_BASE}/history/export`;
  },

  // Curated Email Samples for quick testing
  async getSamples() {
    const res = await fetch(`${API_BASE}/samples`);
    if (!res.ok) throw new Error('Failed to load sample emails');
    return res.json();
  },

  // ML Model Performance & Evaluation Metrics
  async getModelMetrics() {
    const res = await fetch(`${API_BASE}/model-metrics`);
    if (!res.ok) throw new Error('Failed to fetch model metrics');
    return res.json();
  }
};

