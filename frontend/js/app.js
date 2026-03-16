// ===== DASHBOARD =====
async function loadDashboard() {
  const student = auth.getCurrentStudent();
  if (!student) return;

  // Update welcome message
  const welcome = document.getElementById('dashboard-welcome');
  if (welcome) welcome.textContent = `Welcome back, ${student.firstName}! 👋`;

  // Load stats
  const [statsRes, coursesRes] = await Promise.all([
    api.get('/students/stats'),
    api.get('/courses?limit=6'),
  ]);

  if (statsRes.success) {
    document.getElementById('stat-enrolled').textContent = statsRes.stats.enrolledCourses;
    document.getElementById('stat-credits').textContent = statsRes.stats.totalCredits;
  }

  if (coursesRes.success) {
    document.getElementById('stat-available').textContent = coursesRes.pagination.total;
    renderRecentCourses(coursesRes.courses.slice(0, 3));
  }

  // Load my courses for recent activity
  const enrollRes = await api.get('/enrollments/my');
  if (enrollRes.success) {
    renderRecentEnrollments(enrollRes.enrollments.slice(0, 5));
  }
}

function renderRecentCourses(courses) {
  const container = document.getElementById('recent-courses-list');
  if (!container) return;

  container.innerHTML = courses.map(c => `
    <div class="recent-course-item" onclick="navigate('courses')">
      <div class="rc-info">
        <span class="rc-code">${c.courseCode}</span>
        <span class="rc-title">${c.title}</span>
      </div>
      <div class="rc-meta">
        <span class="badge badge-primary">${c.credits} cr</span>
        <span class="meta-item"><span class="icon">👤</span> ${c.availableSeats} seats left</span>
      </div>
    </div>
  `).join('');
}

function renderRecentEnrollments(enrollments) {
  const container = document.getElementById('my-enrollments-list');
  if (!container) return;

  if (enrollments.length === 0) {
    container.innerHTML = `<div class="empty-state">
      <div class="empty-state-icon">📚</div>
      <h3>No enrollments yet</h3>
      <p>Browse and enroll in courses to get started</p>
    </div>`;
    return;
  }

  container.innerHTML = enrollments.map(e => `
    <div class="enrollment-row">
      <div class="er-course">
        <strong>${e.course?.courseCode || 'N/A'}</strong>
        <span>${e.course?.title || 'Course Unavailable'}</span>
      </div>
      <div class="er-meta">
        <span class="badge badge-success">Active</span>
        <span class="er-date">${formatDate(e.enrolledAt)}</span>
      </div>
    </div>
  `).join('');
}

// ===== COURSES =====
let coursesState = {
  page: 1, total: 0, pages: 0,
  filters: { search: '', department: '', semester: '', category: '', level: '' },
  enrolledIds: new Set(),
};

async function loadCourses() {
  await fetchEnrolledIds();
  await fetchCourses();
}

async function fetchEnrolledIds() {
  const res = await api.get('/enrollments/my');
  if (res.success) {
    coursesState.enrolledIds = new Set(res.enrollments.map(e => e.course?._id));
  }
}

async function fetchCourses() {
  const grid = document.getElementById('courses-grid');
  if (!grid) return;

  grid.innerHTML = `<div class="skeleton" style="height:200px;border-radius:12px"></div>`.repeat(6);

  const { filters, page } = coursesState;
  const params = new URLSearchParams({ page, limit: 9, ...filters });
  // Remove empty params
  for (const [k, v] of params.entries()) { if (!v) params.delete(k); }

  const res = await api.get(`/courses?${params}`);
  if (!res.success) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⚠️</div><h3>Failed to load courses</h3><p>${res.message}</p></div>`;
    return;
  }

  coursesState.total = res.pagination.total;
  coursesState.pages = res.pagination.pages;

  renderCoursesGrid(res.courses, grid);
  renderPagination();

  const countEl = document.getElementById('courses-count');
  if (countEl) countEl.textContent = `${res.pagination.total} courses found`;
}

function renderCoursesGrid(courses, container) {
  if (courses.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-state-icon">🔍</div>
        <h3>No courses found</h3>
        <p>Try adjusting your search or filters</p>
      </div>`;
    return;
  }

  container.innerHTML = courses.map(course => {
    const isEnrolled = coursesState.enrolledIds.has(course._id);
    const pct = course.enrollmentPercentage || 0;
    const isFull = course.availableSeats <= 0;
    const colorClass = getEnrollmentColor(pct);

    return `
    <div class="course-card" onclick="openCourseModal('${course._id}')">
      <div class="course-card-header">
        <div class="course-code">${course.courseCode} · Level ${course.level}</div>
        <div class="course-title">${course.title}</div>
        <div class="course-category-badge">${course.category}</div>
      </div>
      <div class="course-card-body">
        <div class="course-instructor">
          <div class="instructor-avatar">${(course.instructor.name || '?')[0]}</div>
          <span>${course.instructor.name}</span>
        </div>
        <p class="course-description">${course.description}</p>
        <div class="course-meta">
          <div class="meta-item"><span class="icon">📋</span>${course.credits} Credits</div>
          <div class="meta-item"><span class="icon">🏛️</span>${course.department}</div>
          ${course.schedule?.days?.length ? `<div class="meta-item"><span class="icon">📅</span>${course.schedule.days.join(', ')}</div>` : ''}
          ${course.schedule?.startTime ? `<div class="meta-item"><span class="icon">⏰</span>${course.schedule.startTime}–${course.schedule.endTime}</div>` : ''}
        </div>
        <div class="enrollment-bar">
          <div class="enrollment-fill ${colorClass}" style="width:${pct}%"></div>
        </div>
        <div class="enrollment-text">
          <span>${course.enrolled}/${course.capacity} enrolled</span>
          <span>${isFull ? '🔴 Full' : `${course.availableSeats} seats left`}</span>
        </div>
      </div>
      <div class="course-card-footer">
        ${isEnrolled
          ? `<div class="enrolled-badge">✓ Enrolled</div><button class="btn btn-danger-outline btn-sm" style="margin-left:auto" onclick="event.stopPropagation();dropCourse('${course._id}','${course.title}')">Drop</button>`
          : isFull
            ? `<button class="btn btn-outline btn-sm" disabled style="flex:1">Course Full</button>`
            : `<button class="btn btn-primary btn-sm" style="flex:1" onclick="event.stopPropagation();enrollCourse('${course._id}','${course.title}')">Enroll Now</button>`
        }
        <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation();openCourseModal('${course._id}')">Details</button>
      </div>
    </div>`;
  }).join('');
}

function renderPagination() {
  const container = document.getElementById('courses-pagination');
  if (!container) return;
  const { page, pages } = coursesState;
  if (pages <= 1) { container.innerHTML = ''; return; }

  let html = `<button class="page-btn" onclick="goToPage(${page-1})" ${page===1?'disabled':''}>‹</button>`;
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 2) {
      html += `<button class="page-btn ${i===page?'active':''}" onclick="goToPage(${i})">${i}</button>`;
    } else if (Math.abs(i - page) === 3) {
      html += `<span style="color:var(--gray-400);padding:0 4px">…</span>`;
    }
  }
  html += `<button class="page-btn" onclick="goToPage(${page+1})" ${page===pages?'disabled':''}>›</button>`;
  container.innerHTML = html;
}

function goToPage(p) {
  coursesState.page = p;
  fetchCourses();
  document.getElementById('page-courses')?.scrollTo(0, 0);
}

// Course Modal
async function openCourseModal(courseId) {
  const overlay = document.getElementById('course-modal-overlay');
  const body = document.getElementById('course-modal-body');
  overlay.classList.remove('hidden');
  body.innerHTML = `<div class="skeleton" style="height:400px"></div>`;

  const [courseRes, checkRes] = await Promise.all([
    api.get(`/courses/${courseId}`),
    api.get(`/enrollments/check/${courseId}`),
  ]);

  if (!courseRes.success) {
    body.innerHTML = `<p>Failed to load course details.</p>`;
    return;
  }

  const c = courseRes.course;
  const isEnrolled = checkRes.enrolled;
  const isFull = c.availableSeats <= 0;
  const pct = c.enrollmentPercentage || 0;
  const colorClass = getEnrollmentColor(pct);

  body.innerHTML = `
    <div style="background:linear-gradient(135deg,var(--primary),var(--primary-light));padding:28px;border-radius:12px;margin-bottom:24px;color:white">
      <div style="font-family:var(--font-mono);font-size:.8rem;opacity:.7;margin-bottom:6px">${c.courseCode} · ${c.semester}</div>
      <h2 style="font-family:var(--font-display);font-size:1.5rem;margin-bottom:8px">${c.title}</h2>
      <div style="display:flex;gap:12px;flex-wrap:wrap;opacity:.85;font-size:.85rem">
        <span>👤 ${c.instructor.name}</span>
        <span>📋 ${c.credits} Credits</span>
        <span>🏛️ ${c.department}</span>
        <span class="badge" style="background:rgba(255,255,255,.15);color:white">${c.category}</span>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px">
      <div style="padding:16px;background:var(--gray-50);border-radius:10px">
        <div style="font-size:.75rem;color:var(--gray-400);text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px">Schedule</div>
        ${c.schedule?.days?.length ? `<div style="font-size:.9rem;color:var(--gray-700)">${c.schedule.days.join(', ')}</div>` : '<div style="color:var(--gray-400);font-size:.85rem">TBD</div>'}
        ${c.schedule?.startTime ? `<div style="font-size:.85rem;color:var(--gray-500)">${c.schedule.startTime} – ${c.schedule.endTime}</div>` : ''}
        ${c.schedule?.room ? `<div style="font-size:.8rem;color:var(--gray-400);margin-top:4px">Room: ${c.schedule.room}</div>` : ''}
      </div>
      <div style="padding:16px;background:var(--gray-50);border-radius:10px">
        <div style="font-size:.75rem;color:var(--gray-400);text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px">Enrollment</div>
        <div class="enrollment-bar" style="margin-bottom:6px"><div class="enrollment-fill ${colorClass}" style="width:${pct}%"></div></div>
        <div style="font-size:.85rem;color:var(--gray-600)">${c.enrolled}/${c.capacity} enrolled (${pct}%)</div>
        <div style="font-size:.8rem;color:${isFull?'var(--danger)':'var(--success)'};margin-top:4px">${isFull ? '🔴 No seats available' : `✅ ${c.availableSeats} seats available`}</div>
      </div>
    </div>

    <div style="margin-bottom:20px">
      <div style="font-weight:600;color:var(--gray-700);margin-bottom:8px">Description</div>
      <p style="color:var(--gray-600);line-height:1.7;font-size:.9rem">${c.description}</p>
    </div>

    ${c.prerequisites?.length ? `
    <div style="margin-bottom:20px">
      <div style="font-weight:600;color:var(--gray-700);margin-bottom:8px">Prerequisites</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${c.prerequisites.map(p => `<span class="badge badge-gold">${p}</span>`).join('')}</div>
    </div>` : ''}

    ${c.tags?.length ? `
    <div style="margin-bottom:24px">
      <div style="font-weight:600;color:var(--gray-700);margin-bottom:8px">Topics</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${c.tags.map(t => `<span class="badge badge-gray">#${t}</span>`).join('')}</div>
    </div>` : ''}

    <div style="display:flex;gap:12px">
      ${isEnrolled
        ? `<div class="enrolled-badge" style="font-size:.9rem">✓ You are enrolled</div>
           <button class="btn btn-danger-outline" onclick="dropCourse('${c._id}','${c.title}');closeModal()" style="margin-left:auto">Drop Course</button>`
        : isFull
          ? `<button class="btn btn-outline" disabled style="flex:1">Course Full</button>`
          : `<button class="btn btn-primary btn-lg" style="flex:1" onclick="enrollCourse('${c._id}','${c.title}');closeModal()">Enroll in This Course</button>`
      }
    </div>
  `;
}

function closeModal() {
  document.getElementById('course-modal-overlay').classList.add('hidden');
}

// Enroll / Drop
async function enrollCourse(courseId, courseName) {
  const res = await api.post('/enrollments/enroll', { courseId });
  if (res.success) {
    coursesState.enrolledIds.add(courseId);
    toast.success(`Enrolled in ${courseName}!`);
    fetchCourses();
    if (currentPage === 'my-courses') loadMyCourses();
  } else {
    toast.error(res.message || 'Enrollment failed');
  }
}

async function dropCourse(courseId, courseName) {
  if (!confirm(`Are you sure you want to drop "${courseName}"?`)) return;
  const res = await api.delete(`/enrollments/drop/${courseId}`);
  if (res.success) {
    coursesState.enrolledIds.delete(courseId);
    toast.success(`Dropped ${courseName}`);
    fetchCourses();
    if (currentPage === 'my-courses') loadMyCourses();
  } else {
    toast.error(res.message || 'Failed to drop course');
  }
}

// ===== MY COURSES =====
async function loadMyCourses() {
  const container = document.getElementById('my-courses-container');
  if (!container) return;

  container.innerHTML = `<div class="skeleton" style="height:200px;border-radius:12px"></div>`.repeat(3);
  const res = await api.get('/enrollments/my');

  if (!res.success) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⚠️</div><p>${res.message}</p></div>`;
    return;
  }

  const enrollments = res.enrollments;
  const totalCredits = enrollments.reduce((s, e) => s + (e.course?.credits || 0), 0);
  document.getElementById('my-total-credits').textContent = totalCredits;
  document.getElementById('my-total-courses').textContent = enrollments.length;

  if (enrollments.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📚</div>
        <h3>No courses enrolled yet</h3>
        <p>Browse available courses and enroll to get started with your semester</p>
        <button class="btn btn-primary" style="margin-top:16px" onclick="navigate('courses')">Browse Courses</button>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="card">
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Course</th>
              <th>Instructor</th>
              <th>Credits</th>
              <th>Schedule</th>
              <th>Status</th>
              <th>Enrolled</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${enrollments.map(e => {
              const c = e.course;
              if (!c) return '';
              return `
              <tr>
                <td>
                  <div style="font-weight:600;color:var(--gray-800)">${c.title}</div>
                  <div style="font-size:.78rem;color:var(--gray-400);font-family:var(--font-mono)">${c.courseCode}</div>
                </td>
                <td style="color:var(--gray-600);font-size:.875rem">${c.instructor?.name || '-'}</td>
                <td><span class="badge badge-primary">${c.credits}</span></td>
                <td style="font-size:.82rem;color:var(--gray-500)">${c.schedule?.days?.join(', ') || 'TBD'}<br>${c.schedule?.startTime || ''}</td>
                <td><span class="badge badge-success">Active</span></td>
                <td style="font-size:.82rem;color:var(--gray-400)">${formatDate(e.enrolledAt)}</td>
                <td>
                  <button class="btn btn-danger-outline btn-sm" onclick="dropCourse('${c._id}','${c.title}')">Drop</button>
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

// ===== PROFILE =====
async function loadProfile() {
  const res = await api.get('/auth/me');
  if (!res.success) return;
  const s = res.student;

  const initials = getInitials(s.firstName, s.lastName);
  document.getElementById('profile-avatar').textContent = initials;
  document.getElementById('profile-name').textContent = `${s.firstName} ${s.lastName}`;
  document.getElementById('profile-student-id').textContent = s.studentId;
  document.getElementById('profile-dept-pill').textContent = s.department;
  document.getElementById('profile-year-pill').textContent = `Year ${s.year}`;

  // Fill form
  const form = document.getElementById('profile-form');
  if (form) {
    form.querySelector('[name="firstName"]').value = s.firstName || '';
    form.querySelector('[name="lastName"]').value = s.lastName || '';
    form.querySelector('[name="email"]').value = s.email || '';
    form.querySelector('[name="phone"]').value = s.phone || '';
    form.querySelector('[name="department"]').value = s.department || '';
    form.querySelector('[name="year"]').value = s.year || '';
  }
}

function initProfilePage() {
  const profileForm = document.getElementById('profile-form');
  const passwordForm = document.getElementById('password-form');

  profileForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = profileForm.querySelector('[type="submit"]');
    setButtonLoading(btn, true);
    const d = new FormData(profileForm);
    const res = await api.put('/auth/update-profile', {
      firstName: d.get('firstName'),
      lastName: d.get('lastName'),
      phone: d.get('phone'),
      department: d.get('department'),
      year: parseInt(d.get('year')),
    });
    setButtonLoading(btn, false);
    if (res.success) {
      localStorage.setItem('currentStudent', JSON.stringify({ ...auth.getCurrentStudent(), ...res.student }));
      window.currentStudent = res.student;
      updateNavUser(res.student);
      toast.success('Profile updated successfully');
      loadProfile();
    } else {
      toast.error(res.message);
    }
  });

  passwordForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = passwordForm.querySelector('[type="submit"]');
    const valid = validator.validate(passwordForm, {
      currentPassword: ['required'],
      newPassword: ['required', validator.rules.minLength(6)],
      confirmNewPassword: ['required', validator.rules.match('newPassword')],
    });
    if (!valid) return;

    setButtonLoading(btn, true);
    const d = new FormData(passwordForm);
    const res = await api.put('/auth/change-password', {
      currentPassword: d.get('currentPassword'),
      newPassword: d.get('newPassword'),
    });
    setButtonLoading(btn, false);
    if (res.success) {
      toast.success('Password changed successfully');
      passwordForm.reset();
    } else {
      toast.error(res.message);
    }
  });
}

// ===== FILTERS =====
function initFilters() {
  const searchInput = document.getElementById('course-search');
  const deptFilter = document.getElementById('filter-department');
  const semFilter = document.getElementById('filter-semester');
  const catFilter = document.getElementById('filter-category');
  const levelFilter = document.getElementById('filter-level');

  const applyFilters = debounce(() => {
    coursesState.filters.search = searchInput?.value || '';
    coursesState.filters.department = deptFilter?.value || '';
    coursesState.filters.semester = semFilter?.value || '';
    coursesState.filters.category = catFilter?.value || '';
    coursesState.filters.level = levelFilter?.value || '';
    coursesState.page = 1;
    fetchCourses();
  }, 400);

  searchInput?.addEventListener('input', applyFilters);
  deptFilter?.addEventListener('change', applyFilters);
  semFilter?.addEventListener('change', applyFilters);
  catFilter?.addEventListener('change', applyFilters);
  levelFilter?.addEventListener('change', applyFilters);

  document.getElementById('clear-filters')?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    if (deptFilter) deptFilter.value = '';
    if (semFilter) semFilter.value = '';
    if (catFilter) catFilter.value = '';
    if (levelFilter) levelFilter.value = '';
    coursesState.filters = { search: '', department: '', semester: '', category: '', level: '' };
    coursesState.page = 1;
    fetchCourses();
  });
}

// ===== NAV USER =====
function updateNavUser(student) {
  const initials = getInitials(student.firstName, student.lastName);
  const avatarEl = document.getElementById('nav-user-avatar');
  const nameEl = document.getElementById('nav-user-name');
  const dropName = document.getElementById('dropdown-name');
  const dropEmail = document.getElementById('dropdown-email');
  if (avatarEl) avatarEl.textContent = initials;
  if (nameEl) nameEl.textContent = student.firstName;
  if (dropName) dropName.textContent = `${student.firstName} ${student.lastName}`;
  if (dropEmail) dropEmail.textContent = student.email;
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  initAuthPage();
  initProfilePage();
  initFilters();

  // Nav avatar dropdown
  document.getElementById('nav-avatar-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('nav-dropdown').classList.toggle('hidden');
  });

  // Logout
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    auth.logout();
    toast.info('Logged out successfully');
  });

  // Nav links
  document.querySelectorAll('.nav-link[data-page]').forEach(link => {
    link.addEventListener('click', () => navigate(link.dataset.page));
  });

  // Check auth state
  if (auth.isLoggedIn()) {
    const student = auth.getCurrentStudent();
    if (student) {
      updateNavUser(student);
      navigate('dashboard');
    } else {
      navigate('auth');
    }
  } else {
    navigate('auth');
  }
});
