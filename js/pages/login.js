// ============================================================
// LOGIN PAGE
// ============================================================

function renderLoginPage() {
  document.getElementById('app').innerHTML = `
    <div class="auth-page">
      <div class="auth-bg">
        <div class="orb orb-1"></div>
        <div class="orb orb-2"></div>
        <div class="orb orb-3"></div>
      </div>

      <!-- Left panel: hero -->
      <div class="auth-left">
        <div class="auth-logo">
          <div class="auth-logo-icon">🏠</div>
          <div>
            <h2 style="font-size:1.5rem;color:var(--text-primary)">Hostel Care</h2>
            <p style="font-size:.8rem;color:var(--accent-light);margin:0">Maintenance Management System</p>
          </div>
        </div>
        <h1 style="font-size:clamp(2rem,4vw,3rem);line-height:1.2;margin-bottom:16px">
          Your hostel problems,<br>
          <span style="background:linear-gradient(135deg,var(--accent-light),var(--accent-2));-webkit-background-clip:text;-webkit-text-fill-color:transparent">resolved faster</span> ⚡
        </h1>
        <p class="auth-tagline">
          Report maintenance issues instantly. Track every complaint in real-time.
          Connect with the right service providers automatically.
        </p>

        <div style="display:flex;gap:24px;margin-top:48px;flex-wrap:wrap">
          ${[
            { icon: '📋', label: 'Submit Complaints', desc: 'Report issues in seconds' },
            { icon: '📍', label: 'Real-time Tracking', desc: 'Know exact status always' },
            { icon: '⚡', label: 'Fast Resolution', desc: 'Avg 24hr turnaround' },
          ].map(f => `
            <div style="display:flex;gap:12px;align-items:flex-start">
              <div style="font-size:1.5rem">${f.icon}</div>
              <div>
                <div style="font-weight:600;font-size:.875rem;color:var(--text-primary)">${f.label}</div>
                <div style="font-size:.8rem;color:var(--text-muted)">${f.desc}</div>
              </div>
            </div>`).join('')}
        </div>

        <div style="margin-top:48px;padding:20px;background:var(--bg-glass);border:1px solid var(--border);border-radius:var(--radius-lg);max-width:420px">
          <div style="font-size:.75rem;font-weight:600;color:var(--text-muted);margin-bottom:12px;letter-spacing:.08em;text-transform:uppercase">🔑 Demo Credentials</div>
          <div style="display:grid;gap:8px">
            ${[
              ['👩‍🎓 Student', 'student@hostelcare.com'],
              ['🏛 In-Charge', 'incharge@hostelcare.com'],
              ['🔧 Provider', 'provider@hostelcare.com'],
              ['⚙️ Admin', 'admin@hostelcare.com'],
            ].map(([role, email]) => `
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:.8rem">
                <span style="color:var(--text-secondary)">${role}</span>
                <code style="color:var(--accent-light);font-size:.75rem;cursor:pointer" onclick="fillDemo('${email}')">${email}</code>
              </div>`).join('')}
            <div style="font-size:.75rem;color:var(--text-muted);margin-top:4px">Password: <code style="color:var(--accent-light)">demo123</code> &nbsp;|&nbsp; Click email to auto-fill</div>
          </div>
        </div>
      </div>

      <!-- Right panel: login form -->
      <div class="auth-right">
        <div class="auth-panel">
          <h3 style="margin-bottom:6px">Welcome back 👋</h3>
          <p style="font-size:.875rem;margin-bottom:24px">Sign in to your account</p>

          <div class="role-tabs">
            <div class="role-tab active" id="tab-student" onclick="switchRoleTab('student')">Student</div>
            <div class="role-tab" id="tab-incharge" onclick="switchRoleTab('incharge')">In-Charge</div>
            <div class="role-tab" id="tab-provider" onclick="switchRoleTab('provider')">Provider</div>
            <div class="role-tab" id="tab-admin" onclick="switchRoleTab('admin')">Admin</div>
          </div>

          <form onsubmit="handleLogin(event)" id="login-form">
            <div class="form-group">
              <label class="form-label" for="login-email">Email Address</label>
              <input type="email" id="login-email" class="form-control" placeholder="you@example.com" required autocomplete="email" />
            </div>
            <div class="form-group">
              <label class="form-label" for="login-password">Password</label>
              <div style="position:relative">
                <input type="password" id="login-password" class="form-control" placeholder="Enter password" required autocomplete="current-password" />
                <button type="button" onclick="togglePw()" style="position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:var(--text-muted);font-size:.9rem">👁</button>
              </div>
            </div>
            <div id="login-error" style="color:var(--danger);font-size:.8rem;margin-bottom:12px;display:none"></div>
            <button type="submit" class="btn btn-primary btn-lg" style="width:100%;justify-content:center" id="login-btn">
              Sign In →
            </button>
          </form>

          <div class="divider">or</div>
          <button class="btn btn-secondary" style="width:100%;justify-content:center" onclick="Router.navigate('register')">
            Create Student Account
          </button>
          <p style="text-align:center;font-size:.75rem;color:var(--text-muted);margin-top:20px">
            By signing in you agree to our Terms of Service
          </p>
        </div>
      </div>
    </div>`;
}

const ROLE_EMAILS = {
  student: 'student@hostelcare.com',
  incharge: 'incharge@hostelcare.com',
  provider: 'provider@hostelcare.com',
  admin: 'admin@hostelcare.com',
};

window.switchRoleTab = function(role) {
  document.querySelectorAll('.role-tab').forEach(t => t.classList.remove('active'));
  document.getElementById(`tab-${role}`)?.classList.add('active');
  document.getElementById('login-email').value = ROLE_EMAILS[role] || '';
  document.getElementById('login-password').value = 'demo123';
};

window.fillDemo = function(email) {
  document.getElementById('login-email').value = email;
  document.getElementById('login-password').value = 'demo123';
};

window.togglePw = function() {
  const inp = document.getElementById('login-password');
  inp.type = inp.type === 'password' ? 'text' : 'password';
};

window.handleLogin = function(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');
  const btn = document.getElementById('login-btn');

  btn.disabled = true;
  btn.textContent = 'Signing in...';

  setTimeout(() => {
    const result = Auth.login(email, password);
    if (result.success) {
      showToast(`Welcome back, ${result.user.name}! 👋`, 'success');
      const dashPages = { student: 'student-dashboard', incharge: 'incharge-dashboard', provider: 'provider-dashboard', admin: 'admin-dashboard' };
      Router.navigate(dashPages[result.user.role]);
    } else {
      errEl.textContent = result.message;
      errEl.style.display = 'block';
      btn.disabled = false;
      btn.innerHTML = 'Sign In →';
    }
  }, 600);
};
