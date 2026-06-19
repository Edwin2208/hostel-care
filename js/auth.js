// ============================================================
// AUTH MODULE
// ============================================================

const Auth = {
  login(email, password) {
    const user = DB.users.find(u => u.email === email && u.password === password);
    if (!user) return { success: false, message: 'Invalid email or password' };
    if (!user.isActive) return { success: false, message: 'Account is deactivated' };
    DB.currentUser = user;
    sessionStorage.setItem('hc_user', JSON.stringify(user));
    return { success: true, user };
  },

  register(data) {
    if (DB.users.find(u => u.email === data.email)) {
      return { success: false, message: 'Email already registered' };
    }
    const newUser = {
      id: 'u' + Date.now(),
      name: data.name,
      email: data.email,
      password: data.password,
      role: 'student',
      hostelId: data.hostelId || 'h1',
      roomNumber: data.roomNumber || '',
      phone: data.phone || '',
      avatar: null,
      isActive: true,
      joinedAt: new Date().toISOString(),
    };
    DB.users.push(newUser);
    DB.currentUser = newUser;
    sessionStorage.setItem('hc_user', JSON.stringify(newUser));
    return { success: true, user: newUser };
  },

  logout() {
    DB.currentUser = null;
    sessionStorage.removeItem('hc_user');
    Router.navigate('login');
  },

  restore() {
    const stored = sessionStorage.getItem('hc_user');
    if (stored) {
      const u = JSON.parse(stored);
      // Re-sync with DB (in case of updates)
      DB.currentUser = DB.users.find(dbU => dbU.id === u.id) || u;
      return DB.currentUser;
    }
    return null;
  },

  current() { return DB.currentUser; },

  requireAuth(cb) {
    if (!DB.currentUser) {
      Router.navigate('login');
      return false;
    }
    return cb();
  },

  guard(roles, cb) {
    if (!DB.currentUser) { Router.navigate('login'); return false; }
    if (!roles.includes(DB.currentUser.role)) {
      showToast('Access denied for your role', 'error');
      return false;
    }
    return cb();
  }
};
