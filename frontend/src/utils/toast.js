/**
 * utils/toast.js — Non-blocking toast notifications.
 * Usage: Toast.show('Message', 'success' | 'error' | 'info', durationMs)
 */
const Toast = {
  show: (msg, type = 'info', duration = 3500) => {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    container.appendChild(el);

    setTimeout(() => {
      el.classList.add('removing');
      setTimeout(() => el.remove(), 220);
    }, duration);
  },
};
