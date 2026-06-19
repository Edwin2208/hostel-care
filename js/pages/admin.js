// ============================================================
// ADMIN PORTAL
// ============================================================

// ── Admin Dashboard ────────────────────────────────────────
function renderAdminDashboard() {
  Auth.guard(['admin'], () => {
    const stats = DB.getAnalytics();
    const totalUsers = DB.users.filter(u => u.isActive).length;
    const students = DB.users.filter(u => u.role === 'student').length;
    const providers = DB.users.filter(u => u.role === 'provider').length;

    renderLayout('admin', 'admin-dashboard', 'Admin Dashboard', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>System Administration</h1>
          <p>Full system overview and management</p>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-secondary" onclick="Router.navigate('admin-users')">Manage Users</button>
          <button class="btn btn-primary" onclick="Router.navigate('admin-reports')">View Reports</button>
        </div>
      </div>

      <!-- System Stats -->
      <div class="stats-grid">
        ${[
          { label:'Total Complaints', value:stats.total, icon:'📋', cls:'purple' },
          { label:'Total Users', value:totalUsers, icon:'👥', cls:'cyan' },
          { label:'Students', value:students, icon:'🎓', cls:'amber' },
          { label:'Service Providers', value:providers, icon:'🔧', cls:'green' },
          { label:'Hostels', value:DB.hostels.length, icon:'🏛', cls:'purple' },
          { label:'Resolution Rate', value:stats.resolutionRate+'%', icon:'📈', cls:'green' },
        ].map(s=>`
          <div class="stat-card ${s.cls}">
            <div class="stat-icon ${s.cls}">${s.icon}</div>
            <div class="stat-value">${s.value}</div>
            <div class="stat-label">${s.label}</div>
          </div>`).join('')}
      </div>

      <!-- Charts -->
      <div class="grid-2" style="margin-bottom:24px">
        <div class="card">
          <div class="card-header"><div class="card-title">Complaints by Status</div></div>
          <div class="chart-container"><canvas id="admin-status-chart"></canvas></div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Complaints by Priority</div></div>
          <div class="chart-container"><canvas id="admin-priority-chart"></canvas></div>
        </div>
      </div>

      <!-- User distribution + Recent Activity -->
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><div class="card-title">User Role Distribution</div></div>
          <div class="chart-container" style="height:200px"><canvas id="admin-users-chart"></canvas></div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Recent System Activity</div></div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${DB.complaints.slice(0,5).map(c => {
              const student = DB.getUserById(c.studentId);
              return `
                <div style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:8px;background:var(--bg-glass)">
                  <div style="font-size:1.2rem">${getCategoryIconAdmin(c.category)}</div>
                  <div style="flex:1;min-width:0">
                    <div style="font-size:.8rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.title}</div>
                    <div style="font-size:.7rem;color:var(--text-muted)">${c.ticketId} · ${student?.name}</div>
                  </div>
                  ${statusBadge(c.status)}
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>
    `);

    setTimeout(() => {
      const sCtx = document.getElementById('admin-status-chart')?.getContext('2d');
      if (sCtx) {
        new Chart(sCtx, {
          type: 'bar',
          data: { labels:['Submitted','Verified','Assigned','In Progress','Completed','Rejected'], datasets:[{ data:['submitted','verified','assigned','in_progress','completed','rejected'].map(k=>stats.byStatus[k]||0), backgroundColor:['#6366f1','#06b6d4','#f59e0b','#fbbf24','#10b981','#ef4444'], borderRadius:4 }] },
          options: { responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{x:{ticks:{color:'#94a3b8',font:{size:10}},grid:{display:false}},y:{ticks:{color:'#94a3b8',stepSize:1},grid:{color:'rgba(255,255,255,0.05)'}}} }
        });
      }
      const pCtx = document.getElementById('admin-priority-chart')?.getContext('2d');
      if (pCtx) {
        new Chart(pCtx, {
          type: 'doughnut',
          data: { labels:['Low','Medium','High','Emergency'], datasets:[{ data:['low','medium','high','emergency'].map(k=>stats.byPriority[k]||0), backgroundColor:['#10b981','#6366f1','#f59e0b','#ef4444'], borderWidth:0 }] },
          options: { responsive:true, maintainAspectRatio:false, cutout:'60%', plugins:{legend:{position:'right',labels:{color:'#94a3b8',font:{size:11},padding:8,boxWidth:12}}} }
        });
      }
      const uCtx = document.getElementById('admin-users-chart')?.getContext('2d');
      if (uCtx) {
        new Chart(uCtx, {
          type: 'pie',
          data: { labels:['Students','In-Charges','Providers','Admins'], datasets:[{ data:[students, DB.users.filter(u=>u.role==='incharge').length, providers, DB.users.filter(u=>u.role==='admin').length], backgroundColor:['#6366f1','#06b6d4','#f59e0b','#10b981'], borderWidth:0 }] },
          options: { responsive:true, maintainAspectRatio:false, plugins:{legend:{position:'right',labels:{color:'#94a3b8',font:{size:11},padding:8,boxWidth:12}}} }
        });
      }
    }, 100);
  });
}

function getCategoryIconAdmin(cat) {
  const icons = {'Plumbing':'🔧','Electrical':'⚡','Computer Repair':'💻','Air Conditioner Repair':'❄️','Carpentry':'🪵','Housekeeping':'🧹','Internet/Wi-Fi Support':'📶','Water Supply Issues':'💧','Other Maintenance Services':'🛠️'};
  return icons[cat]||'🔧';
}

// ── Manage Users ───────────────────────────────────────────
function renderAdminUsers() {
  Auth.guard(['admin'], () => {
    let filterRole = 'all';
    let searchQ = '';

    function filtered() {
      return DB.users.filter(u => {
        const mr = filterRole === 'all' || u.role === filterRole;
        const ms = !searchQ || u.name.toLowerCase().includes(searchQ) || u.email.toLowerCase().includes(searchQ);
        return mr && ms;
      });
    }

    function renderTable() {
      const tbody = document.getElementById('users-tbody');
      if (!tbody) return;
      const items = filtered();
      tbody.innerHTML = items.map(u => {
        const roleColors = {student:'var(--accent)',incharge:'var(--accent-2)',provider:'var(--accent-3)',admin:'var(--success)'};
        const roleLabels = {student:'Student',incharge:'In-Charge',provider:'Provider',admin:'Admin'};
        return `
          <tr>
            <td>${avatarHTML(u.name,'sm')} <strong style="margin-left:8px">${u.name}</strong></td>
            <td style="font-size:.8rem;color:var(--text-secondary)">${u.email}</td>
            <td><span class="badge" style="background:rgba(99,102,241,.1);color:${roleColors[u.role]};border:1px solid ${roleColors[u.role]}40">${roleLabels[u.role]}</span></td>
            <td style="font-size:.8rem">${u.phone||'—'}</td>
            <td><span class="badge ${u.isActive?'badge-completed':'badge-rejected'}">${u.isActive?'Active':'Inactive'}</span></td>
            <td style="font-size:.8rem;color:var(--text-muted)">${fmtDate(u.joinedAt)}</td>
            <td>
              <div style="display:flex;gap:6px">
                <button class="btn btn-sm btn-secondary" onclick="openEditUserModal('${u.id}')">Edit</button>
                <button class="btn btn-sm ${u.isActive?'btn-danger':'btn-success'}" onclick="toggleUserStatus('${u.id}')">${u.isActive?'Deactivate':'Activate'}</button>
              </div>
            </td>
          </tr>`;
      }).join('');
    }

    renderLayout('admin', 'admin-users', 'Manage Users', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>Manage Users</h1>
          <p>${DB.users.length} total users in the system</p>
        </div>
        <button class="btn btn-primary" onclick="openAddUserModal()">+ Add User</button>
      </div>
      <div class="filter-bar">
        <div class="search-wrap" style="flex:1">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input class="search-input" type="text" placeholder="Search name or email..." oninput="handleUserSearch(this.value)" />
        </div>
        <select class="form-control" style="width:auto" onchange="handleRoleFilter(this.value)">
          <option value="all">All Roles</option>
          <option value="student">Students</option>
          <option value="incharge">In-Charges</option>
          <option value="provider">Providers</option>
          <option value="admin">Admins</option>
        </select>
      </div>
      <div class="card" style="padding:0;overflow:hidden">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Phone</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody id="users-tbody"></tbody>
          </table>
        </div>
      </div>
    `);

    renderTable();
    window.handleUserSearch = v => { searchQ = v.toLowerCase(); renderTable(); };
    window.handleRoleFilter = v => { filterRole = v; renderTable(); };
  });
}

window.toggleUserStatus = function(userId) {
  const u = DB.users.find(u => u.id === userId);
  if (!u) return;
  if (u.id === Auth.current().id) { showToast("You can't deactivate your own account", 'error'); return; }
  u.isActive = !u.isActive;
  showToast(`${u.name} ${u.isActive ? 'activated' : 'deactivated'}`, u.isActive ? 'success' : 'info');
  renderAdminUsers();
};

window.openAddUserModal = function() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'add-user-modal';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3>Add New User</h3>
        <button class="modal-close" onclick="document.getElementById('add-user-modal').remove()">✕</button>
      </div>
      <form onsubmit="handleAddUser(event)">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Full Name *</label>
            <input type="text" id="new-name" class="form-control" required />
          </div>
          <div class="form-group">
            <label class="form-label">Role *</label>
            <select id="new-role" class="form-control" required onchange="toggleProviderFields()">
              <option value="student">Student</option>
              <option value="incharge">In-Charge</option>
              <option value="provider">Service Provider</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Email *</label>
          <input type="email" id="new-email" class="form-control" required />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Phone</label>
            <input type="tel" id="new-phone" class="form-control" placeholder="+91 XXXXX XXXXX" />
          </div>
          <div class="form-group">
            <label class="form-label">Password *</label>
            <input type="password" id="new-password" class="form-control" value="demo123" required />
          </div>
        </div>
        <div id="provider-fields" style="display:none">
          <div class="form-group">
            <label class="form-label">Specializations</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px;background:var(--bg-glass);border-radius:8px;border:1px solid var(--border)">
              ${DB.SERVICE_CATEGORIES.map(cat => `
                <label style="display:flex;align-items:center;gap:8px;font-size:.8rem;cursor:pointer">
                  <input type="checkbox" name="spec" value="${cat}" style="accent-color:var(--accent)" /> ${cat}
                </label>`).join('')}
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('add-user-modal').remove()">Cancel</button>
          <button type="submit" class="btn btn-primary">Create User</button>
        </div>
      </form>
    </div>`;
  document.body.appendChild(overlay);

  window.toggleProviderFields = function() {
    const role = document.getElementById('new-role').value;
    document.getElementById('provider-fields').style.display = role === 'provider' ? 'block' : 'none';
  };
};

window.handleAddUser = function(e) {
  e.preventDefault();
  const name = document.getElementById('new-name').value.trim();
  const email = document.getElementById('new-email').value.trim();
  const role = document.getElementById('new-role').value;
  const phone = document.getElementById('new-phone').value.trim();
  const password = document.getElementById('new-password').value;
  const specs = role === 'provider' ? Array.from(document.querySelectorAll('input[name="spec"]:checked')).map(i=>i.value) : [];

  if (DB.users.find(u => u.email === email)) { showToast('Email already exists', 'error'); return; }

  const newUser = {
    id: 'u'+Date.now(), name, email, password, role, phone,
    avatar:null, isActive:true,
    joinedAt:new Date().toISOString(),
    ...(role === 'student' ? {hostelId:'h1',roomNumber:''} : {}),
    ...(role === 'provider' ? {specializations:specs, rating:null, completedJobs:0} : {}),
  };
  DB.users.push(newUser);
  document.getElementById('add-user-modal')?.remove();
  showToast(`User "${name}" created successfully!`, 'success');
  renderAdminUsers();
};

window.openEditUserModal = function(userId) {
  const u = DB.users.find(u => u.id === userId);
  if (!u) return;
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'edit-user-modal';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3>Edit User</h3>
        <button class="modal-close" onclick="document.getElementById('edit-user-modal').remove()">✕</button>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Full Name</label>
          <input type="text" id="edit-name" class="form-control" value="${u.name}" />
        </div>
        <div class="form-group">
          <label class="form-label">Phone</label>
          <input type="tel" id="edit-phone" class="form-control" value="${u.phone||''}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Email</label>
        <input type="email" id="edit-email" class="form-control" value="${u.email}" />
      </div>
      <div class="form-group">
        <label class="form-label">Status</label>
        <select id="edit-status" class="form-control">
          <option value="true" ${u.isActive?'selected':''}>Active</option>
          <option value="false" ${!u.isActive?'selected':''}>Inactive</option>
        </select>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="document.getElementById('edit-user-modal').remove()">Cancel</button>
        <button class="btn btn-primary" onclick="saveEditUser('${userId}')">Save Changes</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
};

window.saveEditUser = function(userId) {
  const u = DB.users.find(u => u.id === userId);
  if (!u) return;
  u.name = document.getElementById('edit-name').value.trim() || u.name;
  u.email = document.getElementById('edit-email').value.trim() || u.email;
  u.phone = document.getElementById('edit-phone').value.trim();
  u.isActive = document.getElementById('edit-status').value === 'true';
  document.getElementById('edit-user-modal')?.remove();
  showToast('User updated successfully', 'success');
  renderAdminUsers();
};

// ── Manage Hostels ─────────────────────────────────────────
function renderAdminHostels() {
  Auth.guard(['admin'], () => {
    renderLayout('admin', 'admin-hostels', 'Manage Hostels', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>Manage Hostels</h1>
          <p>${DB.hostels.length} hostels registered</p>
        </div>
        <button class="btn btn-primary" onclick="openAddHostelModal()">+ Add Hostel</button>
      </div>
      <div class="grid-2">
        ${DB.hostels.map(h => {
          const incharge = DB.users.find(u => u.id === h.inchargeId);
          const complaints = DB.complaints.filter(c => c.hostelId === h.id);
          const active = complaints.filter(c => !['completed','closed','rejected'].includes(c.status));
          return `
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px">
                <div>
                  <h3 style="font-size:1.1rem;margin-bottom:4px">${h.name}</h3>
                  <p style="font-size:.8rem;margin:0">📍 ${h.location}</p>
                </div>
                <button class="btn btn-secondary btn-sm" onclick="openEditHostelModal('${h.id}')">Edit</button>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px">
                ${[
                  ['Total Rooms', h.totalRooms],
                  ['Wings/Blocks', h.wings.join(', ')],
                  ['In-Charge', incharge?.name||'<span style="color:var(--danger)">Unassigned</span>'],
                  ['Active Complaints', active.length],
                ].map(([l,v])=>`
                  <div>
                    <div style="font-size:.7rem;color:var(--text-muted);margin-bottom:2px">${l}</div>
                    <div style="font-size:.875rem;font-weight:600">${v}</div>
                  </div>`).join('')}
              </div>
              <div style="border-top:1px solid var(--border);padding-top:12px;display:flex;gap:8px;flex-wrap:wrap">
                <span class="badge badge-completed">${complaints.filter(c=>c.status==='completed').length} resolved</span>
                <span class="badge badge-in_progress">${active.length} active</span>
                <span class="badge badge-submitted">${complaints.filter(c=>c.status==='submitted').length} pending</span>
              </div>
            </div>`;
        }).join('')}
        <div class="card" style="border:2px dashed var(--border);background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;min-height:200px" onclick="openAddHostelModal()">
          <div style="font-size:2rem;margin-bottom:8px">🏛</div>
          <div style="font-weight:600;margin-bottom:4px">Add New Hostel</div>
          <div style="font-size:.8rem;color:var(--text-muted)">Click to register a new hostel</div>
        </div>
      </div>
    `);
  });
}

window.openAddHostelModal = function() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'add-hostel-modal';
  const incharges = DB.users.filter(u => u.role === 'incharge');
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3>Add New Hostel</h3>
        <button class="modal-close" onclick="document.getElementById('add-hostel-modal').remove()">✕</button>
      </div>
      <div class="form-group"><label class="form-label">Hostel Name *</label><input type="text" id="h-name" class="form-control" required /></div>
      <div class="form-group"><label class="form-label">Location *</label><input type="text" id="h-location" class="form-control" placeholder="Campus area, Building" required /></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Total Rooms</label><input type="number" id="h-rooms" class="form-control" value="50" min="1" /></div>
        <div class="form-group"><label class="form-label">Wings/Blocks (comma-separated)</label><input type="text" id="h-wings" class="form-control" placeholder="Block A, Block B" /></div>
      </div>
      <div class="form-group">
        <label class="form-label">Assign In-Charge</label>
        <select id="h-incharge" class="form-control">
          <option value="">None</option>
          ${incharges.map(u=>`<option value="${u.id}">${u.name}</option>`).join('')}
        </select>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="document.getElementById('add-hostel-modal').remove()">Cancel</button>
        <button class="btn btn-primary" onclick="saveNewHostel()">Add Hostel</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
};

window.saveNewHostel = function() {
  const name = document.getElementById('h-name').value.trim();
  const location = document.getElementById('h-location').value.trim();
  const totalRooms = parseInt(document.getElementById('h-rooms').value) || 50;
  const wingsRaw = document.getElementById('h-wings').value.trim();
  const wings = wingsRaw ? wingsRaw.split(',').map(w=>w.trim()).filter(Boolean) : [];
  const inchargeId = document.getElementById('h-incharge').value || null;
  if (!name||!location) { showToast('Name and location are required', 'error'); return; }
  DB.hostels.push({ id:'h'+Date.now(), name, location, inchargeId, totalRooms, wings });
  document.getElementById('add-hostel-modal')?.remove();
  showToast(`Hostel "${name}" added!`, 'success');
  renderAdminHostels();
};

window.openEditHostelModal = function(hId) {
  const h = DB.hostels.find(h=>h.id===hId);
  if (!h) return;
  const incharges = DB.users.filter(u => u.role === 'incharge');
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'edit-hostel-modal';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3>Edit Hostel</h3>
        <button class="modal-close" onclick="document.getElementById('edit-hostel-modal').remove()">✕</button>
      </div>
      <div class="form-group"><label class="form-label">Hostel Name</label><input type="text" id="eh-name" class="form-control" value="${h.name}" /></div>
      <div class="form-group"><label class="form-label">Location</label><input type="text" id="eh-location" class="form-control" value="${h.location}" /></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Total Rooms</label><input type="number" id="eh-rooms" class="form-control" value="${h.totalRooms}" /></div>
        <div class="form-group"><label class="form-label">Wings</label><input type="text" id="eh-wings" class="form-control" value="${h.wings.join(', ')}" /></div>
      </div>
      <div class="form-group">
        <label class="form-label">In-Charge</label>
        <select id="eh-incharge" class="form-control">
          <option value="">None</option>
          ${incharges.map(u=>`<option value="${u.id}" ${u.id===h.inchargeId?'selected':''}>${u.name}</option>`).join('')}
        </select>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="document.getElementById('edit-hostel-modal').remove()">Cancel</button>
        <button class="btn btn-primary" onclick="saveEditHostel('${hId}')">Save Changes</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
};

window.saveEditHostel = function(hId) {
  const h = DB.hostels.find(h=>h.id===hId);
  if (!h) return;
  h.name = document.getElementById('eh-name').value.trim() || h.name;
  h.location = document.getElementById('eh-location').value.trim() || h.location;
  h.totalRooms = parseInt(document.getElementById('eh-rooms').value) || h.totalRooms;
  const wRaw = document.getElementById('eh-wings').value.trim();
  h.wings = wRaw ? wRaw.split(',').map(w=>w.trim()).filter(Boolean) : h.wings;
  h.inchargeId = document.getElementById('eh-incharge').value || null;
  document.getElementById('edit-hostel-modal')?.remove();
  showToast('Hostel updated!', 'success');
  renderAdminHostels();
};

// ── Manage Providers ───────────────────────────────────────
function renderAdminProviders() {
  Auth.guard(['admin'], () => {
    const providers = DB.getProviders();
    renderLayout('admin', 'admin-providers', 'Service Providers', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>Service Providers</h1>
          <p>${providers.length} active providers</p>
        </div>
        <button class="btn btn-primary" onclick="openAddUserModal();document.getElementById('new-role').value='provider';toggleProviderFields()">+ Add Provider</button>
      </div>
      <div class="grid-auto">
        ${providers.map(p => {
          const jobs = DB.complaints.filter(c => c.assignedTo === p.id);
          const active = jobs.filter(c=>!['completed','closed','rejected'].includes(c.status)).length;
          const completed = jobs.filter(c=>['completed','closed'].includes(c.status)).length;
          return `
            <div class="card">
              <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">
                ${avatarHTML(p.name,'lg')}
                <div>
                  <h3 style="font-size:1rem;margin-bottom:4px">${p.name}</h3>
                  <div style="font-size:.75rem;color:var(--accent-3)">★ ${p.rating||'—'} · ${p.completedJobs||0} jobs done</div>
                  <div style="font-size:.75rem;color:var(--text-muted)">${p.phone||p.email}</div>
                </div>
              </div>
              <div style="margin-bottom:12px">
                <div style="font-size:.7rem;color:var(--text-muted);margin-bottom:6px">SPECIALIZATIONS</div>
                <div style="display:flex;flex-wrap:wrap;gap:4px">
                  ${(p.specializations||[]).map(s=>`<span class="badge badge-verified" style="font-size:.65rem">${s}</span>`).join('')}
                </div>
              </div>
              <div style="display:flex;gap:16px;padding-top:12px;border-top:1px solid var(--border)">
                <div style="text-align:center;flex:1">
                  <div style="font-size:1.2rem;font-weight:700;color:var(--accent-2)">${active}</div>
                  <div style="font-size:.7rem;color:var(--text-muted)">Active</div>
                </div>
                <div style="text-align:center;flex:1">
                  <div style="font-size:1.2rem;font-weight:700;color:var(--success)">${completed}</div>
                  <div style="font-size:.7rem;color:var(--text-muted)">Done</div>
                </div>
                <div style="text-align:center;flex:1">
                  <div style="font-size:1.2rem;font-weight:700;color:var(--accent-3)">${p.rating||'—'}</div>
                  <div style="font-size:.7rem;color:var(--text-muted)">Rating</div>
                </div>
              </div>
              <div style="margin-top:12px;display:flex;gap:8px">
                <button class="btn btn-secondary btn-sm" onclick="openEditUserModal('${p.id}')" style="flex:1;justify-content:center">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="toggleUserStatus('${p.id}');renderAdminProviders()">Deactivate</button>
              </div>
            </div>`;
        }).join('')}
      </div>
    `);
  });
}

// ── Admin Reports ──────────────────────────────────────────
function renderAdminReports() {
  Auth.guard(['admin'], () => {
    const stats = DB.getAnalytics();
    const providers = DB.getProviders();

    renderLayout('admin', 'admin-reports', 'System Reports', `
      <div class="page-header">
        <div class="page-header-left">
          <h1>System Reports & Analytics</h1>
          <p>Comprehensive overview of the entire maintenance system</p>
        </div>
      </div>

      <div class="stats-grid" style="margin-bottom:24px">
        ${[
          { label:'Total Complaints', value:stats.total, icon:'📋', cls:'purple' },
          { label:'Resolved', value:stats.byStatus.completed||0, icon:'✅', cls:'green' },
          { label:'Resolution Rate', value:stats.resolutionRate+'%', icon:'📈', cls:'cyan' },
          { label:'Avg Resolution Time', value:stats.avgResolutionHours+'h', icon:'⚡', cls:'amber' },
          { label:'Emergency Issues', value:stats.byPriority.emergency||0, icon:'🚨', cls:'red' },
          { label:'Active Providers', value:providers.length, icon:'👷', cls:'green' },
        ].map(s=>`
          <div class="stat-card ${s.cls}">
            <div class="stat-icon ${s.cls}">${s.icon}</div>
            <div class="stat-value">${s.value}</div>
            <div class="stat-label">${s.label}</div>
          </div>`).join('')}
      </div>

      <div class="grid-2" style="margin-bottom:24px">
        <div class="card">
          <div class="card-header"><div class="card-title">Category-wise Complaints</div></div>
          <div class="chart-container tall"><canvas id="sys-cat-chart"></canvas></div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Status Flow</div></div>
          <div class="chart-container tall"><canvas id="sys-status-chart"></canvas></div>
        </div>
      </div>

      <!-- Provider Leaderboard -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">🏆 Provider Leaderboard</div>
          <div class="form-label" style="margin:0">Ranked by rating</div>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>#</th><th>Provider</th><th>Specializations</th><th>Jobs Done</th><th>Avg Rating</th><th>Active Jobs</th></tr></thead>
            <tbody>
              ${[...providers].sort((a,b)=>(b.rating||0)-(a.rating||0)).map((p,i) => {
                const active = DB.complaints.filter(c=>c.assignedTo===p.id&&!['completed','closed','rejected'].includes(c.status)).length;
                const medal = i===0?'🥇':i===1?'🥈':i===2?'🥉':'';
                return `
                  <tr>
                    <td><strong>${medal||'#'+(i+1)}</strong></td>
                    <td>${avatarHTML(p.name,'sm')} <strong style="margin-left:8px">${p.name}</strong></td>
                    <td style="font-size:.75rem">${(p.specializations||[]).slice(0,2).join(', ')}${(p.specializations||[]).length>2?'…':''}</td>
                    <td><strong>${p.completedJobs||0}</strong></td>
                    <td>
                      <div style="display:flex;align-items:center;gap:4px">
                        <span style="color:var(--accent-3)">★</span>
                        <strong>${p.rating||'—'}</strong>
                      </div>
                    </td>
                    <td>${active}</td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `);

    setTimeout(() => {
      const cats = DB.SERVICE_CATEGORIES.filter(c => stats.byCategory[c] > 0);
      const catCtx = document.getElementById('sys-cat-chart')?.getContext('2d');
      if (catCtx) {
        new Chart(catCtx, {
          type: 'bar',
          data: { labels: cats.map(c=>c.length>16?c.slice(0,16)+'…':c), datasets:[{ label:'Count', data:cats.map(c=>stats.byCategory[c]), backgroundColor:'rgba(99,102,241,0.7)', borderRadius:4 }] },
          options: { responsive:true, maintainAspectRatio:false, indexAxis:'y', plugins:{legend:{display:false}}, scales:{x:{ticks:{color:'#94a3b8'},grid:{color:'rgba(255,255,255,0.05)'}},y:{ticks:{color:'#94a3b8',font:{size:10}},grid:{display:false}}} }
        });
      }
      const stCtx = document.getElementById('sys-status-chart')?.getContext('2d');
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
