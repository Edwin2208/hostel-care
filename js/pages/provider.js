// ============================================================
// SERVICE PROVIDER PORTAL
// ============================================================

// ── Provider Dashboard ─────────────────────────────────────
function renderProviderDashboard() {
  Auth.guard(['provider'], () => {
    const user = Auth.current();
    const allJobs = DB.complaints.filter(c => c.assignedTo === user.id);
    const pending = allJobs.filter(c => c.status === 'assigned').length;
    const inProgress = allJobs.filter(c => c.status === 'in_progress').length;
    const completed = allJobs.filter(c => ['completed','closed'].includes(c.status)).length;

    renderLayout('provider', 'provider-dashboard', 'Provider Dashboard', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>Service Provider Dashboard</h1>
          <p>Welcome back, ${user.name}</p>
        </div>
        <button class="btn btn-primary" onclick="Router.navigate('provider-jobs')">View My Jobs ${pending > 0 ? `<span class="nav-badge" style="position:relative;top:0;right:0;margin-left:4px">${pending}</span>` : ''}</button>
      </div>

      <!-- Performance Summary -->
      <div class="stats-grid">
        ${[
          { label:'Total Assigned', value:allJobs.length, icon:'📋', cls:'purple' },
          { label:'Awaiting Action', value:pending, icon:'⏳', cls:'amber' },
          { label:'In Progress', value:inProgress, icon:'🔧', cls:'cyan' },
          { label:'Completed', value:completed, icon:'✅', cls:'green' },
          { label:'My Rating', value:'★ '+(user.rating||'—'), icon:'⭐', cls:'amber' },
          { label:'Specializations', value:user.specializations?.length||0, icon:'🎯', cls:'purple' },
        ].map(s=>`
          <div class="stat-card ${s.cls}">
            <div class="stat-icon ${s.cls}">${s.icon}</div>
            <div class="stat-value">${s.value}</div>
            <div class="stat-label">${s.label}</div>
          </div>`).join('')}
      </div>

      <div class="grid-2" style="margin-bottom:24px">
        <!-- Rating Ring -->
        <div class="card">
          <div class="card-header"><div class="card-title">Performance Overview</div></div>
          <div class="perf-ring-wrap" style="padding:12px 0">
            <div class="perf-ring">
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="10"/>
                <circle cx="50" cy="50" r="40" fill="none" stroke="url(#rgrad)" stroke-width="10"
                  stroke-dasharray="${completed ? Math.round((completed/Math.max(allJobs.length,1))*251) : 0} 251"
                  stroke-linecap="round"/>
                <defs><linearGradient id="rgrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:#6366f1"/><stop offset="100%" style="stop-color:#06b6d4"/></linearGradient></defs>
              </svg>
              <div class="perf-ring-val">${allJobs.length ? Math.round((completed/allJobs.length)*100) : 0}%<small>resolved</small></div>
            </div>
            <div style="flex:1">
              ${[
                ['Total Jobs', allJobs.length],
                ['Completed', completed],
                ['Avg Rating', user.rating ? '★ '+user.rating : '—'],
                ['Specializations', (user.specializations||[]).join(', ')],
              ].map(([l,v]) => `
                <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:.8rem">
                  <span style="color:var(--text-muted)">${l}</span>
                  <strong style="color:var(--text-primary)">${v}</strong>
                </div>`).join('')}
            </div>
          </div>
        </div>

        <!-- Pending Jobs -->
        <div class="card">
          <div class="card-header"><div class="card-title">⏳ Pending Action</div></div>
          ${pending === 0 ? `<div style="text-align:center;padding:32px;color:var(--text-muted);font-size:.875rem">✅ No pending jobs right now</div>` :
            allJobs.filter(c=>c.status==='assigned').slice(0,3).map(c => {
              const student = DB.getUserById(c.studentId);
              return `
                <div onclick="openJobActions('${c.id}')" style="display:flex;gap:12px;align-items:center;padding:12px;border-radius:var(--radius-sm);border:1px solid rgba(245,158,11,.3);background:rgba(245,158,11,.05);cursor:pointer;margin-bottom:8px">
                  <div style="font-size:1.5rem">${getCategoryIcon(c.category)}</div>
                  <div style="flex:1;min-width:0">
                    <div style="font-size:.875rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.title}</div>
                    <div style="font-size:.7rem;color:var(--text-muted)">${c.ticketId} · ${student?.name} · Room ${c.roomNumber}</div>
                  </div>
                  ${priorityBadge(c.priority)}
                </div>`;
            }).join('')}
          ${pending > 3 ? `<button class="btn btn-secondary btn-sm" onclick="Router.navigate('provider-jobs')" style="width:100%;justify-content:center">View all ${pending} pending →</button>` : ''}
        </div>
      </div>

      <!-- Job History chart -->
      <div class="card">
        <div class="card-header"><div class="card-title">Job Status Breakdown</div></div>
        <div class="chart-container" style="height:180px"><canvas id="prov-chart"></canvas></div>
      </div>
    `);

    setTimeout(() => {
      const ctx = document.getElementById('prov-chart')?.getContext('2d');
      if (ctx) {
        new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Assigned','In Progress','Completed','Rejected'],
            datasets: [{
              data: [
                allJobs.filter(c=>c.status==='assigned').length,
                allJobs.filter(c=>c.status==='in_progress').length,
                allJobs.filter(c=>['completed','closed'].includes(c.status)).length,
                allJobs.filter(c=>c.status==='rejected').length,
              ],
              backgroundColor: ['#f59e0b','#06b6d4','#10b981','#ef4444'], borderRadius: 6
            }]
          },
          options: { responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{x:{ticks:{color:'#94a3b8'},grid:{display:false}},y:{ticks:{color:'#94a3b8',stepSize:1},grid:{color:'rgba(255,255,255,0.05)'}}} }
        });
      }
    }, 100);
  });
}

function getCategoryIcon(cat) {
  const icons = { 'Plumbing':'🔧', 'Electrical':'⚡', 'Computer Repair':'💻', 'Air Conditioner Repair':'❄️', 'Carpentry':'🪵', 'Housekeeping':'🧹', 'Internet/Wi-Fi Support':'📶', 'Water Supply Issues':'💧', 'Other Maintenance Services':'🛠️' };
  return icons[cat] || '🔧';
}

// ── Provider Jobs ──────────────────────────────────────────
function renderProviderJobs() {
  Auth.guard(['provider'], () => {
    const user = Auth.current();
    let jobs = DB.complaints.filter(c => c.assignedTo === user.id);
    let filterTab = 'assigned';

    function renderJobs() {
      const container = document.getElementById('jobs-container');
      if (!container) return;
      const filtered = jobs.filter(c => {
        if (filterTab === 'active') return ['assigned','in_progress'].includes(c.status);
        if (filterTab === 'completed') return ['completed','closed'].includes(c.status);
        return c.status === filterTab;
      });
      if (filtered.length === 0) {
        container.innerHTML = `<div class="empty-state"><div class="empty-icon">📭</div><h3>No jobs in this category</h3><p>Check other tabs or wait for new assignments</p></div>`;
        return;
      }
      container.innerHTML = filtered.map(c => {
        const student = DB.getUserById(c.studentId);
        return `
          <div class="complaint-card priority-${c.priority}" onclick="openJobActions('${c.id}')">
            <div class="complaint-card-header">
              <div>
                <div class="complaint-ticket">${c.ticketId}</div>
                <div class="complaint-title">${c.title}</div>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">
                ${statusBadge(c.status)}
                ${priorityBadge(c.priority)}
              </div>
            </div>
            <div class="complaint-desc">${c.description}</div>
            <div class="complaint-meta">
              <div class="meta-item">${getCategoryIcon(c.category)} ${c.category}</div>
              <div class="meta-item">🏠 Room ${c.roomNumber}</div>
              <div class="meta-item">👤 ${student?.name||'—'}</div>
              <div class="meta-item" style="margin-left:auto">📅 ${fmtDate(c.createdAt)}</div>
            </div>
            <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
              ${c.status === 'assigned' ? `
                <button class="btn btn-success btn-sm" onclick="event.stopPropagation();acceptJob('${c.id}')">✓ Accept & Start</button>
                <button class="btn btn-danger btn-sm" onclick="event.stopPropagation();rejectJob('${c.id}')">✕ Cannot Take</button>` : ''}
              ${c.status === 'in_progress' ? `
                <button class="btn btn-primary btn-sm" onclick="event.stopPropagation();openCompleteJobModal('${c.id}')">✓ Mark Complete</button>` : ''}
            </div>
          </div>`;
      }).join('');
    }

    renderLayout('provider', 'provider-jobs', 'Assigned Jobs', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>My Assigned Jobs</h1>
          <p>${jobs.length} total jobs assigned to you</p>
        </div>
      </div>
      <div class="tabs">
        ${[
          {id:'assigned',label:'⏳ Pending',count: jobs.filter(c=>c.status==='assigned').length},
          {id:'in_progress',label:'🔧 In Progress',count: jobs.filter(c=>c.status==='in_progress').length},
          {id:'completed',label:'✅ Completed',count: jobs.filter(c=>['completed','closed'].includes(c.status)).length},
        ].map(t=>`<div class="tab ${t.id===filterTab?'active':''}" onclick="switchJobTab('${t.id}')">${t.label} ${t.count>0?`<span class="nav-badge" style="position:relative;top:0;right:0;margin-left:4px;background:var(--accent)">${t.count}</span>`:''}</div>`).join('')}
      </div>
      <div id="jobs-container" class="grid-auto"></div>
    `);

    renderJobs();
    window.switchJobTab = function(tab) {
      filterTab = tab;
      document.querySelectorAll('.tab').forEach(t => {
        t.classList.toggle('active', t.textContent.includes(tab === 'assigned' ? '⏳' : tab === 'in_progress' ? '🔧' : '✅'));
      });
      renderJobs();
    };
  });
}

window.openJobActions = function(id) { openComplaintDetail(id); };

window.acceptJob = function(id) {
  const c = DB.getComplaintById(id);
  if (!c) return;
  c.status = 'in_progress';
  c.updatedAt = new Date().toISOString();
  c.timeline.push({ status:'in_progress', note:'Service provider accepted and started work', timestamp:new Date().toISOString() });
  DB.notifications.push({ id:'n'+Date.now(), userId:c.studentId, message:`Work has started on your complaint <strong>${c.ticketId}</strong>`, type:'update', refId:c.id, isRead:false, createdAt:new Date().toISOString() });
  showToast('Job accepted! Status updated to In Progress', 'success');
  renderProviderJobs();
};

window.rejectJob = function(id) {
  const c = DB.getComplaintById(id);
  if (!c) return;
  c.status = 'verified'; // back to verified for re-assignment
  c.assignedTo = null;
  c.updatedAt = new Date().toISOString();
  c.timeline.push({ status:'verified', note:'Provider unable to take job. Returned for re-assignment.', timestamp:new Date().toISOString() });
  showToast('Job returned for re-assignment', 'info');
  renderProviderJobs();
};

window.openCompleteJobModal = function(id) {
  const c = DB.getComplaintById(id);
  if (!c) return;
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'complete-modal';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <div>
          <h3>Mark Job as Completed</h3>
          <p style="font-size:.8rem;margin-top:4px">${c.ticketId}: ${c.title}</p>
        </div>
        <button class="modal-close" onclick="document.getElementById('complete-modal').remove()">✕</button>
      </div>
      <div class="form-group">
        <label class="form-label">Completion Note *</label>
        <textarea id="completion-note" class="form-control" rows="3" placeholder="Describe what was done to fix the issue..." required></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Upload Proof (Optional)</label>
        <div class="upload-zone" onclick="document.getElementById('proof-upload').click()" style="padding:20px">
          <div style="font-size:1.5rem">📸</div>
          <p style="font-size:.8rem">Upload completion photos</p>
        </div>
        <input type="file" id="proof-upload" accept="image/*" multiple style="display:none" onchange="handleProofUpload(event,'${id}')" />
        <div id="proof-previews" class="upload-previews"></div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="document.getElementById('complete-modal').remove()">Cancel</button>
        <button class="btn btn-success" onclick="confirmComplete('${id}')">✓ Confirm Completion</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  window.handleProofUpload = function(e, cId) {
    const preview = document.getElementById('proof-previews');
    Array.from(e.target.files).slice(0,3).forEach(file => {
      const reader = new FileReader();
      reader.onload = ev => {
        const img = document.createElement('img');
        img.src = ev.target.result;
        img.style.cssText = 'width:80px;height:80px;object-fit:cover;border-radius:8px;border:1px solid var(--border)';
        preview?.appendChild(img);
        const comp = DB.getComplaintById(cId);
        if (comp) comp.completionImages.push(ev.target.result);
      };
      reader.readAsDataURL(file);
    });
  };
};

window.confirmComplete = function(id) {
  const note = document.getElementById('completion-note')?.value.trim();
  if (!note) { showToast('Please add a completion note', 'warning'); return; }
  const c = DB.getComplaintById(id);
  if (!c) return;
  const provider = DB.getUserById(c.assignedTo);
  c.status = 'completed';
  c.providerNote = note;
  c.resolvedAt = new Date().toISOString();
  c.updatedAt = new Date().toISOString();
  c.timeline.push({ status:'completed', note:`Completed by ${provider?.name}: ${note}`, timestamp:new Date().toISOString() });
  if (provider) provider.completedJobs = (provider.completedJobs || 0) + 1;

  DB.notifications.push({ id:'n'+Date.now(), userId:c.studentId, message:`Your complaint <strong>${c.ticketId}</strong> has been resolved! Please rate the service.`, type:'update', refId:c.id, isRead:false, createdAt:new Date().toISOString() });

  document.getElementById('complete-modal')?.remove();
  showToast('Job marked as completed! ✅', 'success');
  renderProviderJobs();
};

// ── Provider Performance ───────────────────────────────────
function renderProviderPerformance() {
  Auth.guard(['provider'], () => {
    const user = Auth.current();
    const allJobs = DB.complaints.filter(c => c.assignedTo === user.id);
    const completed = allJobs.filter(c => ['completed','closed'].includes(c.status));
    const withFeedback = completed.filter(c => c.feedback);
    const avgRating = withFeedback.length ? (withFeedback.reduce((s,c) => s + c.feedback.rating, 0) / withFeedback.length).toFixed(1) : '—';

    const ratingDist = [1,2,3,4,5].map(r => withFeedback.filter(c => c.feedback.rating === r).length);

    renderLayout('provider', 'provider-performance', 'My Performance', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>My Performance</h1>
          <p>Track your service quality and metrics</p>
        </div>
      </div>

      <div class="stats-grid">
        ${[
          { label:'Total Jobs', value:allJobs.length, icon:'📋', cls:'purple' },
          { label:'Completed', value:completed.length, icon:'✅', cls:'green' },
          { label:'Avg Rating', value:'★ '+avgRating, icon:'⭐', cls:'amber' },
          { label:'Reviews Received', value:withFeedback.length, icon:'💬', cls:'cyan' },
        ].map(s=>`
          <div class="stat-card ${s.cls}">
            <div class="stat-icon ${s.cls}">${s.icon}</div>
            <div class="stat-value">${s.value}</div>
            <div class="stat-label">${s.label}</div>
          </div>`).join('')}
      </div>

      <div class="grid-2">
        <!-- Rating Distribution -->
        <div class="card">
          <div class="card-header"><div class="card-title">Rating Distribution</div></div>
          ${withFeedback.length === 0 ? `<div class="empty-state"><div class="empty-icon">⭐</div><h3>No ratings yet</h3><p>Complete jobs to receive feedback</p></div>` :
            [5,4,3,2,1].map(r => {
              const cnt = ratingDist[r-1];
              const pct = withFeedback.length ? Math.round((cnt/withFeedback.length)*100) : 0;
              return `
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
                  <span style="font-size:.8rem;width:16px;color:var(--accent-3)">★${r}</span>
                  <div class="progress-bar" style="flex:1">
                    <div class="progress-fill" style="width:${pct}%;background:var(--accent-3)"></div>
                  </div>
                  <span style="font-size:.8rem;color:var(--text-muted);width:32px;text-align:right">${cnt}</span>
                </div>`;
            }).join('')}
          ${withFeedback.length > 0 ? `
            <div style="text-align:center;margin-top:16px">
              <div style="font-size:3rem;font-weight:800;color:var(--accent-3)">${avgRating}</div>
              <div class="stars" style="justify-content:center;pointer-events:none;margin:4px 0">
                ${Array.from({length:5},(_,i)=>`<span class="star ${i<Math.round(parseFloat(avgRating))?'active':''}">★</span>`).join('')}
              </div>
              <div style="font-size:.8rem;color:var(--text-muted)">${withFeedback.length} reviews</div>
            </div>` : ''}
        </div>

        <!-- Recent Reviews -->
        <div class="card">
          <div class="card-header"><div class="card-title">Recent Reviews</div></div>
          ${withFeedback.length === 0 ? `<div class="empty-state"><div class="empty-icon">💬</div><h3>No reviews yet</h3></div>` :
            withFeedback.slice(-4).reverse().map(c => {
              const student = DB.getUserById(c.studentId);
              return `
                <div style="padding:14px 0;border-bottom:1px solid var(--border)">
                  <div style="display:flex;justify-content:space-between;margin-bottom:6px">
                    <div style="display:flex;align-items:center;gap:8px">
                      ${avatarHTML(student?.name||'?','sm')}
                      <span style="font-size:.8rem;font-weight:600">${student?.name||'Student'}</span>
                    </div>
                    <div class="stars" style="pointer-events:none;gap:2px">
                      ${Array.from({length:5},(_,i)=>`<span class="star ${i<c.feedback.rating?'active':''}" style="font-size:.9rem">★</span>`).join('')}
                    </div>
                  </div>
                  <p style="font-size:.8rem;color:var(--text-secondary);margin-bottom:4px">"${c.feedback.comment}"</p>
                  <div style="font-size:.7rem;color:var(--text-muted)">${c.ticketId} · ${fmtDate(c.feedback.createdAt)}</div>
                </div>`;
            }).join('')}
        </div>
      </div>
    `);
  });
}
