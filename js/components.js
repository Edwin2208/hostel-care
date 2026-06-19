// ============================================================
// SHARED COMPONENTS
// ============================================================

// ── Toast Notifications ────────────────────────────────────
let toastContainer = null;

function showToast(message, type = 'info', duration = 3500) {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span style="font-size:1rem">${icons[type]||'ℹ'}</span><span>${message}</span>`;
  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideInRight 0.3s ease reverse';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ── Avatar initials ────────────────────────────────────────
function avatarHTML(name, cls = '') {
  const initials = name ? name.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase() : '?';
  return `<div class="avatar ${cls}">${initials}</div>`;
}

// ── Status Badge ───────────────────────────────────────────
function statusBadge(status) {
  const labels = {
    submitted: 'Submitted', verified: 'Verified', assigned: 'Assigned',
    in_progress: 'In Progress', completed: 'Completed', rejected: 'Rejected', closed: 'Closed'
  };
  return `<span class="badge badge-${status}">${labels[status] || status}</span>`;
}

// ── Priority Badge ─────────────────────────────────────────
function priorityBadge(priority) {
  const icons = { emergency: '🚨', high: '🔴', medium: '🟡', low: '🟢' };
  return `<span class="badge badge-priority-${priority}">${icons[priority] || ''} ${priority.charAt(0).toUpperCase()+priority.slice(1)}</span>`;
}

// ── Complaint Card ─────────────────────────────────────────
function complaintCardHTML(c, showStudent = false) {
  const student = DB.getUserById(c.studentId);
  const provider = c.assignedTo ? DB.getUserById(c.assignedTo) : null;
  return `
    <div class="complaint-card priority-${c.priority}" onclick="openComplaintDetail('${c.id}')">
      <div class="complaint-card-header">
        <div>
          <div class="complaint-ticket">${c.ticketId}</div>
          <div class="complaint-title">${c.title}</div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0">
          ${statusBadge(c.status)}
          ${priorityBadge(c.priority)}
        </div>
      </div>
      <div class="complaint-desc">${c.description}</div>
      <div class="complaint-meta">
        <div class="meta-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/></svg>
          ${c.category}
        </div>
        <div class="meta-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>
          Room ${c.roomNumber}
        </div>
        ${showStudent && student ? `<div class="meta-item">${avatarHTML(student.name,'sm')} ${student.name}</div>` : ''}
        ${provider ? `<div class="meta-item">👷 ${provider.name}</div>` : ''}
        <div class="meta-item" style="margin-left:auto">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
          ${fmtDate(c.createdAt)}
        </div>
      </div>
    </div>`;
}

// ── Notification Bell ──────────────────────────────────────
function notifBellHTML(userId) {
  const count = DB.getUnreadCount(userId);
  return `
    <div class="notif-btn" id="notif-bell" onclick="toggleNotifPanel()" title="Notifications">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/></svg>
      ${count > 0 ? '<div class="badge-dot"></div>' : ''}
    </div>`;
}

let notifPanelOpen = false;
function toggleNotifPanel() {
  const bell = document.getElementById('notif-bell');
  if (!bell) return;
  if (notifPanelOpen) {
    const panel = document.getElementById('notif-panel');
    if (panel) panel.remove();
    notifPanelOpen = false;
    return;
  }
  const user = Auth.current();
  const notifs = DB.getNotificationsForUser(user.id);
  const panel = document.createElement('div');
  panel.id = 'notif-panel';
  panel.className = 'notif-panel';
  panel.innerHTML = `
    <div class="notif-panel-header">
      <strong style="font-size:.9rem">Notifications</strong>
      <button class="btn btn-sm btn-secondary" onclick="markAllRead()" style="font-size:.7rem;padding:4px 8px">Mark all read</button>
    </div>
    <div class="notif-list">
      ${notifs.length === 0 ? '<div style="padding:24px;text-align:center;color:var(--text-muted);font-size:.875rem">No notifications</div>' :
        notifs.map(n => `
          <div class="notif-item ${!n.isRead ? 'unread' : ''}" onclick="handleNotifClick('${n.id}','${n.refId}')">
            <div class="notif-dot"></div>
            <div>
              <div class="notif-msg">${n.message}</div>
              <div class="notif-time">${timeAgo(n.createdAt)}</div>
            </div>
          </div>`).join('')}
    </div>`;
  bell.style.position = 'relative';
  bell.appendChild(panel);
  notifPanelOpen = true;

  setTimeout(() => {
    document.addEventListener('click', function outsideClick(e) {
      if (!panel.contains(e.target) && e.target !== bell) {
        panel.remove();
        notifPanelOpen = false;
        document.removeEventListener('click', outsideClick);
      }
    });
  }, 100);
}

function markAllRead() {
  const user = Auth.current();
  DB.notifications.filter(n => n.userId === user.id).forEach(n => n.isRead = true);
  const bell = document.getElementById('notif-bell');
  if (bell) {
    const dot = bell.querySelector('.badge-dot');
    if (dot) dot.remove();
    const panel = document.getElementById('notif-panel');
    if (panel) {
      panel.querySelectorAll('.notif-item').forEach(el => el.classList.remove('unread'));
      panel.querySelectorAll('.notif-dot').forEach(el => el.style.background = 'transparent');
    }
  }
  showToast('All notifications marked as read', 'success');
}

function handleNotifClick(notifId, refId) {
  const notif = DB.notifications.find(n => n.id === notifId);
  if (notif) notif.isRead = true;
  const panel = document.getElementById('notif-panel');
  if (panel) panel.remove();
  notifPanelOpen = false;
  if (refId) openComplaintDetail(refId);
}

// ── Sidebar Builder ────────────────────────────────────────
function buildSidebar(role, activePage) {
  const user = Auth.current();
  const navItems = {
    student: [
      { page: 'student-dashboard', icon: '⊞', label: 'Dashboard' },
      { page: 'student-submit', icon: '＋', label: 'Submit Complaint' },
      { page: 'student-complaints', icon: '📋', label: 'My Complaints' },
    ],
    incharge: [
      { page: 'incharge-dashboard', icon: '⊞', label: 'Dashboard' },
      { page: 'incharge-complaints', icon: '📋', label: 'All Complaints', badge: DB.complaints.filter(c=>c.status==='submitted').length },
      { page: 'incharge-reports', icon: '📊', label: 'Reports & Analytics' },
    ],
    provider: [
      { page: 'provider-dashboard', icon: '⊞', label: 'Dashboard' },
      { page: 'provider-jobs', icon: '🔧', label: 'Assigned Jobs', badge: DB.complaints.filter(c=>c.assignedTo===user.id&&c.status==='assigned').length },
      { page: 'provider-performance', icon: '📈', label: 'My Performance' },
    ],
    admin: [
      { page: 'admin-dashboard', icon: '⊞', label: 'Dashboard' },
      { page: 'admin-users', icon: '👥', label: 'Manage Users' },
      { page: 'admin-hostels', icon: '🏛', label: 'Manage Hostels' },
      { page: 'admin-providers', icon: '🔧', label: 'Service Providers' },
      { page: 'admin-reports', icon: '📊', label: 'System Reports' },
    ],
  };
  const items = navItems[role] || [];
  const roleColors = { student: '#6366f1', incharge: '#06b6d4', provider: '#f59e0b', admin: '#10b981' };
  const roleLabels = { student: 'Student', incharge: 'Hostel In-Charge', provider: 'Service Provider', admin: 'System Admin' };

  return `
    <nav class="sidebar" id="sidebar">
      <div class="sidebar-logo">
        <div class="logo-icon">🏠</div>
        <div>
          <div class="logo-text">Hostel Care</div>
          <span class="logo-sub">Maintenance System</span>
        </div>
      </div>
      <div class="sidebar-nav">
        <div class="nav-section-label">Navigation</div>
        ${items.map(item => `
          <div class="nav-item ${item.page === activePage ? 'active' : ''}" onclick="Router.navigate('${item.page}')">
            <span style="font-size:1rem">${item.icon}</span>
            <span>${item.label}</span>
            ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
          </div>`).join('')}
      </div>
      <div class="sidebar-footer">
        <div class="sidebar-user" onclick="Router.navigate('${role}-profile')">
          ${avatarHTML(user.name)}
          <div class="sidebar-user-info">
            <div class="sidebar-user-name">${user.name}</div>
            <div class="sidebar-user-role" style="color:${roleColors[role]}">${roleLabels[role]}</div>
          </div>
        </div>
        <div class="nav-item" onclick="Auth.logout()" style="margin-top:4px">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>
          Logout
        </div>
      </div>
    </nav>
    <div class="sidebar-overlay" id="sidebar-overlay" onclick="closeSidebar()"></div>`;
}

function buildTopbar(title, userId) {
  return `
    <div class="topbar">
      <button class="hamburger" onclick="openSidebar()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>
      <div class="topbar-title">${title}</div>
      <div class="topbar-actions">
        ${notifBellHTML(userId)}
      </div>
    </div>`;
}

function openSidebar() {
  document.getElementById('sidebar')?.classList.add('open');
  document.getElementById('sidebar-overlay')?.classList.add('open');
}

function closeSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebar-overlay')?.classList.remove('open');
}

// ── Layout wrapper ─────────────────────────────────────────
function renderLayout(role, activePage, title, contentHTML) {
  const user = Auth.current();
  document.getElementById('app').innerHTML = `
    <div class="layout">
      ${buildSidebar(role, activePage)}
      <div class="main-content">
        ${buildTopbar(title, user.id)}
        <div class="page-content">
          ${contentHTML}
        </div>
      </div>
    </div>`;
  // Re-init Lucide if loaded
  if (window.lucide) lucide.createIcons();
}

// ── Complaint Detail Modal ─────────────────────────────────
function openComplaintDetail(complaintId) {
  const c = DB.getComplaintById(complaintId);
  if (!c) return;
  const user = Auth.current();
  const student = DB.getUserById(c.studentId);
  const provider = c.assignedTo ? DB.getUserById(c.assignedTo) : null;
  const hostel = DB.getHostelById(c.hostelId);

  const canFeedback = user.role === 'student' && c.status === 'completed' && !c.feedback;

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'complaint-detail-overlay';
  overlay.innerHTML = `
    <div class="modal modal-xl">
      <div class="modal-header">
        <div>
          <div style="font-size:.75rem;color:var(--accent-light);font-weight:600;margin-bottom:4px">${c.ticketId}</div>
          <h3>${c.title}</h3>
          <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
            ${statusBadge(c.status)} ${priorityBadge(c.priority)}
            <span class="badge" style="background:rgba(255,255,255,0.06);color:var(--text-secondary);border:1px solid var(--border)">${c.category}</span>
          </div>
        </div>
        <button class="modal-close" onclick="document.getElementById('complaint-detail-overlay').remove()">✕</button>
      </div>
      
      <div class="grid-2" style="gap:28px">
        <div>
          <div class="form-label" style="margin-bottom:8px">Description</div>
          <p style="font-size:.875rem;color:var(--text-secondary);line-height:1.65">${c.description}</p>
          
          <div class="grid-2" style="margin-top:20px;gap:12px">
            <div><div class="form-label">Student</div><div style="font-size:.875rem;font-weight:600">${student?.name || '—'}</div></div>
            <div><div class="form-label">Room</div><div style="font-size:.875rem;font-weight:600">${c.roomNumber}</div></div>
            <div><div class="form-label">Hostel</div><div style="font-size:.875rem;font-weight:600">${hostel?.name || '—'}</div></div>
            <div><div class="form-label">Category</div><div style="font-size:.875rem;font-weight:600">${c.category}</div></div>
            <div><div class="form-label">Assigned To</div><div style="font-size:.875rem;font-weight:600">${provider?.name || 'Not assigned'}</div></div>
            <div><div class="form-label">Submitted</div><div style="font-size:.875rem">${fmtTime(c.createdAt)}</div></div>
          </div>

          ${c.inchargeNote ? `
            <div style="margin-top:16px;padding:12px;background:rgba(6,182,212,0.08);border:1px solid rgba(6,182,212,0.2);border-radius:8px">
              <div class="form-label" style="color:var(--accent-2)">In-Charge Note</div>
              <p style="font-size:.8rem;margin:4px 0 0;color:var(--text-secondary)">${c.inchargeNote}</p>
            </div>` : ''}

          ${c.providerNote ? `
            <div style="margin-top:10px;padding:12px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.2);border-radius:8px">
              <div class="form-label" style="color:var(--accent-3)">Provider Note</div>
              <p style="font-size:.8rem;margin:4px 0 0;color:var(--text-secondary)">${c.providerNote}</p>
            </div>` : ''}

          ${c.feedback ? `
            <div style="margin-top:16px;padding:16px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.2);border-radius:8px">
              <div class="form-label" style="color:var(--success)">Student Feedback</div>
              <div class="stars" style="margin:6px 0;pointer-events:none">${Array.from({length:5},(_,i)=>`<span class="star ${i<c.feedback.rating?'active':''}" style="font-size:1rem">★</span>`).join('')}</div>
              <p style="font-size:.8rem;color:var(--text-secondary);margin:4px 0 0">${c.feedback.comment}</p>
            </div>` : ''}

          ${canFeedback ? `
            <div style="margin-top:16px">
              <button class="btn btn-primary" onclick="openFeedbackModal('${c.id}')">⭐ Submit Feedback</button>
            </div>` : ''}
        </div>

        <div>
          <div class="form-label" style="margin-bottom:12px">Status Timeline</div>
          <div class="timeline">
            ${c.timeline.map(t => `
              <div class="timeline-item">
                <div class="timeline-time">${fmtTime(t.timestamp)}</div>
                <div class="timeline-text"><strong>${t.status.replace('_',' ').replace(/\b\w/g,l=>l.toUpperCase())}</strong> — ${t.note}</div>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </div>`;
  document.body.appendChild(overlay);
}

// ── Feedback Modal ─────────────────────────────────────────
function openFeedbackModal(complaintId) {
  const existing = document.getElementById('feedback-modal-overlay');
  if (existing) existing.remove();

  let selectedRating = 0;
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'feedback-modal-overlay';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3>Submit Feedback</h3>
        <button class="modal-close" onclick="document.getElementById('feedback-modal-overlay').remove()">✕</button>
      </div>
      <p style="font-size:.875rem;margin-bottom:20px">How was the resolution of your complaint?</p>
      <div class="form-group">
        <div class="form-label">Rating</div>
        <div class="stars" id="star-rating">
          ${Array.from({length:5},(_,i)=>`<span class="star" data-val="${i+1}" onclick="setRating(${i+1})" onmouseover="hoverRating(${i+1})" onmouseout="resetHover()">★</span>`).join('')}
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Comment</label>
        <textarea class="form-control" id="feedback-comment" placeholder="Tell us about your experience..." rows="3"></textarea>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="document.getElementById('feedback-modal-overlay').remove()">Cancel</button>
        <button class="btn btn-primary" onclick="submitFeedback('${complaintId}')">Submit Feedback</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
}

window.setRating = function(val) {
  window._selectedRating = val;
  document.querySelectorAll('#star-rating .star').forEach((s,i) => {
    s.classList.toggle('active', i < val);
  });
};

window.hoverRating = function(val) {
  document.querySelectorAll('#star-rating .star').forEach((s,i) => {
    s.style.color = i < val ? 'var(--accent-3)' : '';
  });
};

window.resetHover = function() {
  const v = window._selectedRating || 0;
  document.querySelectorAll('#star-rating .star').forEach((s,i) => {
    s.style.color = '';
    s.classList.toggle('active', i < v);
  });
};

window.submitFeedback = function(complaintId) {
  const rating = window._selectedRating || 0;
  const comment = document.getElementById('feedback-comment')?.value.trim();
  if (!rating) { showToast('Please select a rating', 'warning'); return; }
  const c = DB.getComplaintById(complaintId);
  if (c) {
    c.feedback = { rating, comment, createdAt: new Date().toISOString() };
    c.status = 'closed';
    c.timeline.push({ status: 'closed', note: `Feedback submitted by student (${rating}★)`, timestamp: new Date().toISOString() });
    // Update provider rating
    if (c.assignedTo) {
      const prov = DB.getUserById(c.assignedTo);
      if (prov) {
        const prevRating = prov.rating || 4;
        const jobs = prov.completedJobs || 1;
        prov.rating = Math.round(((prevRating * (jobs - 1) + rating) / jobs) * 10) / 10;
      }
    }
  }
  document.getElementById('feedback-modal-overlay')?.remove();
  document.getElementById('complaint-detail-overlay')?.remove();
  showToast('Feedback submitted! Thank you.', 'success');
  window._selectedRating = 0;
  // Re-render current page
  const user = Auth.current();
  Router.navigate(`${user.role}-complaints`);
};
