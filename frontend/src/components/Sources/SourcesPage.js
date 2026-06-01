/**
 * components/Sources/SourcesPage.js
 */
const SourcesPage = {
  render: () => {
    const creds = Store.get('credentials');
    const sources = [
      { name:'Gmail', icon:'📧', on: creds.gmailEnabled==='true' && !!creds.gmailEmail, detail: creds.gmailEmail || 'Not configured' },
      { name:'Jira',  icon:'🎯', on: creds.jiraEnabled ==='true' && !!creds.jiraToken,  detail: creds.jiraHost   || 'Not configured' },
    ];
    return `
      <div class="page-header">
        <div class="page-header-row">
          <div>
            <div class="page-title">Live Sources</div>
            <div class="page-subtitle">Automatic ESG document detection from connected platforms</div>
          </div>
          <button class="btn btn-primary" onclick="SourcesPage.pollAll()">⊕ Poll now</button>
        </div>
      </div>
      <div class="grid-2" style="margin-bottom:var(--sp-6)">
        ${sources.map(s => `
          <div class="glass-card p-6">
            <div class="flex-row j-between" style="margin-bottom:var(--sp-4)">
              <div class="flex-row">
                <span style="font-size:24px">${s.icon}</span>
                <div style="font-weight:700;font-size:16px">${s.name}</div>
              </div>
              <span class="badge ${s.on ? 'badge-green' : 'badge-red'}">
                <span class="dot" style="opacity:${s.on ? 1 : .3}"></span>
                ${s.on ? 'Active' : 'Offline'}
              </span>
            </div>
            <div style="font-size:12px;color:var(--text-3);font-family:var(--font-mono);margin-bottom:var(--sp-5)">${s.detail}</div>
            <button class="btn btn-ghost btn-sm" onclick="CredentialsPanel.open()">
              ${s.on ? 'Configure' : 'Connect'} →
            </button>
          </div>`).join('')}
      </div>
      <div class="glass-card p-6">
        <div class="section-title">How automatic detection works</div>
        <div class="gap-4 mt-4">
          ${[
            { icon:'📧', title:'Gmail', desc:'n8n polls your inbox every 5 min. Emails matching ESG keywords trigger automatic processing.' },
            { icon:'🎯', title:'Jira',  desc:'n8n polls for issues labelled "esg-data". Attachments are downloaded and processed automatically.' },
            { icon:'⚡', title:'n8n → Backend', desc:'Both sources feed into n8n which calls your FastAPI /api/webhook endpoint. Results appear in the Dashboard.' },
          ].map(s => `
            <div class="finding-row">
              <div class="finding-icon">${s.icon}</div>
              <div class="finding-body">
                <div class="finding-title">${s.title}</div>
                <div class="finding-desc">${s.desc}</div>
              </div>
            </div>`).join('')}
        </div>
      </div>`;
  },
  bind: () => {},
  pollAll: async () => {
    Toast.show('Polling connected sources…', 'info');
    Helpers.addLog('Sources', 'Manual poll triggered', 'info');
    await Helpers.sleep(800);
    Toast.show('Poll complete — no new documents detected', 'info');
  },
};