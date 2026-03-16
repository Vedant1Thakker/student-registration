// ===== AUTH PAGE LOGIC =====

function initAuthPage() {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const showRegisterLink = document.getElementById('show-register');
  const showLoginLink = document.getElementById('show-login');
  const loginPanel = document.getElementById('login-panel');
  const registerPanel = document.getElementById('register-panel');

  // Toggle panels
  showRegisterLink?.addEventListener('click', (e) => {
    e.preventDefault();
    loginPanel.classList.add('hidden');
    registerPanel.classList.remove('hidden');
  });

  showLoginLink?.addEventListener('click', (e) => {
    e.preventDefault();
    registerPanel.classList.add('hidden');
    loginPanel.classList.remove('hidden');
  });

  // Password toggle
  document.querySelectorAll('.input-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (input?.type === 'password') {
        input.type = 'text';
        btn.textContent = '🙈';
      } else if (input) {
        input.type = 'password';
        btn.textContent = '👁️';
      }
    });
  });

  // LOGIN
  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = loginForm.querySelector('[type="submit"]');
    const alertEl = document.getElementById('login-alert');
    alertEl.classList.add('hidden');

    const valid = validator.validate(loginForm, {
      email: ['required', 'email'],
      password: ['required', validator.rules.minLength(6)],
    });

    if (!valid) return;

    setButtonLoading(btn, true);
    const formData = new FormData(loginForm);
    const result = await api.post('/auth/login', {
      email: formData.get('email'),
      password: formData.get('password'),
    });
    setButtonLoading(btn, false);

    if (result.success) {
      auth.login(result.token, result.student);
      updateNavUser(result.student);
      navigate('dashboard');
      toast.success(`Welcome back, ${result.student.firstName}!`);
    } else {
      alertEl.textContent = result.message || 'Login failed';
      alertEl.classList.remove('hidden');
    }
  });

  // REGISTER
  registerForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = registerForm.querySelector('[type="submit"]');
    const alertEl = document.getElementById('register-alert');
    alertEl.classList.add('hidden');

    const valid = validator.validate(registerForm, {
      firstName: ['required'],
      lastName: ['required'],
      email: ['required', 'email'],
      password: ['required', validator.rules.minLength(6)],
      confirmPassword: ['required', validator.rules.match('password')],
      department: ['required'],
      year: ['required'],
    });

    if (!valid) return;

    setButtonLoading(btn, true);
    const formData = new FormData(registerForm);
    const result = await api.post('/auth/register', {
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      email: formData.get('email'),
      password: formData.get('password'),
      phone: formData.get('phone'),
      department: formData.get('department'),
      year: parseInt(formData.get('year')),
    });
    setButtonLoading(btn, false);

    if (result.success) {
      auth.login(result.token, result.student);
      updateNavUser(result.student);
      navigate('dashboard');
      toast.success(`Welcome to EduPortal, ${result.student.firstName}!`);
    } else {
      alertEl.textContent = result.message || 'Registration failed';
      alertEl.classList.remove('hidden');
    }
  });
}
