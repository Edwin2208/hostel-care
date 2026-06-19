// ============================================================
// REGISTER PAGE
// ============================================================

function renderRegisterPage() {
  document.getElementById('app').innerHTML = `
    <div class="auth-page">
      <div class="auth-bg">
        <div class="orb orb-1"></div>
        <div class="orb orb-2"></div>
      </div>
      <div class="auth-left">
        <div class="auth-logo">
          <div class="auth-logo-icon">🏠</div>
          <div>
            <h2 style="font-size:1.5rem;color:var(--text-primary)">Hostel Care</h2>
            <p style="font-size:.8rem;color:var(--accent-light);margin:0">Maintenance Management System</p>
          </div>
        </div>
        <h1 style="font-size:clamp(1.8rem,3.5vw,2.8rem);line-height:1.2;margin-bottom:16px">
          Join your hostel's<br>
          <span style="background:linear-gradient(135deg,var(--accent-light),var(--accent-2));-webkit-background-clip:text;-webkit-text-fill-color:transparent">maintenance network</span>
        </h1>
        <p class="auth-tagline">Register as a student to report and track maintenance issues in your hostel. It only takes a minute.</p>
        
        <div style="margin-top:32px;display:flex;flex-direction:column;gap:14px">
          ${[
            ['✅', 'Free to register for all hostel students'],
            ['📱', 'Works on all devices — mobile & desktop'],
            ['🔒', 'Your data is secure and private'],
            ['⚡', 'Get notified instantly on status updates'],
          ].map(([icon, text]) => `
            <div style="display:flex;gap:12px;align-items:center;font-size:.875rem;color:var(--text-secondary)">
              <span style="font-size:1.1rem">${icon}</span><span>${text}</span>
            </div>`).join('')}
        </div>
      </div>

      <div class="auth-right" style="width:520px">
        <div class="auth-panel" style="max-width:480px;width:100%">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px">
            <button onclick="Router.navigate('login')" style="background:var(--bg-glass);border:1px solid var(--border);border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--text-primary);font-size:1rem">←</button>
            <div>
              <h3 style="margin-bottom:2px">Create Account</h3>
              <p style="font-size:.8rem;margin:0">Student registration</p>
            </div>
          </div>

          <form onsubmit="handleRegister(event)">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="reg-name">Full Name *</label>
                <input type="text" id="reg-name" class="form-control" placeholder="Your full name" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-phone">Phone Number</label>
                <input type="tel" id="reg-phone" class="form-control" placeholder="+91 XXXXX XXXXX" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="reg-email">Email Address *</label>
              <input type="email" id="reg-email" class="form-control" placeholder="student@college.edu" required />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="reg-hostel">Hostel *</label>
                <select id="reg-hostel" class="form-control" required>
                  <option value="">Select hostel</option>
                  ${DB.hostels.map(h => `<option value="${h.id}">${h.name}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-room">Room Number *</label>
                <input type="text" id="reg-room" class="form-control" placeholder="e.g. A-204" required />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="reg-password">Password *</label>
                <input type="password" id="reg-password" class="form-control" placeholder="Min 6 characters" required minlength="6" />
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-confirm">Confirm Password *</label>
                <input type="password" id="reg-confirm" class="form-control" placeholder="Repeat password" required />
              </div>
            </div>
            <div id="reg-error" style="color:var(--danger);font-size:.8rem;margin-bottom:12px;display:none"></div>
            <button type="submit" class="btn btn-primary btn-lg" style="width:100%;justify-content:center" id="reg-btn">
              Create Account →
            </button>
            <p style="text-align:center;font-size:.8rem;color:var(--text-muted);margin-top:16px">
              Already have an account? <a href="#login" onclick="Router.navigate('login')">Sign in</a>
            </p>
          </form>
        </div>
      </div>
    </div>`;
}

window.handleRegister = function(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const hostelId = document.getElementById('reg-hostel').value;
  const roomNumber = document.getElementById('reg-room').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;
  const errEl = document.getElementById('reg-error');
  const btn = document.getElementById('reg-btn');

  if (password !== confirm) {
    errEl.textContent = 'Passwords do not match';
    errEl.style.display = 'block';
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Creating account...';
  setTimeout(() => {
    const result = Auth.register({ name, email, phone, hostelId, roomNumber, password });
    if (result.success) {
      showToast(`Account created! Welcome, ${name} 🎉`, 'success');
      Router.navigate('student-dashboard');
    } else {
      errEl.textContent = result.message;
      errEl.style.display = 'block';
      btn.disabled = false;
      btn.innerHTML = 'Create Account →';
    }
  }, 700);
};
