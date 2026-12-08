(() => {
  const DEMO_EMAIL = 'superadmin@enersci.co.tz';
  const DEMO_PASSWORD = 'SuperAdmin@2026';
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const signInButton = document.getElementById('signIn');
  const errorBox = document.getElementById('loginError');
  const iconPaths = {
    mail: '<path d="M3 5h18v14H3z"/><path d="m3 6 9 7 9-7"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    shield: '<path d="M12 3 4 6v5c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V6l-8-3Z"/><path d="m9 12 2 2 4-5"/>',
  };
  document.querySelectorAll('[data-icon]').forEach((icon) => {
    const path = iconPaths[icon.dataset.icon];
    if (path) icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  });
  const showError = (message) => {
    errorBox.textContent = message;
    errorBox.classList.add('show');
  };
  document.getElementById('togglePassword').addEventListener('click', () => {
    const show = passwordInput.type === 'password';
    passwordInput.type = show ? 'text' : 'password';
    document.getElementById('togglePassword').setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
  function signIn() {
    errorBox.classList.remove('show');
    if (emailInput.value.trim().toLowerCase() !== DEMO_EMAIL || passwordInput.value !== DEMO_PASSWORD) {
      showError('Use the demo email and password shown above.');
      return;
    }
    document.getElementById('token').value = 'demo-session';
    document.getElementById('loginUserId').value = '1';
    document.getElementById('loginUserRole').value = '1';
    document.getElementById('loginUserName').value = 'Asha Mwakalinga';
    document.getElementById('roleName').value = 'Platform Administrator';
    document.getElementById('hospitalId').value = '';
    document.getElementById('hiddenForm').submit();
  }
  signInButton.addEventListener('click', signIn);
  [emailInput, passwordInput].forEach((input) => input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') signIn();
  }));
})();