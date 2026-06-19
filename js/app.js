// ============================================================
// APP ENTRY POINT — Route registration & initialization
// ============================================================

// ── Register all routes ────────────────────────────────────
Router.register('login', () => { DB.currentUser = null; renderLoginPage(); });
Router.register('register', () => { DB.currentUser = null; renderRegisterPage(); });

// Student routes
Router.register('student-dashboard', renderStudentDashboard);
Router.register('student-submit', renderStudentSubmit);
Router.register('student-complaints', renderStudentComplaints);
Router.register('student-profile', renderStudentProfile);

// In-Charge routes
Router.register('incharge-dashboard', renderInchargeDashboard);
Router.register('incharge-complaints', renderInchargeComplaints);
Router.register('incharge-reports', renderInchargeReports);

// Provider routes
Router.register('provider-dashboard', renderProviderDashboard);
Router.register('provider-jobs', renderProviderJobs);
Router.register('provider-performance', renderProviderPerformance);

// Admin routes
Router.register('admin-dashboard', renderAdminDashboard);
Router.register('admin-users', renderAdminUsers);
Router.register('admin-hostels', renderAdminHostels);
Router.register('admin-providers', renderAdminProviders);
Router.register('admin-reports', renderAdminReports);

// Profile placeholder route
function renderStudentProfile() {
  const user = Auth.current();
  if (!user) { Router.navigate('login'); return; }
  const dashRoutes = { student:'student-dashboard', incharge:'incharge-dashboard', provider:'provider-dashboard', admin:'admin-dashboard' };
  renderLayout(user.role, `${user.role}-profile`, 'My Profile', `
    <div class="page-header">
      <div class="page-header-left"><h1>My Profile</h1><p>Manage your account information</p></div>
    </div>
    <div style="max-width:600px">
      <div class="card" style="text-align:center;padding:40px;margin-bottom:20px">
        ${avatarHTML(user.name,'lg')}
        <h2 style="margin-top:16px;font-size:1.4rem">${user.name}</h2>
        <p style="color:var(--accent-light);font-size:.875rem;margin-top:4px;text-transform:capitalize">${user.role}</p>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">Account Information</div></div>
        ${[
          ['Email', user.email],
          ['Phone', user.phone||'Not set'],
          ['Role', user.role.charAt(0).toUpperCase()+user.role.slice(1)],
          ...(user.hostelId ? [['Hostel', DB.getHostelById(user.hostelId)?.name||'—'], ['Room', user.roomNumber||'—']] : []),
          ['Joined', fmtDate(user.joinedAt)],
        ].map(([l,v])=>`
          <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--border)">
            <span style="font-size:.875rem;color:var(--text-muted)">${l}</span>
            <strong style="font-size:.875rem">${v}</strong>
          </div>`).join('')}
        <div style="margin-top:20px;display:flex;gap:10px">
          <button class="btn btn-secondary" onclick="Router.navigate('${dashRoutes[user.role]}')">← Back to Dashboard</button>
          <button class="btn btn-danger" onclick="Auth.logout()">Logout</button>
        </div>
      </div>
    </div>
  `);
}

// ── Initialize ─────────────────────────────────────────────
(function init() {
  // Restore session
  const restored = Auth.restore();

  // Set initial hash if needed
  if (!window.location.hash || window.location.hash === '#') {
    if (restored) {
      const dashPages = { student: 'student-dashboard', incharge: 'incharge-dashboard', provider: 'provider-dashboard', admin: 'admin-dashboard' };
      window.location.hash = dashPages[restored.role] || 'login';
    } else {
      window.location.hash = 'login';
    }
  }

  // Init router
  Router.init();

  // Guard: if navigating to protected route without auth, redirect
  window.addEventListener('hashchange', () => {
    const route = window.location.hash.replace('#', '');
    const publicRoutes = ['login', 'register'];
    if (!publicRoutes.includes(route) && !Auth.current()) {
      Router.navigate('login');
    }
  });
})();
