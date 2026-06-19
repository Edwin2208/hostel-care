// ============================================================
// STUDENT PORTAL — Dashboard, Submit, My Complaints
// ============================================================

// ── Student Dashboard ──────────────────────────────────────
function renderStudentDashboard() {
  Auth.guard(['student'], () => {
    const user = Auth.current();
    const complaints = DB.getComplaintsForUser(user.id, 'student');
    const byStatus = {};
    DB.STATUSES.forEach(s => byStatus[s] = complaints.filter(c => c.status === s).length);
    const active = complaints.filter(c => !['completed','closed','rejected'].includes(c.status)).length;
    const resolved = byStatus.completed + byStatus.closed;
    const hostel = DB.getHostelById(user.hostelId);

    renderLayout('student', 'student-dashboard', 'My Dashboard', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>Good morning, ${user.name.split(' ')[0]}! 👋</h1>
          <p>${hostel?.name || 'Hostel'} · Room ${user.roomNumber}</p>
        </div>
        <button class="btn btn-primary" onclick="Router.navigate('student-submit')">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Complaint
        </button>
      </div>

      <!-- Stats -->
      <div class="stats-grid">
        ${[
          { label: 'Total Complaints', value: complaints.length, icon: '📋', cls: 'purple' },
          { label: 'Active Issues', value: active, icon: '⚡', cls: 'amber' },
          { label: 'Resolved', value: resolved, icon: '✅', cls: 'green' },
          { label: 'Pending Review', value: byStatus.submitted + byStatus.verified, icon: '⏳', cls: 'cyan' },
        ].map(s => `
          <div class="stat-card ${s.cls}">
            <div class="stat-icon ${s.cls}">${s.icon}</div>
            <div class="stat-value">${s.value}</div>
            <div class="stat-label">${s.label}</div>
          </div>`).join('')}
      </div>

      <!-- Complaint Progress Overview -->
      <div class="grid-2" style="margin-bottom:24px">
        <div class="card">
          <div class="card-header">
            <div class="card-title">Complaint Status Breakdown</div>
          </div>
          <div class="chart-container" style="height:200px">
            <canvas id="student-status-chart"></canvas>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">Quick Actions</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${[
              { icon: '📝', label: 'Report a new issue', sub: 'Submit maintenance complaint', action: 'student-submit', color: 'var(--accent)' },
              { icon: '📋', label: 'View all my complaints', sub: 'Track complaint history', action: 'student-complaints', color: 'var(--accent-2)' },
            ].map(a => `
              <div onclick="Router.navigate('${a.action}')" style="display:flex;gap:14px;align-items:center;padding:14px;border-radius:var(--radius);border:1px solid var(--border);cursor:pointer;transition:all .2s;background:var(--bg-glass)" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
                <div style="width:40px;height:40px;border-radius:var(--radius-sm);background:rgba(99,102,241,.15);display:flex;align-items:center;justify-content:center;font-size:1.2rem;flex-shrink:0">${a.icon}</div>
                <div>
                  <div style="font-size:.875rem;font-weight:600;color:var(--text-primary)">${a.label}</div>
                  <div style="font-size:.75rem;color:var(--text-muted)">${a.sub}</div>
                </div>
                <span style="margin-left:auto;color:var(--text-muted)">→</span>
              </div>`).join('')}
            
            <!-- Feedback pending -->
            ${complaints.filter(c => c.status === 'completed' && !c.feedback).map(c => `
              <div onclick="openComplaintDetail('${c.id}')" style="display:flex;gap:14px;align-items:center;padding:14px;border-radius:var(--radius);border:1px solid rgba(245,158,11,.3);cursor:pointer;background:rgba(245,158,11,.05)">
                <div style="font-size:1.2rem">⭐</div>
                <div>
                  <div style="font-size:.875rem;font-weight:600;color:var(--accent-3)">Feedback Pending</div>
                  <div style="font-size:.75rem;color:var(--text-muted)">${c.ticketId}: ${c.title}</div>
                </div>
                <span style="margin-left:auto;color:var(--accent-3)">Rate →</span>
              </div>`).join('')}
          </div>
        </div>
      </div>

      <!-- Recent Complaints -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Recent Complaints</div>
          <button class="btn btn-secondary btn-sm" onclick="Router.navigate('student-complaints')">View All</button>
        </div>
        ${complaints.length === 0 ? `
          <div class="empty-state">
            <div class="empty-icon">📭</div>
            <h3>No complaints yet</h3>
            <p>Submit your first maintenance complaint to get started</p>
            <button class="btn btn-primary" style="margin-top:16px" onclick="Router.navigate('student-submit')">Submit Complaint</button>
          </div>` :
          complaints.slice(0,3).map(c => complaintCardHTML(c)).join('')}
      </div>
    `);

    // Chart
    const ctx = document.getElementById('student-status-chart')?.getContext('2d');
    if (ctx && complaints.length > 0) {
      const labels = ['Submitted','Verified','Assigned','In Progress','Completed','Closed'];
      const statKeys = ['submitted','verified','assigned','in_progress','completed','closed'];
      const data = statKeys.map(k => byStatus[k] || 0);
      new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{ data, backgroundColor: ['#6366f1','#06b6d4','#f59e0b','#fbbf24','#10b981','#475569'], borderWidth: 0, hoverOffset: 4 }]
        },
        options: {
          responsive: true, maintainAspectRatio: false, cutout: '65%',
          plugins: { legend: { position: 'right', labels: { color: '#94a3b8', font: { size: 11 }, padding: 10, boxWidth: 12 } } }
        }
      });
    }
  });
}

// ── Submit Complaint ───────────────────────────────────────
function renderStudentSubmit() {
  Auth.guard(['student'], () => {
    const user = Auth.current();
    let uploadedImages = [];

    renderLayout('student', 'student-submit', 'Submit Complaint', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>Submit a Complaint</h1>
          <p>Describe the maintenance issue and we'll get it fixed</p>
        </div>
      </div>

      <div style="max-width:760px">
        <div class="card">
          <form onsubmit="handleSubmitComplaint(event)">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Category *</label>
                <select id="comp-category" class="form-control" required>
                  <option value="">Select category</option>
                  ${DB.SERVICE_CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Priority *</label>
                <select id="comp-priority" class="form-control" required>
                  <option value="">Select priority</option>
                  <option value="low">🟢 Low — Not urgent</option>
                  <option value="medium">🟡 Medium — Needs attention</option>
                  <option value="high">🔴 High — Impacting daily life</option>
                  <option value="emergency">🚨 Emergency — Immediate action required</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Issue Title *</label>
              <input type="text" id="comp-title" class="form-control" placeholder="Brief title of the issue (e.g. Power socket not working)" required maxlength="100" />
              <div class="form-hint">Keep it short and descriptive</div>
            </div>
            <div class="form-group">
              <label class="form-label">Detailed Description *</label>
              <textarea id="comp-desc" class="form-control" rows="5" placeholder="Describe the issue in detail. Include when it started, how it's affecting you, and any relevant observations..." required minlength="20"></textarea>
              <div class="form-hint">Minimum 20 characters. More detail helps faster resolution.</div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Your Room</label>
                <input type="text" id="comp-room" class="form-control" value="${user.roomNumber}" readonly style="opacity:.7" />
              </div>
              <div class="form-group">
                <label class="form-label">Hostel</label>
                <input type="text" class="form-control" value="${DB.getHostelById(user.hostelId)?.name || '—'}" readonly style="opacity:.7" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Upload Images (Optional)</label>
              <div class="upload-zone" onclick="document.getElementById('img-upload').click()" id="upload-zone">
                <div class="upload-icon">📸</div>
                <p>Click to upload images of the issue</p>
                <small>JPG, PNG up to 5MB each (max 5 images)</small>
              </div>
              <input type="file" id="img-upload" accept="image/*" multiple style="display:none" onchange="handleImageUpload(event)" />
              <div id="preview-container" class="upload-previews"></div>
            </div>

            <div style="background:rgba(99,102,241,.08);border:1px solid rgba(99,102,241,.2);border-radius:var(--radius);padding:14px;margin-bottom:20px">
              <div style="font-size:.8rem;color:var(--accent-light);font-weight:600;margin-bottom:6px">📌 What happens next?</div>
              <div style="font-size:.8rem;color:var(--text-secondary);line-height:1.6">
                1. Your complaint is submitted → 2. Hostel In-Charge reviews & verifies → 3. Assigned to service provider → 4. Work completed → 5. You rate the service
              </div>
            </div>

            <div style="display:flex;gap:12px">
              <button type="button" class="btn btn-secondary" onclick="Router.navigate('student-dashboard')">Cancel</button>
              <button type="submit" class="btn btn-primary" id="submit-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                Submit Complaint
              </button>
            </div>
          </form>
        </div>
      </div>
    `);

    window.handleImageUpload = function(e) {
      const files = Array.from(e.target.files).slice(0, 5);
      const preview = document.getElementById('preview-container');
      preview.innerHTML = '';
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = ev => {
          uploadedImages.push(ev.target.result);
          const img = document.createElement('img');
          img.src = ev.target.result;
          img.className = 'upload-preview';
          img.style.cssText = 'width:80px;height:80px;object-fit:cover;border-radius:8px;border:1px solid var(--border)';
          preview.appendChild(img);
        };
        reader.readAsDataURL(file);
      });
    };

    window.handleSubmitComplaint = function(ev) {
      ev.preventDefault();
      const category = document.getElementById('comp-category').value;
      const priority = document.getElementById('comp-priority').value;
      const title = document.getElementById('comp-title').value.trim();
      const description = document.getElementById('comp-desc').value.trim();
      const roomNumber = document.getElementById('comp-room').value;

      const btn = document.getElementById('submit-btn');
      btn.disabled = true;
      btn.textContent = 'Submitting...';

      setTimeout(() => {
        const newComplaint = {
          id: 'c' + Date.now(),
          ticketId: DB.generateTicketId(),
          studentId: user.id,
          hostelId: user.hostelId,
          roomNumber,
          category, title, description,
          images: uploadedImages.slice(),
          priority, status: 'submitted',
          assignedTo: null, inchargeNote: '', providerNote: '',
          completionImages: [], feedback: null,
          timeline: [{ status: 'submitted', note: 'Complaint submitted by student', timestamp: new Date().toISOString() }],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          resolvedAt: null
        };
        DB.complaints.unshift(newComplaint);

        // Notify incharge
        DB.notifications.push({
          id: 'n' + Date.now(),
          userId: 'u2', // incharge
          message: `New complaint <strong>${newComplaint.ticketId}</strong> submitted by ${user.name}`,
          type: 'complaint', refId: newComplaint.id,
          isRead: false, createdAt: new Date().toISOString()
        });

        showToast(`Complaint ${newComplaint.ticketId} submitted successfully! 🎉`, 'success');
        Router.navigate('student-complaints');
      }, 800);
    };
  });
}

// ── My Complaints ──────────────────────────────────────────
function renderStudentComplaints() {
  Auth.guard(['student'], () => {
    const user = Auth.current();
    let complaints = DB.getComplaintsForUser(user.id, 'student');
    let filterStatus = 'all';
    let searchQ = '';

    function filtered() {
      return complaints.filter(c => {
        const matchStatus = filterStatus === 'all' || c.status === filterStatus;
        const matchSearch = !searchQ || c.title.toLowerCase().includes(searchQ) || c.ticketId.toLowerCase().includes(searchQ) || c.category.toLowerCase().includes(searchQ);
        return matchStatus && matchSearch;
      });
    }

    function renderList() {
      const list = document.getElementById('complaints-list');
      if (!list) return;
      const items = filtered();
      if (items.length === 0) {
        list.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><h3>No complaints found</h3><p>Try adjusting your filters</p></div>`;
      } else {
        list.innerHTML = items.map(c => complaintCardHTML(c)).join('');
      }
    }

    renderLayout('student', 'student-complaints', 'My Complaints', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>My Complaints</h1>
          <p>${complaints.length} total complaints</p>
        </div>
        <button class="btn btn-primary" onclick="Router.navigate('student-submit')">+ New Complaint</button>
      </div>

      <div class="filter-bar">
        <div class="search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input type="text" class="search-input" placeholder="Search by title, ticket ID or category..." id="search-input" oninput="handleSearch(this.value)" />
        </div>
        <select class="form-control" style="width:auto;min-width:150px" id="status-filter" onchange="handleStatusFilter(this.value)">
          <option value="all">All Status</option>
          ${DB.STATUSES.map(s => `<option value="${s}">${s.replace('_',' ').replace(/\b\w/g,l=>l.toUpperCase())}</option>`).join('')}
        </select>
        <select class="form-control" style="width:auto;min-width:130px" onchange="handlePriorityFilter(this.value)">
          <option value="all">All Priority</option>
          ${DB.PRIORITIES.map(p => `<option value="${p}">${p.charAt(0).toUpperCase()+p.slice(1)}</option>`).join('')}
        </select>
      </div>

      <div id="complaints-list" class="grid-auto">
        ${complaints.map(c => complaintCardHTML(c)).join('') || '<div class="empty-state"><div class="empty-icon">📭</div><h3>No complaints yet</h3><p>Submit your first complaint</p></div>'}
      </div>
    `);

    window.handleSearch = (v) => { searchQ = v.toLowerCase(); renderList(); };
    window.handleStatusFilter = (v) => { filterStatus = v; renderList(); };
    window.handlePriorityFilter = (v) => {
      const allC = DB.getComplaintsForUser(user.id, 'student');
      complaints = v === 'all' ? allC : allC.filter(c => c.priority === v);
      renderList();
    };
  });
}
