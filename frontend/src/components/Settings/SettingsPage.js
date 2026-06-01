/**
 * components/Settings/SettingsPage.js
 */
const SettingsPage = {
  render: () => `
    <div class="page-header">
      <div>
        <div class="page-title">Settings</div>
        <div class="page-subtitle">Deployment configuration and n8n workflow setup</div>
      </div>
    </div>
    <div class="grid-2">
      <div class="gap-4">
        <div class="glass-card p-6">
          <div class="section-title">n8n Workflow Import</div>
          <p style="font-size:13px;color:var(--text-2);line-height:1.7;margin-bottom:var(--sp-5);font-family:var(--font-mono)">
            Download the pre-built n8n workflow. Import into n8n Cloud in one click.
            Includes Gmail and Jira triggers, ESG keyword filtering,
            and a webhook call to your FastAPI backend.
          </p>
          <button class="btn btn-primary" onclick="SettingsPage.downloadWorkflow()">
            ↓ Download n8n Workflow JSON
          </button>
        </div>
        <div class="glass-card p-6">
          <div class="section-title">Deployment Guide</div>
          <div class="gap-3" style="font-size:13px;font-family:var(--font-mono);color:var(--text-2)">
            ${[
              '1. Deploy backend → Railway (set GROQ_API_KEY env var)',
              '2. Deploy frontend → Netlify (drag & drop the frontend/ folder)',
              '3. Set ALLOWED_ORIGINS on Railway → your Netlify URL',
              '4. Create n8n Cloud account → import workflow JSON',
              '5. Set n8n credentials (Gmail/Jira) inside n8n',
              '6. Run your first pipeline 🚀',
            ].map(s => `<div class="flex-row"><span style="color:var(--brand)">→</span><span>${s}</span></div>`).join('')}
          </div>
        </div>
        <div class="glass-card p-6">
          <div class="section-title">Data & Privacy</div>
          <div class="gap-3" style="font-size:13px;color:var(--text-2)">
            <div>Groq API key is stored only on the backend server — never sent to the browser.</div>
            <div>Document content goes browser → FastAPI backend → Groq. No third-party servers.</div>
          </div>
          <button class="btn btn-danger btn-sm mt-4" onclick="Store.reset()">Reset everything</button>
        </div>
      </div>
      <div class="gap-4">
        <div class="glass-card p-6">
          <div class="section-title">Available Groq Models</div>
          <div class="gap-3">
            ${[
              { id:'llama3-70b-8192',    label:'LLaMA 3 70B',   note:'Best quality · Recommended', badge:'badge-green' },
              { id:'llama3-8b-8192',     label:'LLaMA 3 8B',    note:'Fastest · Good for testing',  badge:'badge-blue' },
              { id:'mixtral-8x7b-32768', label:'Mixtral 8x7B',  note:'Longest context window',      badge:'badge-purple' },
              { id:'gemma2-9b-it',       label:'Gemma 2 9B',    note:'Balanced · Google',           badge:'badge-yellow' },
            ].map(m => `
              <div class="flex-row j-between">
                <div>
                  <div style="font-size:13px;font-weight:600">${m.label}</div>
                  <div style="font-size:11px;color:var(--text-3);font-family:var(--font-mono)">${m.id}</div>
                </div>
                <span class="badge ${m.badge}">${m.note}</span>
              </div>`).join('')}
          </div>
        </div>
        <div class="glass-card p-6">
          <div class="section-title">Architecture</div>
          <div style="font-size:13px;color:var(--text-2);line-height:1.8">
            <div><strong>Frontend</strong> → Netlify (static, free)</div>
            <div><strong>Backend</strong> → Railway (FastAPI, free tier)</div>
            <div><strong>AI</strong> → Groq cloud (LLaMA 3, server-side key)</div>
            <div><strong>Automation</strong> → n8n Cloud (Gmail + Jira triggers)</div>
          </div>
        </div>
      </div>
    </div>`,

  bind: () => {},

  downloadWorkflow: () => {
    const workflow = {
      name: "ClarityESG — Auto Intake Pipeline",
      nodes: [
        { name:"Gmail Trigger", type:"n8n-nodes-base.gmailTrigger", parameters:{ pollTimes:{ item:[{ mode:"everyMinutes", value:5 }] }, filters:{ q:"ESG OR sustainability OR emissions OR GRI" } } },
        { name:"Jira Trigger",  type:"n8n-nodes-base.jiraTrigger",  parameters:{ events:["issue_created"], filters:{ labels:"esg-data" } } },
        { name:"Send to ClarityESG", type:"n8n-nodes-base.httpRequest", parameters:{ method:"POST", url:"YOUR_RAILWAY_URL/api/webhook", headers:{ "X-Webhook-Secret":"YOUR_WEBHOOK_SECRET" } } },
      ],
    };
    const blob = new Blob([JSON.stringify(workflow, null, 2)], { type:'application/json' });
    const a = Object.assign(document.createElement('a'), { href:URL.createObjectURL(blob), download:'clarityesg_n8n_workflow.json' });
    a.click();
    Toast.show('n8n workflow downloaded', 'success');
  },
};