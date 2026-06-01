/**
 * components/CredentialsPanel/CredentialsPanel.js
 * Slide-over panel for user-configurable INTEGRATIONS only.
 *
 * Visible to customers:   n8n webhook, Gmail, Slack, Jira, Notion, frameworks
 * Hidden from customers:  Backend URL, Groq API key (set in Railway env vars)
 */
const CredentialsPanel = {
  open() {
    this._render();
    document.getElementById('creds-panel').classList.add('open');
    document.getElementById('overlay').classList.add('show');
  },

  close() {
    document.getElementById('creds-panel').classList.remove('open');
    document.getElementById('overlay').classList.remove('show');
  },

  _render() {
    const panel = document.getElementById('creds-panel');
    panel.innerHTML = `
      <div class="creds-header">
        <div class="creds-title">⊕ Integrations</div>
        <button class="btn btn-ghost btn-sm" onclick="CredentialsPanel.close()">✕</button>
      </div>
      <div class="creds-body">

        ${SERVICE_DEFINITIONS.map(svc => ServiceCard.render(svc)).join('')}

        <div class="glass-card">
          <div class="cred-card">
            <div class="cred-header">
              <div class="cred-title">🔖 ESG Frameworks</div>
            </div>
            <div class="flex-wrap">
              ${['GRI','SASB','TCFD','CDP','CSRD','SDGs','ISO-14001','IIRC'].map(fw => {
                const selected = Store.get('frameworks').includes(fw);
                return `<span class="fw-chip ${selected ? 'selected' : ''}"
                  data-fw="${fw}"
                  onclick="CredentialsPanel._toggleFw('${fw}')">
                  ${fw}
                </span>`;
              }).join('')}
            </div>
          </div>
        </div>

        <button class="btn btn-danger btn-sm"
          style="align-self:flex-start"
          onclick="CredentialsPanel._clearAll()">
          🗑 Clear all saved data
        </button>
      </div>`;
  },

  _toggleFw(fw) {
    let fws = [...Store.get('frameworks')];
    fws = fws.includes(fw) ? fws.filter(f => f !== fw) : [...fws, fw];
    Store.set('frameworks', fws);
    document.querySelectorAll('.fw-chip').forEach(el => {
      el.classList.toggle('selected', fws.includes(el.dataset.fw));
    });
  },/**
 * components/CredentialsPanel/CredentialsPanel.js
 * n8n + Gmail + Jira only. Slack and Notion removed.
 */
const CredentialsPanel = {
  open() {
    this._render();
    document.getElementById('creds-panel').classList.add('open');
    document.getElementById('overlay').classList.add('show');
  },

  close() {
    document.getElementById('creds-panel').classList.remove('open');
    document.getElementById('overlay').classList.remove('show');
  },

  _render() {
    const panel = document.getElementById('creds-panel');
    panel.innerHTML = `
      <div class="creds-header">
        <div class="creds-title">⊕ Integrations</div>
        <button class="btn btn-ghost btn-sm" onclick="CredentialsPanel.close()">✕</button>
      </div>
      <div class="creds-body">
        ${SERVICE_DEFINITIONS.map(svc => ServiceCard.render(svc)).join('')}

        <div class="glass-card">
          <div class="cred-card">
            <div class="cred-header">
              <div class="cred-title">🔖 ESG Frameworks</div>
            </div>
            <div class="flex-wrap">
              ${['GRI','SASB','TCFD','CDP','CSRD','SDGs','ISO-14001','IIRC'].map(fw => {
                const selected = Store.get('frameworks').includes(fw);
                return `<span class="fw-chip ${selected ? 'selected' : ''}" data-fw="${fw}"
                  onclick="CredentialsPanel._toggleFw('${fw}')">${fw}</span>`;
              }).join('')}
            </div>
          </div>
        </div>

        <button class="btn btn-danger btn-sm" style="align-self:flex-start"
          onclick="CredentialsPanel._clearAll()">
          🗑 Clear all saved data
        </button>
      </div>`;
  },

  _toggleFw(fw) {
    let fws = [...Store.get('frameworks')];
    fws = fws.includes(fw) ? fws.filter(f => f !== fw) : [...fws, fw];
    Store.set('frameworks', fws);
    document.querySelectorAll('.fw-chip').forEach(el => {
      el.classList.toggle('selected', fws.includes(el.dataset.fw));
    });
  },

  _clearAll() {
    if (!confirm('Clear all saved integration settings?')) return;
    Store.reset();
  },
};

  _clearAll() {
    if (!confirm('Clear all saved integration settings? Cannot be undone.')) return;
    Store.reset();
  },
};