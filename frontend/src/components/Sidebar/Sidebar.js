/**
 * components/Sidebar/Sidebar.js
 * Left navigation sidebar. Delegates to NavItem for each route.
 */
const NAV_ITEMS = [
  { page: 'dashboard', icon: '◈', label: 'Dashboard' },
  { page: 'pipeline',  icon: '⟡', label: 'Pipeline' },
  { page: 'sources',   icon: '⊕', label: 'Live Sources' },
  { page: 'activity',  icon: '◎', label: 'Activity' },
  { page: 'settings',  icon: '⊞', label: 'Settings' },
];

const Sidebar = {
  render() {
    const currentPage = Store.get('page');
    const logCount    = Math.min(Store.get('logs').length, 9);

    return `
      <aside id="sidebar">
        <div class="sidebar-logo">
          <div class="logo-mark">ClarityESG</div>
          <div class="logo-sub">AI Accelerator · v2.0</div>
        </div>

        <nav class="sidebar-nav">
          ${NAV_ITEMS.map(n => NavItem.render({
            ...n,
            active: n.page === currentPage,
            count:  n.page === 'activity' && logCount ? logCount : null,
          })).join('')}
        </nav>

        <div class="sidebar-footer">
          <div class="status-pill">
            <div class="dot" style="color:var(--brand)"></div>
            <span id="sidebar-status">Ready</span>
          </div>
          <button class="btn btn-ghost" style="width:100%;justify-content:center"
            onclick="CredentialsPanel.open()">
            ⚙ Credentials
          </button>
        </div>
      </aside>`;
  },

  bind() {
    document.querySelectorAll('.nav-item').forEach(el => {
      el.addEventListener('click', () => Router.go(el.dataset.page));
    });
  },
};
