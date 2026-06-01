/**
 * utils/store.js — Central state store.
 * Single source of truth for all app state.
 * Persists credentials and metrics to localStorage automatically.
 *
 * NOTE: Backend URL is NOT stored here.
 * It is hardcoded in the <meta name="api-url"> tag in index.html
 * by the developer at deploy time. Customers never configure it.
 */
const Store = (() => {
  const PERSIST_KEYS = {
    credentials: 'cesg_creds',
    frameworks:  'cesg_fws',
    logs:        'cesg_logs',
    metrics:     'cesg_metrics',
  };

  const DEFAULT_METRICS = { processed: 0, gaps: 0, reports: 0, avgScore: 0 };

  const _state = {
    page:        'dashboard',
    credentials: JSON.parse(localStorage.getItem(PERSIST_KEYS.credentials) || '{}'),
    frameworks:  JSON.parse(localStorage.getItem(PERSIST_KEYS.frameworks)  || '["GRI","SASB","TCFD"]'),
    logs:        JSON.parse(localStorage.getItem(PERSIST_KEYS.logs)        || '[]'),
    metrics:     JSON.parse(localStorage.getItem(PERSIST_KEYS.metrics)     || JSON.stringify(DEFAULT_METRICS)),
    files:       [],    // File objects — not persisted (cannot JSON-serialize)
    results:     null,  // Latest pipeline result
    running:     false, // Pipeline running flag
  };

  const _listeners = {};

  return {
    get: (key) => key ? _state[key] : { ..._state },

    set: (key, value) => {
      _state[key] = value;

      // Persist to localStorage where applicable
      if (PERSIST_KEYS[key]) {
        const serialized = key === 'logs'
          ? JSON.stringify(value.slice(0, 100))   // cap log history at 100 entries
          : JSON.stringify(value);
        localStorage.setItem(PERSIST_KEYS[key], serialized);
      }

      // Notify subscribers
      (_listeners[key] || []).forEach(fn => fn(value));
    },

    on:  (key, fn) => { _listeners[key] = _listeners[key] || []; _listeners[key].push(fn); },
    off: (key, fn) => { if (_listeners[key]) _listeners[key] = _listeners[key].filter(f => f !== fn); },

    reset: () => {
      Object.values(PERSIST_KEYS).forEach(k => localStorage.removeItem(k));
      location.reload();
    },
  };
})();