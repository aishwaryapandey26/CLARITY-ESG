/**
 * components/Sidebar/NavItem.js
 * Renders a single navigation item in the sidebar.
 */
const NavItem = {
  render: ({ page, icon, label, count, active }) => `
    <button class="nav-item ${active ? 'active' : ''}" data-page="${page}">
      <span class="nav-icon">${icon}</span>
      <span class="nav-label">${label}</span>
      ${count ? `<span class="nav-count">${count}</span>` : ''}
    </button>
  `,
};
