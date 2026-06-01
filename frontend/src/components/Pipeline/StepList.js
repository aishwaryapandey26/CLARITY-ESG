/**
 * components/Pipeline/StepList.js
 * Renders pipeline steps and manages their visual state.
 */
const PIPELINE_STEPS = [
  { id: 'ingest',   icon: '📥', label: 'File Ingestion',        sub: 'Reading and extracting document content' },
  { id: 'classify', icon: '🏷', label: 'AI Classification',     sub: 'Identifying ESG categories via Groq (server-side)' },
  { id: 'map',      icon: '🗺', label: 'Framework Mapping',     sub: 'Aligning data to selected ESG standards' },
  { id: 'gap',      icon: '🔍', label: 'Gap Detection',         sub: 'Finding missing disclosures and anomalies' },
  { id: 'report',   icon: '📊', label: 'Report Generation',     sub: 'Synthesising structured output' },
  { id: 'push',     icon: '🚀', label: 'Push to Destinations',  sub: 'Sending to n8n / Notion / Slack' },
];

const StepList = {
  render: () => `
    <div class="gap-3" id="step-list">
      ${PIPELINE_STEPS.map(s => `
        <div class="pipe-step" id="step-${s.id}">
          <div class="step-icon" id="step-icon-${s.id}">${s.icon}</div>
          <div style="flex:1">
            <div class="step-title">${s.label}</div>
            <div class="step-sub" id="step-sub-${s.id}">${s.sub}</div>
          </div>
          <span id="step-badge-${s.id}"></span>
        </div>`).join('')}
    </div>
  `,

  /** Set a step's visual state */
  setState: (id, state, subText, badgeHtml = '') => {
    const el    = Helpers.el(`step-${id}`);
    const icon  = Helpers.el(`step-icon-${id}`);
    const sub   = Helpers.el(`step-sub-${id}`);
    const badge = Helpers.el(`step-badge-${id}`);
    if (!el) return;

    el.className = `pipe-step ${state}`;
    if (icon)  icon.classList.toggle('spin', state === 'running');
    if (sub && subText)   sub.textContent  = subText;
    if (badge && badgeHtml) badge.innerHTML = badgeHtml;
  },

  /** Reset all steps to idle */
  resetAll: () => {
    PIPELINE_STEPS.forEach(s => StepList.setState(s.id, '', s.sub, ''));
  },
};
