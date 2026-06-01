/**
 * components/Pipeline/ResultsPanel.js
 * Renders the full analysis results after the pipeline completes.
 * Pure render — no API calls, no state mutations.
 */
const ResultsPanel = {
  render: (r) => {
    if (!r) return '';
    const scoreColor  = Helpers.scoreColor(r.overallScore);
    const circ        = 2 * Math.PI * 28;
    const dash        = (r.overallScore / 100) * circ;

    return `
      <div class="glass-card" style="animation:slide-up var(--t-slow) both">

        <!-- Score header -->
        <div class="score-ring-wrap">
          <div class="score-ring">
            <svg width="80" height="80" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="28" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="6"/>
              <circle cx="40" cy="40" r="28" fill="none" stroke="${scoreColor}" stroke-width="6"
                stroke-dasharray="${dash} ${circ}" stroke-linecap="round"
                style="transition:stroke-dasharray 1s ease"/>
            </svg>
            <div class="score-ring-val" style="color:${scoreColor}">${r.overallScore}</div>
          </div>
          <div>
            <div style="font-size:18px;font-weight:700;margin-bottom:4px">${r.company}</div>
            <div style="font-size:12px;color:var(--text-3);font-family:var(--font-mono)">
              ${r.industry} · ${r.year} · Quality: ${r.dataQuality}
            </div>
            <div style="display:flex;gap:var(--sp-2);flex-wrap:wrap;margin-top:var(--sp-3)">
              <span class="badge badge-blue">E: ${r.categories?.environmental?.score ?? '—'}</span>
              <span class="badge badge-purple">S: ${r.categories?.social?.score ?? '—'}</span>
              <span class="badge badge-yellow">G: ${r.categories?.governance?.score ?? '—'}</span>
              ${r.greenwashingRisk && r.greenwashingRisk !== 'None'
                ? `<span class="badge badge-red">⚠ Greenwashing: ${r.greenwashingRisk}</span>` : ''}
            </div>
          </div>
        </div>

        <div class="divider"></div>

        <!-- Summary -->
        <div class="p-6">
          <div class="section-title">Executive Summary</div>
          <p style="font-size:13px;color:var(--text-2);line-height:1.7;font-family:var(--font-mono)">
            ${r.summary}
          </p>
        </div>

        <!-- Key metrics -->
        ${r.keyMetrics?.length ? `
          <div class="p-6" style="padding-top:0">
            <div class="section-title">Key Metrics</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:var(--sp-3)">
              ${r.keyMetrics.slice(0, 6).map(m => `
                <div style="padding:var(--sp-3);background:var(--glass);border:1px solid var(--border);border-radius:var(--r-md)">
                  <div style="font-size:10px;color:var(--text-3);font-family:var(--font-mono);text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px">${m.name}</div>
                  <div style="font-size:16px;font-weight:700">${m.value} <span style="font-size:11px;color:var(--text-3)">${m.unit || ''}</span></div>
                  <span class="badge ${m.category === 'E' ? 'badge-green' : m.category === 'S' ? 'badge-blue' : 'badge-yellow'}" style="margin-top:4px">${m.category}</span>
                </div>`).join('')}
            </div>
          </div>` : ''}

        <!-- Findings -->
        <div class="p-6" style="padding-top:0">
          <div class="section-title">Findings (${r.findings?.length || 0})</div>
          <div class="gap-3">
            ${(r.findings || []).slice(0, 8).map(f => `
              <div class="finding-row">
                <div class="finding-icon">${Helpers.findingIcon(f.type)}</div>
                <div class="finding-body">
                  <div class="finding-title">
                    ${f.title}
                    ${f.framework ? `<span class="badge badge-blue" style="font-size:10px;margin-left:6px">${f.framework}</span>` : ''}
                  </div>
                  <div class="finding-desc">${f.description}</div>
                  ${f.action ? `<div class="finding-action">→ ${f.action}</div>` : ''}
                </div>
                <span class="badge ${Helpers.badgeForSeverity(f.severity)}">${f.severity}</span>
              </div>`).join('')}
          </div>
        </div>

        <!-- Framework coverage -->
        <div class="p-6" style="padding-top:0">
          <div class="section-title">Framework Coverage</div>
          <div class="gap-3">
            ${Object.entries(r.frameworkCoverage || {}).map(([fw, data]) => {
              const c = data.coverage ?? 0;
              const color = Helpers.scoreColor(c);
              return `<div>
                <div class="flex-row j-between" style="margin-bottom:6px">
                  <span style="font-size:12px;font-weight:700">${fw}</span>
                  <span style="font-size:12px;font-family:var(--font-mono);color:${color}">${c}%</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${c}%;background:${color}"></div>
                </div>
              </div>`;
            }).join('')}
          </div>
        </div>

        <!-- Actions -->
        <div class="p-6" style="padding-top:0;display:flex;gap:var(--sp-3)">
          <button class="btn btn-primary" onclick="ResultsPanel.downloadJSON()">↓ Download JSON</button>
          <button class="btn btn-ghost"   onclick="ResultsPanel.copyText()">⎘ Copy Report</button>
        </div>
      </div>`;
  },

  downloadJSON: () => {
    const r = Store.get('results');
    if (!r) return;
    const blob = new Blob([JSON.stringify(r, null, 2)], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(blob),
      download: `clarityesg_${(r.company || 'report').replace(/\s/g,'_')}_${Date.now()}.json`,
    });
    a.click();
  },

  copyText: () => {
    const r = Store.get('results');
    if (!r) return;
    const text = [
      `ClarityESG Report — ${r.company}`,
      `Score: ${r.overallScore}/100 | ${r.industry} | ${r.year}`,
      '',
      r.summary,
      '',
      'Findings:',
      ...(r.findings || []).map(f => `• [${f.severity}] ${f.title}: ${f.description}`),
    ].join('\n');
    navigator.clipboard.writeText(text).then(() => Toast.show('Report copied to clipboard', 'success'));
  },
};
