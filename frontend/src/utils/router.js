/**
 * utils/router.js — Simple hash-less SPA router.
 * Pages register themselves; Router.go() swaps content + updates nav.
 */
const Router = {
  _pages: {},

  /** Register a page renderer. Called once during boot. */
  register: (name, renderFn, bindFn) => {
    Router._pages[name] = { render: renderFn, bind: bindFn || (() => {}) };
  },

  /** Navigate to a page by name. */
  go: (page) => {
    Store.set('page', page);

    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.page === page);
    });

    // Update breadcrumb
    const bc = document.getElementById('bc-current');
    if (bc) bc.textContent = page.charAt(0).toUpperCase() + page.slice(1);

    // Fade out → render → fade in
    const content = document.getElementById('page-content');
    if (!content) return;

    content.style.opacity = '0';
    setTimeout(() => {
      const def = Router._pages[page];
      if (!def) { content.innerHTML = `<p>Page not found: ${page}</p>`; return; }
      content.innerHTML = def.render();
      def.bind();
      content.style.opacity = '1';
    }, 150);
  },
};
