/**
 * utils/helpers.js — Pure utility functions.
 * No DOM, no state — just data transformations.
 */
const Helpers = {
  formatBytes: (bytes) => {
    if (bytes < 1024)    return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  },

  fileIcon: (filename) => {
    const ext = (filename || '').split('.').pop().toLowerCase();
    const icons = { pdf:'📄', xlsx:'📊', xls:'📊', csv:'📈', docx:'📝', doc:'📝', txt:'📋', json:'🔧' };
    return icons[ext] || '📁';
  },

  timeNow: () => new Date().toLocaleTimeString('en-GB', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }),

  scoreColor: (score) => {
    if (score >= 70) return 'var(--brand)';
    if (score >= 40) return 'var(--warning)';
    return 'var(--danger)';
  },

  badgeForSeverity: (severity) => ({
    high:     'badge-red',
    medium:   'badge-yellow',
    low:      'badge-blue',
    positive: 'badge-green',
  }[severity] || 'badge-blue'),

  findingIcon: (type) => ({
    gap:            '⚠',
    risk:           '🔴',
    strength:       '✅',
    recommendation: '💡',
  }[type] || '📌'),

  addLog: (source, msg, type = 'info') => {
    const logs = Store.get('logs');
    logs.unshift({ time: Helpers.timeNow(), source, msg, type });
    Store.set('logs', logs);
  },

  el: (id) => document.getElementById(id),

  sleep: (ms) => new Promise(r => setTimeout(r, ms)),
};
