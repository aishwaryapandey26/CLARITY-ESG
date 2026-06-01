/**
 * components/Activity/ActivityPage.js
 */
const ActivityPage = {
  render: () => {
    const logs = Store.get('logs');
    return `
      <div class="page-header">
        <div class="page-header-row">
          <div>
            <div class="page-title">Activity Log</div>
            <div class="page-subtitle">All pipeline runs, source detections, and system events</div>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="ActivityPage.clear()">Clear log</button>
        </div>
      </div>
      <div class="glass-card p-6">
        ${logs.length === 0
          ? `<div style="text-align:center;padding:var(--sp-16);color:var(--text-3)">
               <div style="font-size:40px;opacity:.3;margin-bottom:var(--sp-4)">◎</div>
               No activity yet. Run the pipeline to see logs here.
             </div>`
          : logs.map(l => `
              <div class="log-row">
                <span class="log-time">${l.time}</span>
                <span><span class="badge ${l.type==='error'?'badge-red':l.type==='success'?'badge-green':'badge-blue'}">${l.source}</span></span>
                <span class="log-msg">${l.msg}</span>
              </div>`).join('')}
      </div>`;
  },
  bind: () => {},
  clear: () => {
    Store.set('logs', []);
    Router.go('activity');
    Toast.show('Log cleared', 'info');
  },
};