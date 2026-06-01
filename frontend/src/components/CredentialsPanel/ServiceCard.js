/**
 * components/CredentialsPanel/ServiceCard.js
 * Only n8n and Jira — Slack and Notion removed.
 */
const SERVICE_DEFINITIONS = [
  {
    id: 'n8n', icon: '⚡', title: 'n8n Workflow',
    fields: [
      { key: 'n8nWebhook', label: 'Webhook URL',    type: 'url',      placeholder: 'https://your-n8n.com/webhook/...' },
      { key: 'n8nSecret',  label: 'Webhook Secret', type: 'password', placeholder: 'optional shared secret' },
    ],
    testFn: 'testN8n',
  },
  {
    id: 'gmail', icon: '📧', title: 'Gmail',
    toggle: 'gmailEnabled',
    fields: [
      { key: 'gmailEmail',    label: 'Gmail Address',  type: 'email', placeholder: 'you@company.com' },
      { key: 'gmailKeywords', label: 'Keywords (csv)', type: 'text',  placeholder: 'ESG,sustainability,emissions' },
    ],
  },
  {
    id: 'jira', icon: '🎯', title: 'Jira',
    toggle: 'jiraEnabled',
    fields: [
      { key: 'jiraHost',  label: 'Host URL',    type: 'url',      placeholder: 'https://yourco.atlassian.net' },
      { key: 'jiraEmail', label: 'Email',       type: 'email',    placeholder: 'you@company.com' },
      { key: 'jiraToken', label: 'API Token',   type: 'password', placeholder: 'ATATT...' },
      { key: 'jiraLabel', label: 'Issue Label', type: 'text',     placeholder: 'esg-data' },
    ],
  },
];

const ServiceCard = {
  render: (svc) => {
    const creds = Store.get('credentials');
    const isOn  = svc.toggle ? creds[svc.toggle] === 'true' : true;
    return `
      <div class="glass-card">
        <div class="cred-card">
          <div class="cred-header">
            <div class="cred-title"><span>${svc.icon}</span> ${svc.title}</div>
            ${svc.toggle ? `
              <div class="toggle ${isOn ? 'on' : ''}" id="toggle-${svc.id}"
                onclick="ServiceCard.toggleService('${svc.toggle}','${svc.id}')">
              </div>` : ''}
          </div>
          <div class="gap-2">
            ${svc.fields.map(f => ServiceCard._renderField(f, creds[f.key] || '')).join('')}
          </div>
          ${svc.testFn ? `<button class="btn btn-ghost btn-sm" onclick="ServiceCard.${svc.testFn}()">Test connection →</button>` : ''}
        </div>
      </div>`;
  },

  _renderField: (f, value) => `
    <div class="field">
      <label class="field-label">${f.label}</label>
      <input class="field-input" type="${f.type}"
        placeholder="${f.placeholder}" value="${value}"
        oninput="ServiceCard.saveCred('${f.key}',this.value)" autocomplete="off">
    </div>`,

  saveCred: (key, value) => {
    Store.set('credentials', { ...Store.get('credentials'), [key]: value });
  },

  toggleService: (key, id) => {
    const current = Store.get('credentials')[key] === 'true';
    ServiceCard.saveCred(key, String(!current));
    document.getElementById(`toggle-${id}`)?.classList.toggle('on', !current);
    Toast.show(`${id} ${!current ? 'enabled' : 'disabled'}`, !current ? 'success' : 'info');
  },

  testN8n: async () => {
    const url = Store.get('credentials').n8nWebhook;
    if (!url) { Toast.show('Enter a webhook URL first', 'error'); return; }
    Toast.show('Pinging n8n webhook…', 'info');
    try {
      await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ test:true }) });
      Toast.show('n8n webhook responded ✓', 'success');
    } catch(e) { Toast.show(`n8n error: ${e.message}`, 'error', 5000); }
  },
};