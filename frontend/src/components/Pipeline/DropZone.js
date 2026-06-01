/**
 * components/Pipeline/DropZone.js
 * File drag-and-drop + click-to-browse component.
 * Manages file state via Store.
 */
const DropZone = {
  render: () => `
    <div class="dropzone" id="dropzone"
      onclick="document.getElementById('file-input').click()">
      <div class="dropzone-icon">⊕</div>
      <div class="dropzone-label">Drop ESG documents here</div>
      <div class="dropzone-sub">PDF · XLSX · CSV · DOCX · TXT — up to 20 MB each</div>
    </div>
    <input type="file" id="file-input" multiple
      accept=".pdf,.xlsx,.xls,.csv,.docx,.doc,.txt,.json"
      style="display:none">
    <div class="gap-3 mt-4" id="file-list"></div>
  `,

  bind: () => {
    const dz = Helpers.el('dropzone');
    const fi = Helpers.el('file-input');

    dz?.addEventListener('dragover',  e => { e.preventDefault(); dz.classList.add('drag-over'); });
    dz?.addEventListener('dragleave', ()  => dz.classList.remove('drag-over'));
    dz?.addEventListener('drop',      e  => {
      e.preventDefault();
      dz.classList.remove('drag-over');
      DropZone._addFiles(e.dataTransfer.files);
    });
    fi?.addEventListener('change', e => DropZone._addFiles(e.target.files));
  },

  _addFiles: (fileList) => {
    const existing = Store.get('files');
    const merged   = [...existing, ...[...fileList]].slice(0, 10);
    Store.set('files', merged);
    DropZone.renderList();
  },

  removeFile: (index) => {
    const files = [...Store.get('files')];
    files.splice(index, 1);
    Store.set('files', files);
    DropZone.renderList();
  },

  renderList: () => {
    const list  = Helpers.el('file-list');
    const files = Store.get('files');
    if (!list) return;

    list.innerHTML = files.map((f, i) => `
      <div class="file-item">
        <span style="font-size:20px">${Helpers.fileIcon(f.name)}</span>
        <span class="file-name">${f.name}</span>
        <span class="file-size">${Helpers.formatBytes(f.size)}</span>
        <button class="file-remove" onclick="DropZone.removeFile(${i})">✕</button>
      </div>
    `).join('');
  },

  /** Read all stored files and return combined text */
  readAll: async () => {
    const files = Store.get('files');
    const texts = await Promise.all(files.map(f => new Promise((res, rej) => {
      const reader = new FileReader();
      reader.onload  = e => res(`[${f.name}]\n${e.target.result}`);
      reader.onerror = () => rej(new Error(`Failed to read ${f.name}`));
      reader.readAsText(f);
    })));
    return texts.join('\n\n---\n\n');
  },
};
