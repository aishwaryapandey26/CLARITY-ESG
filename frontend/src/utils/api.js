/**
 * utils/api.js — Every HTTP call to the backend lives here.
 * Change the <meta name="api-url"> in index.html to switch environments.
 */
const API = (() => {
  function getBaseUrl() {
    const meta = document.querySelector('meta[name="api-url"]');
    return (meta?.content || 'http://localhost:8000').replace(/\/$/, '');
  }

  async function request(path, options = {}) {
    const url = `${getBaseUrl()}${path}`;
    let response;
    try {
      response = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...options.headers },
        ...options,
      });
    } catch (networkErr) {
      throw new Error(`Cannot reach server. Is the backend running? (${networkErr.message})`);
    }

    if (!response.ok) {
      let detail = `Server error ${response.status}`;
      try { const body = await response.json(); detail = body.detail || detail; } catch (_) {}
      throw new Error(detail);
    }
    return response.json();
  }

  return {
    /** POST document text → full ESG analysis (manual) */
    analyse: (payload) => request('/api/analyse', {
      method: 'POST', body: JSON.stringify(payload),
    }),

    /** GET all reports (manual + gmail + jira) */
    reports: (limit = 50) => request(`/api/reports?limit=${limit}`),

    /** GET single report by ID */
    report: (id) => request(`/api/reports/${id}`),

    /** GET /health */
    health: () => request('/health'),

    /** GET /api/models */
    models: () => request('/api/models'),
  };
})();