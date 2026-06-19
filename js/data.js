// ============================================================
// HOSTEL CARE — MOCK DATA STORE
// In-memory database simulating backend responses
// ============================================================

const DB = {
  currentUser: null,

  users: [
    { id: 'u1', name: 'Aisha Mohammed', email: 'student@hostelcare.com', password: 'demo123', role: 'student', hostelId: 'h1', roomNumber: 'A-204', phone: '+91 98765 11111', avatar: null, isActive: true, joinedAt: '2025-08-01' },
    { id: 'u2', name: 'Dr. Rajesh Kumar', email: 'incharge@hostelcare.com', password: 'demo123', role: 'incharge', hostelId: 'h1', phone: '+91 98765 22222', avatar: null, isActive: true, joinedAt: '2024-01-15' },
    { id: 'u3', name: 'Suresh Electricals', email: 'provider@hostelcare.com', password: 'demo123', role: 'provider', specializations: ['Electrical', 'Air Conditioner Repair'], phone: '+91 98765 33333', avatar: null, isActive: true, rating: 4.7, completedJobs: 48, joinedAt: '2024-03-10' },
    { id: 'u4', name: 'Admin System', email: 'admin@hostelcare.com', password: 'demo123', role: 'admin', phone: '+91 98765 44444', avatar: null, isActive: true, joinedAt: '2024-01-01' },
    { id: 'u5', name: 'Priya Sharma', email: 'priya@hostelcare.com', password: 'demo123', role: 'student', hostelId: 'h1', roomNumber: 'B-112', phone: '+91 98765 55555', avatar: null, isActive: true, joinedAt: '2025-07-15' },
    { id: 'u6', name: 'Ramesh Plumbers', email: 'plumber@hostelcare.com', password: 'demo123', role: 'provider', specializations: ['Plumbing', 'Water Supply Issues'], phone: '+91 98765 66666', avatar: null, isActive: true, rating: 4.3, completedJobs: 62, joinedAt: '2023-11-20' },
    { id: 'u7', name: 'TechFix Solutions', email: 'techfix@hostelcare.com', password: 'demo123', role: 'provider', specializations: ['Computer Repair', 'Internet/Wi-Fi Support'], phone: '+91 98765 77777', avatar: null, isActive: true, rating: 4.9, completedJobs: 35, joinedAt: '2024-06-01' },
    { id: 'u8', name: 'Karpagam Carpentry', email: 'carp@hostelcare.com', password: 'demo123', role: 'provider', specializations: ['Carpentry', 'Housekeeping'], phone: '+91 98765 88888', avatar: null, isActive: true, rating: 4.1, completedJobs: 27, joinedAt: '2024-04-15' },
  ],

  hostels: [
    { id: 'h1', name: 'Chandrika Hostel', location: 'North Campus, Block A', inchargeId: 'u2', totalRooms: 120, wings: ['Block A', 'Block B', 'Block C'] },
    { id: 'h2', name: 'Saraswathi Hostel', location: 'South Campus, Block B', inchargeId: null, totalRooms: 80, wings: ['Block D', 'Block E'] },
  ],

  complaints: [
    {
      id: 'c1', ticketId: 'HMMS-0001',
      studentId: 'u1', hostelId: 'h1', roomNumber: 'A-204',
      category: 'Electrical', title: 'Power socket not working', description: 'The power socket near my desk has been dead for 2 days. My laptop charger is not working and I have exams coming up.',
      images: [], priority: 'high', status: 'completed',
      assignedTo: 'u3', inchargeNote: 'Verified. Socket needs replacement.', providerNote: 'Replaced faulty socket and checked wiring.',
      completionImages: [],
      feedback: { rating: 5, comment: 'Very quick resolution! Thank you!', createdAt: '2026-06-10T14:00:00Z' },
      timeline: [
        { status: 'submitted', note: 'Complaint submitted by student', timestamp: '2026-06-08T09:00:00Z' },
        { status: 'verified', note: 'Verified by Dr. Rajesh Kumar', timestamp: '2026-06-08T11:30:00Z' },
        { status: 'assigned', note: 'Assigned to Suresh Electricals', timestamp: '2026-06-08T12:00:00Z' },
        { status: 'in_progress', note: 'Work started', timestamp: '2026-06-09T10:00:00Z' },
        { status: 'completed', note: 'Work completed', timestamp: '2026-06-10T13:00:00Z' },
      ],
      createdAt: '2026-06-08T09:00:00Z', updatedAt: '2026-06-10T13:00:00Z', resolvedAt: '2026-06-10T13:00:00Z'
    },
    {
      id: 'c2', ticketId: 'HMMS-0002',
      studentId: 'u1', hostelId: 'h1', roomNumber: 'A-204',
      category: 'Plumbing', title: 'Bathroom tap leaking continuously', description: 'The bathroom tap has been leaking for 3 days now causing water wastage and noise at night.',
      images: [], priority: 'medium', status: 'in_progress',
      assignedTo: 'u6', inchargeNote: 'Confirmed. Plumber needs to check washer.', providerNote: '',
      completionImages: [], feedback: null,
      timeline: [
        { status: 'submitted', note: 'Complaint submitted', timestamp: '2026-06-11T08:30:00Z' },
        { status: 'verified', note: 'Verified by Dr. Rajesh Kumar', timestamp: '2026-06-11T10:00:00Z' },
        { status: 'assigned', note: 'Assigned to Ramesh Plumbers', timestamp: '2026-06-11T10:30:00Z' },
        { status: 'in_progress', note: 'Plumber visited and ordered parts', timestamp: '2026-06-12T09:00:00Z' },
      ],
      createdAt: '2026-06-11T08:30:00Z', updatedAt: '2026-06-12T09:00:00Z', resolvedAt: null
    },
    {
      id: 'c3', ticketId: 'HMMS-0003',
      studentId: 'u5', hostelId: 'h1', roomNumber: 'B-112',
      category: 'Internet/Wi-Fi Support', title: 'Wi-Fi signal very weak in room', description: 'Internet speed is less than 1 Mbps in my room. Cannot attend online classes or download study materials.',
      images: [], priority: 'high', status: 'assigned',
      assignedTo: 'u7', inchargeNote: 'Multiple students in Block B reported same issue.', providerNote: '',
      completionImages: [], feedback: null,
      timeline: [
        { status: 'submitted', note: 'Complaint submitted', timestamp: '2026-06-12T14:00:00Z' },
        { status: 'verified', note: 'Verified — block-wide issue confirmed', timestamp: '2026-06-12T15:00:00Z' },
        { status: 'assigned', note: 'Assigned to TechFix Solutions', timestamp: '2026-06-12T15:30:00Z' },
      ],
      createdAt: '2026-06-12T14:00:00Z', updatedAt: '2026-06-12T15:30:00Z', resolvedAt: null
    },
    {
      id: 'c4', ticketId: 'HMMS-0004',
      studentId: 'u5', hostelId: 'h1', roomNumber: 'B-112',
      category: 'Air Conditioner Repair', title: 'AC not cooling properly', description: 'Room temperature stays above 30°C even with AC on. Cannot sleep at night. Please fix urgently.',
      images: [], priority: 'emergency', status: 'verified',
      assignedTo: null, inchargeNote: 'Emergency priority confirmed. AC unit failing.', providerNote: '',
      completionImages: [], feedback: null,
      timeline: [
        { status: 'submitted', note: 'Complaint submitted', timestamp: '2026-06-14T22:00:00Z' },
        { status: 'verified', note: 'Verified as emergency by Dr. Rajesh Kumar', timestamp: '2026-06-14T22:30:00Z' },
      ],
      createdAt: '2026-06-14T22:00:00Z', updatedAt: '2026-06-14T22:30:00Z', resolvedAt: null
    },
    {
      id: 'c5', ticketId: 'HMMS-0005',
      studentId: 'u1', hostelId: 'h1', roomNumber: 'A-204',
      category: 'Carpentry', title: 'Wardrobe door hinge broken', description: 'One of the wardrobe doors fell off. The hinge is completely broken and I cannot lock my belongings.',
      images: [], priority: 'low', status: 'submitted',
      assignedTo: null, inchargeNote: '', providerNote: '',
      completionImages: [], feedback: null,
      timeline: [
        { status: 'submitted', note: 'Complaint submitted', timestamp: '2026-06-15T08:00:00Z' },
      ],
      createdAt: '2026-06-15T08:00:00Z', updatedAt: '2026-06-15T08:00:00Z', resolvedAt: null
    },
    {
      id: 'c6', ticketId: 'HMMS-0006',
      studentId: 'u5', hostelId: 'h1', roomNumber: 'B-112',
      category: 'Water Supply Issues', title: 'No hot water in morning', description: 'The geyser does not heat water properly. Cold water in the morning is a health concern especially in winter.',
      images: [], priority: 'medium', status: 'submitted',
      assignedTo: null, inchargeNote: '', providerNote: '',
      completionImages: [], feedback: null,
      timeline: [
        { status: 'submitted', note: 'Complaint submitted', timestamp: '2026-06-15T06:30:00Z' },
      ],
      createdAt: '2026-06-15T06:30:00Z', updatedAt: '2026-06-15T06:30:00Z', resolvedAt: null
    },
  ],

  notifications: [
    { id: 'n1', userId: 'u1', message: 'Your complaint <strong>HMMS-0001</strong> has been resolved!', type: 'update', refId: 'c1', isRead: false, createdAt: '2026-06-10T13:05:00Z' },
    { id: 'n2', userId: 'u1', message: 'Plumber has started work on <strong>HMMS-0002</strong>', type: 'update', refId: 'c2', isRead: false, createdAt: '2026-06-12T09:05:00Z' },
    { id: 'n3', userId: 'u2', message: 'New complaint <strong>HMMS-0006</strong> submitted by Priya Sharma', type: 'complaint', refId: 'c6', isRead: false, createdAt: '2026-06-15T06:31:00Z' },
    { id: 'n4', userId: 'u2', message: 'New complaint <strong>HMMS-0005</strong> submitted by Aisha Mohammed', type: 'complaint', refId: 'c5', isRead: false, createdAt: '2026-06-15T08:01:00Z' },
    { id: 'n5', userId: 'u3', message: 'New job assigned: <strong>HMMS-0004</strong> — Emergency AC Repair', type: 'assignment', refId: 'c4', isRead: false, createdAt: '2026-06-14T22:31:00Z' },
    { id: 'n6', userId: 'u6', message: 'Job <strong>HMMS-0002</strong> assigned to you', type: 'assignment', refId: 'c2', isRead: true, createdAt: '2026-06-11T10:31:00Z' },
    { id: 'n7', userId: 'u7', message: 'Job <strong>HMMS-0003</strong> assigned to you', type: 'assignment', refId: 'c3', isRead: true, createdAt: '2026-06-12T15:31:00Z' },
  ],

  SERVICE_CATEGORIES: [
    'Plumbing', 'Electrical', 'Computer Repair', 'Air Conditioner Repair',
    'Carpentry', 'Housekeeping', 'Internet/Wi-Fi Support', 'Water Supply Issues',
    'Other Maintenance Services'
  ],

  PRIORITIES: ['low', 'medium', 'high', 'emergency'],

  STATUSES: ['submitted', 'verified', 'assigned', 'in_progress', 'completed', 'rejected', 'closed'],

  // ── Helper Methods ───────────────────────────────────────────
  getUserById(id) { return this.users.find(u => u.id === id); },
  getHostelById(id) { return this.hostels.find(h => h.id === id); },
  getComplaintById(id) { return this.complaints.find(c => c.id === id); },

  getComplaintsForUser(userId, role) {
    if (role === 'student') return this.complaints.filter(c => c.studentId === userId);
    if (role === 'provider') return this.complaints.filter(c => c.assignedTo === userId);
    return this.complaints; // incharge + admin see all
  },

  getNotificationsForUser(userId) {
    return this.notifications.filter(n => n.userId === userId).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getUnreadCount(userId) {
    return this.notifications.filter(n => n.userId === userId && !n.isRead).length;
  },

  getProviders() {
    return this.users.filter(u => u.role === 'provider' && u.isActive);
  },

  getProvidersByCategory(category) {
    return this.users.filter(u => u.role === 'provider' && u.isActive && u.specializations.includes(category));
  },

  generateTicketId() {
    const max = Math.max(...this.complaints.map(c => parseInt(c.ticketId.split('-')[1])));
    return `HMMS-${String(max + 1).padStart(4, '0')}`;
  },

  // ── Analytics ────────────────────────────────────────────────
  getAnalytics() {
    const total = this.complaints.length;
    const byStatus = {};
    const byCategory = {};
    const byPriority = {};
    this.STATUSES.forEach(s => byStatus[s] = 0);
    this.SERVICE_CATEGORIES.forEach(c => byCategory[c] = 0);
    this.PRIORITIES.forEach(p => byPriority[p] = 0);

    this.complaints.forEach(c => {
      byStatus[c.status] = (byStatus[c.status] || 0) + 1;
      byCategory[c.category] = (byCategory[c.category] || 0) + 1;
      byPriority[c.priority] = (byPriority[c.priority] || 0) + 1;
    });

    const completed = byStatus['completed'] || 0;
    const resolutionRate = total ? Math.round((completed / total) * 100) : 0;

    const resolved = this.complaints.filter(c => c.resolvedAt);
    const avgRes = resolved.length ? resolved.reduce((sum, c) => {
      const diff = new Date(c.resolvedAt) - new Date(c.createdAt);
      return sum + diff / (1000 * 60 * 60);
    }, 0) / resolved.length : 0;

    return { total, byStatus, byCategory, byPriority, resolutionRate, avgResolutionHours: Math.round(avgRes) };
  },
};

// Utility: format date
function fmtDate(isoStr) {
  if (!isoStr) return '—';
  return new Date(isoStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function fmtTime(isoStr) {
  if (!isoStr) return '—';
  return new Date(isoStr).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function timeAgo(isoStr) {
  const diff = Date.now() - new Date(isoStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
