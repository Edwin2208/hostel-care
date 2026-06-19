// ============================================================
// ROUTER — client-side hash routing
// ============================================================

const Router = {
  routes: {},
  currentRoute: null,

  register(name, handler) {
    this.routes[name] = handler;
  },

  navigate(name, params = {}) {
    window.location.hash = name;
    this._render(name, params);
  },

  init() {
    const hash = window.location.hash.replace('#', '') || 'login';
    this._render(hash);

    window.addEventListener('hashchange', () => {
      const r = window.location.hash.replace('#', '') || 'login';
      this._render(r);
    });
  },

  _render(name, params = {}) {
    this.currentRoute = name;
    const handler = this.routes[name];
    if (handler) {
      handler(params);
    } else {
      this.navigate('login');
    }
  }
};
