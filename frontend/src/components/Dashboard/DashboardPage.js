/**
 * components/Dashboard/DashboardPage.js
 */
const DashboardPage = {
  _reports: [],

  render: () => {
    const m   = Store.get('metrics');
    const fws = Store.get('frameworks');
    return `
      <div class="page-header">
        <div class="page-header-row">
          <div>
            <div class="page-title">Dashboard</div>
            <div class="page-subtitle">All ESG reports — manual, Gmail, and Jira</div>
          </div>
          <div class="flex-row">
            <button class="btn btn-ghost btn-sm" onclick="DashboardPage.loadReports()">↻ Refresh</button>
            <button class="btn btn-primary" onclick="Router.go('pipeline')">⟡ New Report</button>
          </div>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:var(--sp-6)">
        ${[
          { label:'Reports Processed', value: m.processed,  icon:'◈', color:'var(--brand)' },
          { label:'Gaps Detected',     value: m.gaps,       icon:'⚠',  color:'var(--warning)' },
          { label:'Reports Generated', value: m.reports,    icon:'📊', color:'var(--info)' },
          { label:'Avg ESG Score',     value: m.avgScore ? m.avgScore+'/100' : '—', icon:'⟡', color:'var(--orb-purple)' },
        ].map(c => `
          <div class="glass-card metric-card">
            <div style="font-size:24px;color:${c.color};margin-bottom:var(--sp-2)">${c.icon}</div>
            <div class="metric-value">${c.value}</div>
            <div class="metric-label">${c.label}</div>
          </div>`).join('')}
      </div>

      <div class="glass-card p-6" style="margin-bottom:var(--sp-6)">
        <div class="section-title">All Reports</div>
        <div id="reports-feed">
          <div style="text-align:center;padding:var(--sp-8);color:var(--text-3)">Loading reports…</div>
        </div>
      </div>

      <div class="glass-card p-6">
        <div class="section-title">Active Frameworks</div>
        <div class="flex-wrap">
          ${fws.length
            ? fws.map(fw => `<span class="fw-chip selected" style="cursor:default">${fw}</span>`).join('')
            : `<span style="font-size:13px;color:var(--text-3)">None selected</span>`}
        </div>
      </div>

      <!-- Report detail modal -->
      <div id="report-modal-overlay" style="display:none;position:fixed;inset:0;z-index:999;background:rgba(0,0,0,0.7);overflow-y:auto;padding:40px 20px" onclick="DashboardPage.closeModal(event)">
        <div id="report-modal" style="max-width:760px;margin:0 auto;background:var(--glass-bg);border:1px solid var(--border-color);border-radius:20px;padding:32px;backdrop-filter:blur(20px)" onclick="event.stopPropagation()">
          <div id="report-modal-content">Loading…</div>
        </div>
      </div>`;
  },

  bind: () => {
    DashboardPage.loadReports();
  },

  loadReports: async () => {
    const feed = document.getElementById('reports-feed');
    if (!feed) return;
    feed.innerHTML = `<div style="text-align:center;padding:var(--sp-8);color:var(--text-3)">Loading…</div>`;
    try {
      const data = await API.reports(50);
      const reports = data.reports || [];
      DashboardPage._reports = reports;

      if (reports.length === 0) {
        feed.innerHTML = `
          <div style="text-align:center;padding:var(--sp-12)">
            <div style="font-size:40px;opacity:.3;margin-bottom:var(--sp-4)">◈</div>
            <div style="font-weight:600;margin-bottom:var(--sp-2)">No reports yet</div>
            <div style="font-size:13px;color:var(--text-3);margin-bottom:var(--sp-6)">Run the pipeline manually or send an ESG email to trigger auto-processing</div>
            <button class="btn btn-primary" onclick="Router.go('pipeline')">⟡ Start Pipeline</button>
          </div>`;
        return;
      }
      feed.innerHTML = reports.map((r, i) => DashboardPage._reportRow(r, i)).join('');
    } catch(e) {
      feed.innerHTML = `<div style="text-align:center;padding:var(--sp-8);color:var(--danger)">Could not load reports: ${e.message}</div>`;
    }
  },

  _reportRow: (r, idx) => {
    const scoreColor = Helpers.scoreColor(r.overallScore || 0);
    const sourceIcon  = { gmail:'📧', jira:'🎯', manual:'⟡' }[r._source] || '⟡';
    const sourceBadge = { gmail:'badge-blue', jira:'badge-purple', manual:'badge-green' }[r._source] || 'badge-green';
    const date = r._created ? new Date(r._created).toLocaleString('en-GB', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' }) : '';

    return `
      <div class="finding-row" style="margin-bottom:var(--sp-3);cursor:pointer;transition:opacity 0.15s"
        onmouseenter="this.style.opacity='0.85'"
        onmouseleave="this.style.opacity='1'"
        onclick="DashboardPage.showReport(${idx})">
        <div style="font-size:28px;font-weight:800;color:${scoreColor};min-width:52px;text-align:center">
          ${r.overallScore || '—'}
        </div>
        <div class="finding-body">
          <div class="finding-title">
            ${r.company || 'Unknown'}
            <span class="badge ${sourceBadge}" style="margin-left:8px;font-size:10px">${sourceIcon} ${r._source || 'manual'}</span>
            ${r._filename ? `<span style="font-size:11px;color:var(--text-3);margin-left:6px;font-family:var(--font-mono)">${r._filename}</span>` : ''}
          </div>
          <div class="finding-desc">${r.industry || ''} · ${r.year || ''} · ${(r.frameworks || []).join(', ')}</div>
          <div style="font-size:11px;color:var(--text-3);font-family:var(--font-mono);margin-top:4px">${(r.summary || '').slice(0,120)}…</div>
        </div>
        <div style="text-align:right;flex-shrink:0">
          <div style="font-size:11px;color:var(--text-3);font-family:var(--font-mono)">${date}</div>
          <div style="display:flex;gap:4px;margin-top:6px;justify-content:flex-end">
            <span class="badge badge-blue">E:${r.categories?.environmental?.score || '—'}</span>
            <span class="badge badge-purple">S:${r.categories?.social?.score || '—'}</span>
            <span class="badge badge-yellow">G:${r.categories?.governance?.score || '—'}</span>
          </div>
        </div>
      </div>`;
  },

  showReport: (idx) => {
    const r = DashboardPage._reports[idx];
    if (!r) return;

    const scoreColor = Helpers.scoreColor(r.overallScore || 0);
    const findings   = r.findings || [];
    const gaps       = findings.filter(f => f.type === 'gap');
    const risks      = findings.filter(f => f.type === 'risk');
    const strengths  = findings.filter(f => f.type === 'strength' || f.severity === 'positive');
    const recs       = findings.filter(f => f.type === 'recommendation');

    const pill = (label, cls) => `<span class="badge ${cls}" style="font-size:11px">${label}</span>`;

    const findingCard = (f) => {
      const colors = { high:'var(--danger)', medium:'var(--warning)', low:'var(--text-3)', positive:'var(--brand)' };
      const border  = colors[f.severity] || 'var(--border-color)';
      return `
        <div style="border-left:3px solid ${border};padding:10px 14px;margin-bottom:8px;background:rgba(255,255,255,0.03);border-radius:0 10px 10px 0">
          <div style="font-size:13px;font-weight:600;margin-bottom:4px">${f.title || ''}</div>
          <div style="font-size:12px;color:var(--text-2);margin-bottom:4px">${f.description || ''}</div>
          ${f.action ? `<div style="font-size:11px;color:var(--brand);margin-top:4px">→ ${f.action}</div>` : ''}
        </div>`;
    };

    const frameworkRows = Object.entries(r.frameworkCoverage || {}).map(([fw, d]) => `
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
        <span style="min-width:60px;font-size:12px;font-weight:600">${fw}</span>
        <div style="flex:1;background:rgba(255,255,255,0.08);border-radius:4px;height:6px;overflow:hidden">
          <div style="height:100%;width:${d.coverage || 0}%;background:var(--brand);border-radius:4px"></div>
        </div>
        <span style="font-size:12px;color:var(--text-2);min-width:32px">${d.coverage || 0}%</span>
      </div>`).join('');

    document.getElementById('report-modal-content').innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px">
        <div>
          <div style="font-size:22px;font-weight:800;margin-bottom:4px">${r.company || 'Unknown'}</div>
          <div style="font-size:13px;color:var(--text-2)">${r.industry || ''} · ${r.year || ''}</div>
        </div>
        <div style="display:flex;align-items:center;gap:12px">
          <div style="font-size:42px;font-weight:900;color:${scoreColor}">${r.overallScore || '—'}</div>
          <button onclick="DashboardPage.closeModal()" style="background:none;border:none;color:var(--text-2);font-size:22px;cursor:pointer;padding:4px">✕</button>
        </div>
      </div>

      <!-- Score cards -->
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:24px">
        ${[
          ['Environmental', r.categories?.environmental?.score, 'var(--brand)'],
          ['Social',        r.categories?.social?.score,        'var(--info)'],
          ['Governance',    r.categories?.governance?.score,     'var(--orb-purple)'],
        ].map(([label, val, color]) => `
          <div style="background:rgba(255,255,255,0.04);border-radius:12px;padding:16px;text-align:center;border:1px solid var(--border-color)">
            <div style="font-size:28px;font-weight:800;color:${color}">${val || '—'}</div>
            <div style="font-size:11px;color:var(--text-3);margin-top:4px">${label}</div>
          </div>`).join('')}
      </div>

      <!-- Summary -->
      ${r.summary ? `
        <div style="background:rgba(255,255,255,0.03);border-radius:12px;padding:16px;margin-bottom:20px;border:1px solid var(--border-color)">
          <div style="font-size:11px;color:var(--text-3);margin-bottom:6px;text-transform:uppercase;letter-spacing:1px">Executive Summary</div>
          <div style="font-size:13px;line-height:1.6;color:var(--text-1)">${r.summary}</div>
        </div>` : ''}

      <!-- Framework coverage -->
      ${frameworkRows ? `
        <div style="margin-bottom:20px">
          <div style="font-size:12px;color:var(--text-3);margin-bottom:10px;text-transform:uppercase;letter-spacing:1px">Framework Coverage</div>
          ${frameworkRows}
        </div>` : ''}

      <!-- Findings sections -->
      ${gaps.length ? `<div style="margin-bottom:16px"><div style="font-size:12px;color:var(--danger);margin-bottom:8px;font-weight:600">⚠ Gaps (${gaps.length})</div>${gaps.map(findingCard).join('')}</div>` : ''}
      ${risks.length ? `<div style="margin-bottom:16px"><div style="font-size:12px;color:var(--warning);margin-bottom:8px;font-weight:600">⚡ Risks (${risks.length})</div>${risks.map(findingCard).join('')}</div>` : ''}
      ${strengths.length ? `<div style="margin-bottom:16px"><div style="font-size:12px;color:var(--brand);margin-bottom:8px;font-weight:600">✓ Strengths (${strengths.length})</div>${strengths.map(findingCard).join('')}</div>` : ''}
      ${recs.length ? `<div style="margin-bottom:16px"><div style="font-size:12px;color:var(--info);margin-bottom:8px;font-weight:600">→ Recommendations (${recs.length})</div>${recs.map(findingCard).join('')}</div>` : ''}

      <div style="text-align:center;margin-top:24px">
        <button class="btn btn-ghost btn-sm" onclick="DashboardPage.closeModal()">Close</button>
      </div>`;

    document.getElementById('report-modal-overlay').style.display = 'block';
    document.body.style.overflow = 'hidden';
  },

  closeModal: (e) => {
    if (e && e.target !== document.getElementById('report-modal-overlay')) return;
    document.getElementById('report-modal-overlay').style.display = 'none';
    document.body.style.overflow = '';
  },
};