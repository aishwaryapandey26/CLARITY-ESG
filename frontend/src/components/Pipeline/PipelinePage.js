/**
 * components/Pipeline/PipelinePage.js
 * Orchestrates DropZone + StepList + ResultsPanel.
 * The run() method calls the backend API — no Groq key here.
 */
const PipelinePage = {
  render: () => `
    <div class="page-header">
      <div class="page-header-row">
        <div>
          <div class="page-title">ESG Pipeline</div>
          <div class="page-subtitle">Upload · AI analyses · Framework-mapped · Auto-delivered</div>
        </div>
        <div class="flex-row">
          <button class="btn btn-ghost btn-sm" onclick="PipelinePage.loadSample()">Load sample</button>
          <button class="btn btn-primary" id="run-btn" onclick="PipelinePage.run()">⟡ Run Pipeline</button>
        </div>
      </div>
    </div>

    <div class="grid-left-heavy">
      <!-- Left: inputs -->
      <div class="gap-4">
        <div class="glass-card p-6">
          <div class="section-title">Input Documents</div>
          ${DropZone.render()}
        </div>

        <div class="glass-card p-6">
          <div class="section-title">Target Frameworks</div>
          <div class="flex-wrap" id="pipeline-fw-chips">
            ${['GRI','SASB','TCFD','CDP','CSRD','SDGs','ISO-14001','IIRC'].map(fw => {
              const sel = Store.get('frameworks').includes(fw);
              return `<span class="fw-chip ${sel ? 'selected' : ''}" data-fw="${fw}"
                onclick="PipelinePage.toggleFw('${fw}')">${fw}</span>`;
            }).join('')}
          </div>
        </div>

        <div class="glass-card p-6">
          <div class="section-title">Context</div>
          <div class="gap-3">
            <div class="field">
              <label class="field-label">Company / Client name</label>
              <input class="field-input" id="ctx-company" type="text"
                placeholder="Acme Corp"
                value="${localStorage.getItem('cesg_company') || ''}"
                oninput="localStorage.setItem('cesg_company',this.value)">
            </div>
            <div class="field">
              <label class="field-label">Industry / Sector</label>
              <select class="field-select" id="ctx-industry">
                <option value="">Select industry…</option>
                ${['Energy','Manufacturing','Financial Services','Technology','Real Estate',
                   'Healthcare','Retail','Transport','Agriculture','Mining','Other'].map(i =>
                  `<option value="${i}" ${localStorage.getItem('cesg_industry') === i ? 'selected' : ''}>${i}</option>`
                ).join('')}
              </select>
            </div>
            <div class="field">
              <label class="field-label">Reporting year</label>
              <input class="field-input" id="ctx-year" type="text"
                placeholder="${new Date().getFullYear() - 1}"
                value="${localStorage.getItem('cesg_year') || new Date().getFullYear() - 1}"
                oninput="localStorage.setItem('cesg_year',this.value)">
            </div>
            <div class="field">
              <label class="field-label">Additional instructions (optional)</label>
              <textarea class="field-textarea" id="ctx-notes"
                placeholder="Focus on Scope 3 emissions, flag greenwashing risks…"
                oninput="localStorage.setItem('cesg_notes',this.value)"
              >${localStorage.getItem('cesg_notes') || ''}</textarea>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: steps + results -->
      <div class="gap-4">
        <div class="glass-card p-6">
          <div class="section-title">Processing Steps</div>
          ${StepList.render()}
        </div>
        <div id="results-area"></div>
      </div>
    </div>
  `,

  bind: () => {
    DropZone.bind();
  },

  toggleFw: (fw) => {
    let fws = [...Store.get('frameworks')];
    fws = fws.includes(fw) ? fws.filter(f => f !== fw) : [...fws, fw];
    Store.set('frameworks', fws);
    document.querySelectorAll('#pipeline-fw-chips .fw-chip').forEach(el => {
      el.classList.toggle('selected', fws.includes(el.dataset.fw));
    });
  },

  loadSample: () => {
    const samples = [
      new File(
        ['Scope 1 emissions: 12,400 tCO2e. Scope 2: 8,200 tCO2e. Water usage: 1.2M litres. Waste diverted: 78%. GRI 305-1 disclosed. TCFD risk assessment pending. No Scope 3 data available.'],
        'Annual_ESG_Report_2024.txt', { type: 'text/plain' }
      ),
      new File(
        ['Energy consumption: 45,000 MWh. Renewable %: 34%. Carbon intensity: 0.32 tCO2/revenue. Safety incidents: 3. Gender pay gap: 12%. Board diversity: 30% women. No whistleblower policy documented.'],
        'Sustainability_Data_2024.txt', { type: 'text/plain' }
      ),
    ];
    Store.set('files', samples);
    DropZone.renderList();
    Toast.show('Sample ESG documents loaded', 'success');
  },

  run: async () => {
    const files = Store.get('files');
    if (files.length === 0) {
      Toast.show('Add at least one document first', 'error'); return;
    }

    const btn = Helpers.el('run-btn');
    if (btn) { btn.disabled = true; btn.textContent = '⟡ Processing…'; }

    Store.set('results', null);
    const area = Helpers.el('results-area');
    if (area) area.innerHTML = '';
    StepList.resetAll();

    const company  = Helpers.el('ctx-company')?.value  || 'Unknown';
    const industry = Helpers.el('ctx-industry')?.value || 'General';
    const year     = Helpers.el('ctx-year')?.value     || String(new Date().getFullYear() - 1);
    const notes    = Helpers.el('ctx-notes')?.value    || '';

    try {
      // Step 1: ingest files (browser-side)
      StepList.setState('ingest', 'running', 'Reading document content…');
      const content = await DropZone.readAll();
      await Helpers.sleep(400);
      StepList.setState('ingest', 'done', `${files.length} file(s) ingested`,
        '<span class="badge badge-green">✓ Done</span>');

      // Steps 2-4: handled server-side via single API call
      StepList.setState('classify', 'running', 'Sending to backend · Groq AI classifying…');
      StepList.setState('map',      'running', 'Waiting for framework mapping…');
      StepList.setState('gap',      'running', 'Waiting for gap detection…');

      const result = await API.analyse({
        content,
        company,
        industry,
        year,
        notes,
        frameworks: Store.get('frameworks'),
      });

      StepList.setState('classify', 'done',
        `E:${result.categories?.environmental?.score} S:${result.categories?.social?.score} G:${result.categories?.governance?.score}`,
        '<span class="badge badge-green">✓ Done</span>');
      StepList.setState('map', 'done',
        `${Object.keys(result.frameworkCoverage || {}).length} frameworks mapped`,
        '<span class="badge badge-green">✓ Done</span>');
      StepList.setState('gap', 'done',
        `${result.totalGaps} gaps · ${result.totalRisks} risks`,
        `<span class="badge badge-yellow">⚠ ${result.totalGaps} gaps</span>`);

      // Step 5: store + render report
      StepList.setState('report', 'running', 'Rendering report…');
      await Helpers.sleep(300);
      Store.set('results', result);

      // Update lifetime metrics
      const m = Store.get('metrics');
      Store.set('metrics', {
        processed: m.processed + 1,
        gaps:      m.gaps + (result.totalGaps || 0),
        reports:   m.reports + 1,
        avgScore:  Math.round((m.avgScore * m.processed + result.overallScore) / (m.processed + 1)),
      });

      StepList.setState('report', 'done', 'Report ready',
        '<span class="badge badge-green">✓ Ready</span>');

      // Step 6: push via n8n webhook if configured
      StepList.setState('push', 'running', 'Pushing to destinations…');
      await PipelinePage._pushToN8n(result, company);
      StepList.setState('push', 'done', 'Delivered',
        '<span class="badge badge-green">✓ Sent</span>');

      Helpers.addLog('Pipeline', `Processed ${files.length} file(s) for ${company} — score ${result.overallScore}`, 'success');

      if (area) area.innerHTML = ResultsPanel.render(result);
      Toast.show(`Pipeline complete — score ${result.overallScore}/100`, 'success');

    } catch (err) {
      // Mark the currently running step as failed
      ['ingest','classify','map','gap','report','push'].forEach(id => {
        if (Helpers.el(`step-${id}`)?.classList.contains('running')) {
          StepList.setState(id, 'failed', err.message,
            '<span class="badge badge-red">✗ Error</span>');
        }
      });
      Toast.show(err.message, 'error', 7000);
      Helpers.addLog('Pipeline', `Error: ${err.message}`, 'error');
      console.error(err);
    }

    if (btn) { btn.disabled = false; btn.textContent = '⟡ Run Pipeline'; }
  },

  _pushToN8n: async (result, company) => {
    const webhookUrl = Store.get('credentials').n8nWebhook;
    const secret     = Store.get('credentials').n8nSecret;
    if (!webhookUrl) { await Helpers.sleep(400); return; }

    const headers = { 'Content-Type': 'application/json' };
    if (secret) headers['X-Webhook-Secret'] = secret;

    try {
      await fetch(webhookUrl, {
        method: 'POST', headers,
        body: JSON.stringify({ source: 'ClarityESG-Manual', company, result }),
      });
      Toast.show('Sent to n8n ✓', 'success', 2500);
    } catch (e) {
      Toast.show(`n8n push failed: ${e.message}`, 'error', 4000);
    }
  },
};
