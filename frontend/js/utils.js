// ===== API CLIENT =====
const API_BASE = 'http://localhost:5000/api';

const api = {
  getToken: () => localStorage.getItem('authToken'),

  headers: () => ({
    'Content-Type': 'application/json',
    ...(api.getToken() ? { 'Authorization': `Bearer ${api.getToken()}` } : {})
  }),

  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const config = {
      ...options,
      headers: { ...api.headers(), ...options.headers }
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (response.status === 401) {
        auth.logout();
        return { success: false, message: 'Session expired. Please login again.' };
      }

      return data;
    } catch (err) {
      return { success: false, message: 'Network error. Please check your connection.' };
    }
  },

  get: (endpoint) => api.request(endpoint),
  post: (endpoint, body) => api.request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint, body) => api.request(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (endpoint) => api.request(endpoint, { method: 'DELETE' }),
};

// ===== AUTH =====
const auth = {
  login(token, student) {
    localStorage.setItem('authToken', token);
    localStorage.setItem('currentStudent', JSON.stringify(student));
    window.currentStudent = student;
  },

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentStudent');
    window.currentStudent = null;
    showPage('auth');
  },

  getCurrentStudent() {
    if (window.currentStudent) return window.currentStudent;
    const stored = localStorage.getItem('currentStudent');
    if (stored) {
      window.currentStudent = JSON.parse(stored);
      return window.currentStudent;
    }
    return null;
  },

  isLoggedIn() {
    return !!localStorage.getItem('authToken');
  }
};

// ===== TOAST NOTIFICATIONS =====
const toast = {
  show(message, type = 'info', duration = 4000) {
    const container = document.getElementById('toast-container');
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };

    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `
      <span class="toast-icon">${icons[type]}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;

    container.appendChild(el);

    setTimeout(() => {
      if (el.parentElement) {
        el.classList.add('leaving');
        setTimeout(() => el.remove(), 300);
      }
    }, duration);
  },

  success: (msg) => toast.show(msg, 'success'),
  error: (msg) => toast.show(msg, 'error'),
  info: (msg) => toast.show(msg, 'info'),
};

// ===== FORM VALIDATION =====
const validator = {
  rules: {
    required: (val) => val.trim() !== '' || 'This field is required',
    email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || 'Invalid email address',
    minLength: (min) => (val) => val.length >= min || `Must be at least ${min} characters`,
    maxLength: (max) => (val) => val.length <= max || `Cannot exceed ${max} characters`,
    phone: (val) => !val || /^\+?[\d\s-]{10,}$/.test(val) || 'Invalid phone number',
    match: (field) => (val, form) => {
      const other = form.querySelector(`[name="${field}"]`);
      return !other || val === other.value || 'Passwords do not match';
    },
  },

  validate(form, rules) {
    let valid = true;
    this.clearErrors(form);

    for (const [fieldName, fieldRules] of Object.entries(rules)) {
      const input = form.querySelector(`[name="${fieldName}"]`);
      if (!input) continue;

      for (const rule of fieldRules) {
        const fn = typeof rule === 'function' ? rule : this.rules[rule];
        const result = fn(input.value, form);
        if (result !== true) {
          this.showError(input, result);
          valid = false;
          break;
        }
      }
    }
    return valid;
  },

  showError(input, message) {
    input.classList.add('error');
    let errorEl = input.parentElement.querySelector('.field-error');
    if (!errorEl) {
      errorEl = document.createElement('div');
      errorEl.className = 'field-error';
      input.parentElement.appendChild(errorEl);
    }
    errorEl.textContent = message;
  },

  clearErrors(form) {
    form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    form.querySelectorAll('.field-error').forEach(el => el.remove());
  }
};

// ===== NAVIGATION =====
let currentPage = null;

function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

  const page = document.getElementById(`page-${pageId}`);
  if (page) {
    page.classList.add('active');
    currentPage = pageId;
  }

  const navLink = document.querySelector(`.nav-link[data-page="${pageId}"]`);
  if (navLink) navLink.classList.add('active');
}

function navigate(pageId) {
  const student = auth.getCurrentStudent();
  const publicPages = ['auth'];

  if (!publicPages.includes(pageId) && !student) {
    showPage('auth');
    return;
  }

  if (pageId === 'auth') {
    document.getElementById('app-layout').classList.add('hidden');
    document.getElementById('auth-section').classList.remove('hidden');
    return;
  }

  document.getElementById('auth-section').classList.add('hidden');
  document.getElementById('app-layout').classList.remove('hidden');

  showPage(pageId);

  // Load page data
  const loaders = {
    dashboard: loadDashboard,
    courses: loadCourses,
    'my-courses': loadMyCourses,
    profile: loadProfile,
  };

  if (loaders[pageId]) loaders[pageId]();
}

// ===== BUTTON LOADING STATE =====
function setButtonLoading(btn, loading) {
  if (loading) {
    btn.disabled = true;
    btn.classList.add('btn-loading');
    if (!btn.querySelector('.btn-spinner')) {
      const spinner = document.createElement('div');
      spinner.className = 'btn-spinner';
      btn.appendChild(spinner);
    }
  } else {
    btn.disabled = false;
    btn.classList.remove('btn-loading');
    const spinner = btn.querySelector('.btn-spinner');
    if (spinner) spinner.remove();
  }
}

// ===== HELPERS =====
function getInitials(firstName, lastName) {
  return `${(firstName || '')[0] || ''}${(lastName || '')[0] || ''}`.toUpperCase();
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
}

function getEnrollmentColor(percentage) {
  if (percentage >= 90) return 'danger';
  if (percentage >= 70) return 'warn';
  return '';
}

function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// ===== CLOSE DROPDOWN ON OUTSIDE CLICK =====
document.addEventListener('click', (e) => {
  const dropdown = document.getElementById('nav-dropdown');
  const avatarBtn = document.getElementById('nav-avatar-btn');
  if (dropdown && !dropdown.contains(e.target) && avatarBtn && !avatarBtn.contains(e.target)) {
    dropdown.classList.add('hidden');
  }
});
