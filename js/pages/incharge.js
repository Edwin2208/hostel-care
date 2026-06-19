// ============================================================
// HOSTEL IN-CHARGE PORTAL
// ============================================================

// ── In-Charge Dashboard ────────────────────────────────────
function renderInchargeDashboard() {
  Auth.guard(['incharge'], () => {
    const user = Auth.current();
    const complaints = DB.complaints;
    const stats = DB.getAnalytics();
    const hostel = DB.getHostelById(user.hostelId);
    const pending = complaints.filter(c => c.status === 'submitted').length;
    const inProgress = complaints.filter(c => c.status === 'in_progress').length;

    renderLayout('incharge', 'incharge-dashboard', 'In-Charge Dashboard', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>Hostel In-Charge Dashboard</h1>
          <p>${hostel?.name || 'Hostel'} · ${new Date().toLocaleDateString('en-IN', {weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
        </div>
        <button class="btn btn-primary" onclick="Router.navigate('incharge-complaints')">
          View All Complaints
          ${pending > 0 ? `<span class="nav-badge" style="position:relative;top:0;right:0;margin-left:4px">${pending} new</span>` : ''}
        </button>
      </div>

      <div class="stats-grid">
        ${[
          { label: 'Total Complaints', value: stats.total, icon: '📋', cls: 'purple', sub: 'All time' },
          { label: 'Awaiting Review', value: pending, icon: '⏰', cls: 'amber', sub: 'Need verification' },
          { label: 'In Progress', value: inProgress, icon: '🔧', cls: 'cyan', sub: 'Being resolved' },
          { label: 'Resolved Today', value: complaints.filter(c=>c.resolvedAt && new Date(c.resolvedAt).toDateString()===new Date().toDateString()).length, icon: '✅', cls: 'green', sub: 'Completed today' },
          { label: 'Resolution Rate', value: stats.resolutionRate + '%', icon: '📈', cls: 'purple', sub: 'Overall' },
          { label: 'Avg Resolution', value: stats.avgResolutionHours + 'h', icon: '⚡', cls: 'cyan', sub: 'Average time' },
        ].map(s => `
          <div class="stat-card ${s.cls}">
            <div class="stat-icon ${s.cls}">${s.icon}</div>
            <div class="stat-value">${s.value}</div>
            <div class="stat-label">${s.label}</div>
            <div class="stat-change" style="color:var(--text-muted)">${s.sub}</div>
          </div>`).join('')}
      </div>

      <!-- Charts row -->
      <div class="grid-2" style="margin-bottom:24px">
        <div class="card">
          <div class="card-header"><div class="card-title">Complaints by Category</div></div>
          <div class="chart-container"><canvas id="category-chart"></canvas></div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Status Distribution</div></div>
          <div class="chart-container"><canvas id="status-chart"></canvas></div>
        </div>
      </div>

      <!-- Priority breakdown + Pending Actions -->
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><div class="card-title">Priority Breakdown</div></div>
          ${DB.PRIORITIES.map(p => {
            const cnt = stats.byPriority[p] || 0;
            const pct = stats.total ? Math.round((cnt/stats.total)*100) : 0;
            const colors = { emergency:'var(--danger)', high:'var(--warning)', medium:'var(--accent)', low:'var(--success)' };
            return `
              <div style="margin-bottom:14px">
                <div style="display:flex;justify-content:space-between;margin-bottom:6px">
                  <span style="font-size:.8rem;color:var(--text-secondary);text-transform:capitalize">${p}</span>
                  <span style="font-size:.8rem;font-weight:600">${cnt} (${pct}%)</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width:${pct}%;background:${colors[p]}"></div>
                </div>
              </div>`;
          }).join('')}
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">🚨 Urgent Actions</div></div>
          ${(() => {
            const urgent = complaints.filter(c => ['submitted','verified'].includes(c.status) && ['high','emergency'].includes(c.priority));
            if (urgent.length === 0) return `<div style="text-align:center;padding:24px;color:var(--text-muted);font-size:.875rem">✅ No urgent items pending</div>`;
            return urgent.slice(0,4).map(c => {
              const student = DB.getUserById(c.studentId);
              return `
                <div onclick="openComplaintDetail('${c.id}')" style="display:flex;gap:12px;align-items:center;padding:12px;border-radius:var(--radius-sm);border:1px solid ${c.priority==='emergency'?'rgba(239,68,68,.3)':'rgba(245,158,11,.3)'};cursor:pointer;background:${c.priority==='emergency'?'rgba(239,68,68,.05)':'rgba(245,158,11,.05)'};margin-bottom:8px">
                  <div style="font-size:1.2rem">${c.priority==='emergency'?'🚨':'🔴'}</div>
                  <div style="flex:1;min-width:0">
                    <div style="font-size:.8rem;font-weight:600;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.title}</div>
                    <div style="font-size:.7rem;color:var(--text-muted)">${c.ticketId} · ${student?.name} · Room ${c.roomNumber}</div>
                  </div>
                  ${statusBadge(c.status)}
                </div>`;
            }).join('');
          })()}
          ${complaints.filter(c => ['submitted','verified'].includes(c.status) && ['high','emergency'].includes(c.priority)).length > 4 ? `<button class="btn btn-secondary btn-sm" onclick="Router.navigate('incharge-complaints')" style="width:100%;justify-content:center;margin-top:4px">View all urgent →</button>` : ''}
        </div>
      </div>
    `);

    // Charts
    const catCtx = document.getElementById('category-chart')?.getContext('2d');
    if (catCtx) {
      const cats = DB.SERVICE_CATEGORIES.filter(c => stats.byCategory[c] > 0);
      new Chart(catCtx, {
        type: 'bar',
        data: {
          labels: cats.map(c => c.length > 14 ? c.slice(0,14)+'…' : c),
          datasets: [{ data: cats.map(c => stats.byCategory[c]), backgroundColor: 'rgba(99,102,241,0.6)', borderColor: 'rgba(99,102,241,1)', borderWidth: 1, borderRadius: 4 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#94a3b8', font:{size:10} }, grid: { display: false } }, y: { ticks: { color: '#94a3b8', stepSize: 1 }, grid: { color: 'rgba(255,255,255,0.05)' } } } }
      });
    }

    const statCtx = document.getElementById('status-chart')?.getContext('2d');
    if (statCtx) {
      const labels = ['Submitted','Verified','Assigned','In Progress','Completed','Rejected'];
      const keys = ['submitted','verified','assigned','in_progress','completed','rejected'];
      new Chart(statCtx, {
        type: 'pie',
        data: {
          labels,
          datasets: [{ data: keys.map(k => stats.byStatus[k]||0), backgroundColor: ['#6366f1','#06b6d4','#f59e0b','#fbbf24','#10b981','#ef4444'], borderWidth: 0 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color:'#94a3b8', font:{size:11}, padding:8, boxWidth:12 } } } }
      });
    }
  });
}

// ── All Complaints (In-Charge) ─────────────────────────────
function renderInchargeComplaints() {
  Auth.guard(['incharge'], () => {
    let allComplaints = [...DB.complaints];
    let filterStatus = 'all';
    let filterPriority = 'all';
    let searchQ = '';

    function filtered() {
      return allComplaints.filter(c => {
        const ms = filterStatus === 'all' || c.status === filterStatus;
        const mp = filterPriority === 'all' || c.priority === filterPriority;
        const mq = !searchQ || c.title.toLowerCase().includes(searchQ) || c.ticketId.toLowerCase().includes(searchQ) || c.roomNumber.toLowerCase().includes(searchQ);
        return ms && mp && mq;
      });
    }

    function renderTable() {
      const tbody = document.getElementById('complaints-tbody');
      if (!tbody) return;
      const items = filtered();
      if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--text-muted)">No complaints match your filters</td></tr>`;
        return;
      }
      tbody.innerHTML = items.map(c => {
        const student = DB.getUserById(c.studentId);
        const provider = c.assignedTo ? DB.getUserById(c.assignedTo) : null;
        return `
          <tr onclick="openInchargeComplaintActions('${c.id}')" style="cursor:pointer">
            <td><strong>${c.ticketId}</strong></td>
            <td><strong>${c.title}</strong><br><span style="font-size:.75rem;color:var(--text-muted)">${c.category}</span></td>
            <td>${student?.name || '—'}<br><span style="font-size:.75rem;color:var(--text-muted)">Room ${c.roomNumber}</span></td>
            <td>${statusBadge(c.status)}</td>
            <td>${priorityBadge(c.priority)}</td>
            <td style="font-size:.8rem">${provider ? provider.name : '<span style="color:var(--text-muted)">Unassigned</span>'}</td>
            <td style="font-size:.8rem;color:var(--text-muted)">${fmtDate(c.createdAt)}</td>
            <td>
              <div style="display:flex;gap:6px">
                ${c.status === 'submitted' ? `<button class="btn btn-sm btn-success" onclick="event.stopPropagation();quickVerify('${c.id}')">Verify</button>` : ''}
                ${c.status === 'verified' && !c.assignedTo ? `<button class="btn btn-sm btn-primary" onclick="event.stopPropagation();openAssignModal('${c.id}')">Assign</button>` : ''}
              </div>
            </td>
          </tr>`;
      }).join('');
    }

    renderLayout('incharge', 'incharge-complaints', 'All Complaints', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>All Complaints</h1>
          <p>${allComplaints.length} total · ${allComplaints.filter(c=>c.status==='submitted').length} pending review</p>
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-wrap" style="flex:1;min-width:200px">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input class="search-input" type="text" placeholder="Search ticket, title, room..." oninput="handleICSearch(this.value)" />
        </div>
        <select class="form-control" style="width:auto" onchange="handleICStatus(this.value)">
          <option value="all">All Status</option>
          ${DB.STATUSES.map(s=>`<option value="${s}">${s.replace('_',' ').replace(/\b\w/g,l=>l.toUpperCase())}</option>`).join('')}
        </select>
        <select class="form-control" style="width:auto" onchange="handleICPriority(this.value)">
          <option value="all">All Priority</option>
          ${DB.PRIORITIES.map(p=>`<option value="${p}">${p.charAt(0).toUpperCase()+p.slice(1)}</option>`).join('')}
        </select>
      </div>

      <div class="card" style="padding:0;overflow:hidden">
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Ticket</th><th>Issue</th><th>Student</th><th>Status</th><th>Priority</th><th>Provider</th><th>Date</th><th>Actions</th>
              </tr>
            </thead>
            <tbody id="complaints-tbody"></tbody>
          </table>
        </div>
      </div>
    `);

    renderTable();
    window.handleICSearch = v => { searchQ = v.toLowerCase(); renderTable(); };
    window.handleICStatus = v => { filterStatus = v; renderTable(); };
    window.handleICPriority = v => { filterPriority = v; renderTable(); };
  });
}

window.quickVerify = function(id) {
  const c = DB.getComplaintById(id);
  if (!c) return;
  c.status = 'verified';
  c.updatedAt = new Date().toISOString();
  c.timeline.push({ status: 'verified', note: 'Verified by Hostel In-Charge', timestamp: new Date().toISOString() });
  // Notify student
  DB.notifications.push({ id:'n'+Date.now(), userId: c.studentId, message: `Your complaint <strong>${c.ticketId}</strong> has been verified!`, type:'update', refId:c.id, isRead:false, createdAt:new Date().toISOString() });
  showToast('Complaint verified successfully', 'success');
  renderInchargeComplaints();
};

window.openAssignModal = function(complaintId) {
  const c = DB.getComplaintById(complaintId);
  if (!c) return;
  const providers = DB.getProviders();
  const relevant = DB.getProvidersByCategory(c.category);

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'assign-modal-overlay';
  overlay.innerHTML = `
    <div class="modal modal-lg">
      <div class="modal-header">
        <div>
          <h3>Assign Service Provider</h3>
          <p style="font-size:.8rem;margin-top:4px">Ticket: ${c.ticketId} · ${c.title}</p>
        </div>
        <button class="modal-close" onclick="document.getElementById('assign-modal-overlay').remove()">✕</button>
      </div>

      ${relevant.length > 0 ? `<div style="margin-bottom:16px;padding:10px 14px;background:rgba(16,185,129,.08);border:1px solid rgba(16,185,129,.2);border-radius:8px;font-size:.8rem;color:var(--success)">
        ✨ ${relevant.length} provider(s) specialise in <strong>${c.category}</strong>
      </div>` : ''}

      <div class="form-group">
        <label class="form-label">In-Charge Note (Optional)</label>
        <textarea id="incharge-note" class="form-control" rows="2" placeholder="Add notes for the service provider..." style="min-height:60px"></textarea>
      </div>

      <div style="margin-bottom:16px">
        <div class="form-label" style="margin-bottom:10px">Select Provider</div>
        <div style="display:flex;flex-direction:column;gap:8px" id="provider-list">
          ${providers.map(p => {
            const isRelevant = p.specializations.includes(c.category);
            return `
              <label style="display:flex;gap:14px;align-items:center;padding:14px;border-radius:var(--radius);border:1px solid ${isRelevant?'rgba(99,102,241,.3)':'var(--border)'};cursor:pointer;background:${isRelevant?'rgba(99,102,241,.06)':'var(--bg-glass)'};transition:all .2s" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='${isRelevant?'rgba(99,102,241,.3)':'var(--border)'}'">
                <input type="radio" name="provider-select" value="${p.id}" style="accent-color:var(--accent)" />
                ${avatarHTML(p.name)}
                <div style="flex:1">
                  <div style="font-size:.875rem;font-weight:600;color:var(--text-primary)">${p.name} ${isRelevant ? '<span style="font-size:.7rem;color:var(--accent-light);background:rgba(99,102,241,.15);padding:2px 6px;border-radius:99px">Specialist</span>' : ''}</div>
                  <div style="font-size:.75rem;color:var(--text-muted)">${p.specializations.join(' · ')}</div>
                </div>
                <div style="text-align:right">
                  <div style="font-size:.875rem;font-weight:700;color:var(--accent-3)">★ ${p.rating}</div>
                  <div style="font-size:.7rem;color:var(--text-muted)">${p.completedJobs} jobs</div>
                </div>
              </label>`;
          }).join('')}
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="document.getElementById('assign-modal-overlay').remove()">Cancel</button>
        <button class="btn btn-danger btn-sm" onclick="rejectComplaint('${c.id}')">Reject Complaint</button>
        <button class="btn btn-primary" onclick="confirmAssign('${c.id}')">Assign Provider</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
};

window.openInchargeComplaintActions = function(id) {
  const c = DB.getComplaintById(id);
  if (!c) return;
  openComplaintDetail(id);
  // If can assign, also show assign button
  if (c.status === 'verified' && !c.assignedTo) {
    setTimeout(() => {
      const detailOverlay = document.getElementById('complaint-detail-overlay');
      if (detailOverlay) {
        const footer = document.createElement('div');
        footer.style.cssText = 'margin-top:16px;padding-top:16px;border-top:1px solid var(--border);display:flex;gap:10px;flex-wrap:wrap';
        footer.innerHTML = `
          <button class="btn btn-primary" onclick="document.getElementById('complaint-detail-overlay').remove();openAssignModal('${id}')">Assign Provider</button>
          <button class="btn btn-danger" onclick="document.getElementById('complaint-detail-overlay').remove();rejectComplaint('${id}')">Reject</button>`;
        detailOverlay.querySelector('.modal')?.appendChild(footer);
      }
    }, 50);
  }
};

window.confirmAssign = function(complaintId) {
  const selected = document.querySelector('input[name="provider-select"]:checked');
  if (!selected) { showToast('Please select a provider', 'warning'); return; }
  const providerId = selected.value;
  const c = DB.getComplaintById(complaintId);
  const provider = DB.getUserById(providerId);
  const note = document.getElementById('incharge-note').value.trim();

  c.status = 'assigned';
  c.assignedTo = providerId;
  c.inchargeNote = note;
  c.updatedAt = new Date().toISOString();
  c.timeline.push({ status:'assigned', note:`Assigned to ${provider.name}${note?' — '+note:''}`, timestamp:new Date().toISOString() });

  // Notify provider and student
  DB.notifications.push({ id:'n'+Date.now(), userId:providerId, message:`New job assigned: <strong>${c.ticketId}</strong> — ${c.title}`, type:'assignment', refId:c.id, isRead:false, createdAt:new Date().toISOString() });
  DB.notifications.push({ id:'n'+(Date.now()+1), userId:c.studentId, message:`Your complaint <strong>${c.ticketId}</strong> has been assigned to ${provider.name}`, type:'update', refId:c.id, isRead:false, createdAt:new Date().toISOString() });

  document.getElementById('assign-modal-overlay')?.remove();
  showToast(`Assigned to ${provider.name}!`, 'success');
  renderInchargeComplaints();
};

window.rejectComplaint = function(id) {
  const c = DB.getComplaintById(id);
  if (!c) return;
  c.status = 'rejected';
  c.updatedAt = new Date().toISOString();
  c.timeline.push({ status:'rejected', note:'Complaint rejected by In-Charge', timestamp:new Date().toISOString() });
  DB.notifications.push({ id:'n'+Date.now(), userId:c.studentId, message:`Your complaint <strong>${c.ticketId}</strong> has been rejected`, type:'update', refId:c.id, isRead:false, createdAt:new Date().toISOString() });
  document.getElementById('assign-modal-overlay')?.remove();
  document.getElementById('complaint-detail-overlay')?.remove();
  showToast('Complaint rejected', 'info');
  renderInchargeComplaints();
};

// ── In-Charge Reports ─────────────────────────────────────
function renderInchargeReports() {
  Auth.guard(['incharge'], () => {
    const stats = DB.getAnalytics();
    const providers = DB.getProviders();

    renderLayout('incharge', 'incharge-reports', 'Reports & Analytics', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>Reports & Analytics</h1>
          <p>Overview of maintenance operations</p>
        </div>
      </div>

      <div class="stats-grid" style="margin-bottom:24px">
        ${[
          { label:'Total Complaints', value:stats.total, icon:'📋', cls:'purple' },
          { label:'Resolution Rate', value:stats.resolutionRate+'%', icon:'📈', cls:'green' },
          { label:'Avg Resolution Time', value:stats.avgResolutionHours+'h', icon:'⚡', cls:'cyan' },
          { label:'Active Providers', value:providers.length, icon:'👷', cls:'amber' },
        ].map(s=>`
          <div class="stat-card ${s.cls}">
            <div class="stat-icon ${s.cls}">${s.icon}</div>
            <div class="stat-value">${s.value}</div>
            <div class="stat-label">${s.label}</div>
          </div>`).join('')}
      </div>

      <div class="grid-2" style="margin-bottom:24px">
        <div class="card">
          <div class="card-header"><div class="card-title">Complaints by Category</div></div>
          <div class="chart-container tall"><canvas id="rpt-cat-chart"></canvas></div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Status Overview</div></div>
          <div class="chart-container tall"><canvas id="rpt-status-chart"></canvas></div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">Service Provider Performance</div></div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Provider</th><th>Specialization</th><th>Completed Jobs</th><th>Avg Rating</th><th>Active Jobs</th><th>Status</th></tr></thead>
            <tbody>
              ${providers.map(p => {
                const active = DB.complaints.filter(c => c.assignedTo === p.id && !['completed','closed','rejected'].includes(c.status)).length;
                const stars = Math.round(p.rating || 0);
                return `
                  <tr>
                    <td>${avatarHTML(p.name,'sm')} <strong style="margin-left:8px">${p.name}</strong></td>
                    <td style="font-size:.8rem">${p.specializations.slice(0,2).join(', ')}${p.specializations.length>2?'…':''}</td>
                    <td><strong>${p.completedJobs || 0}</strong></td>
                    <td>
                      <div style="display:flex;align-items:center;gap:4px">
                        <span style="color:var(--accent-3)">★</span>
                        <strong>${p.rating || '—'}</strong>
                      </div>
                    </td>
                    <td><span class="badge badge-assigned">${active} active</span></td>
                    <td><span class="badge badge-completed">Active</span></td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `);

    // Charts
    setTimeout(() => {
      const catCtx = document.getElementById('rpt-cat-chart')?.getContext('2d');
      if (catCtx) {
        const cats = DB.SERVICE_CATEGORIES;
        new Chart(catCtx, {
          type: 'bar',
          data: { labels: cats.map(c=>c.length>16?c.slice(0,16)+'…':c), datasets: [{ label:'Complaints', data: cats.map(c=>stats.byCategory[c]||0), backgroundColor:'rgba(99,102,241,0.7)', borderRadius:4 }] },
          options: { responsive:true, maintainAspectRatio:false, indexAxis:'y', plugins:{legend:{display:false}}, scales:{ x:{ticks:{color:'#94a3b8'}, grid:{color:'rgba(255,255,255,0.05)'}}, y:{ticks:{color:'#94a3b8',font:{size:11}},grid:{display:false}} } }
        });
      }
      const stCtx = document.getElementById('rpt-status-chart')?.getContext('2d');
      if (stCtx) {
        new Chart(stCtx, {
          type: 'doughnut',
          data: { labels:['Submitted','Verified','Assigned','In Progress','Completed','Rejected','Closed'], datasets:[{ data:['submitted','verified','assigned','in_progress','completed','rejected','closed'].map(k=>stats.byStatus[k]||0), backgroundColor:['#6366f1','#06b6d4','#f59e0b','#fbbf24','#10b981','#ef4444','#475569'], borderWidth:0 }] },
          options: { responsive:true, maintainAspectRatio:false, cutout:'60%', plugins:{legend:{position:'right',labels:{color:'#94a3b8',font:{size:11},padding:8,boxWidth:12}}} }
        });
      }
    }, 100);
  });
}
