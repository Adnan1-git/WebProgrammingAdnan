const API_URL = 'http://localhost/WebProgramming%20milestone1/WebProgrammingAdnan/backend';
console.log('login.js loaded');

/* ---------- token helpers ---------- */
const Auth = {
  save(token, user, remember) {
    // "Zapamti me" -> localStorage (survives browser close), otherwise sessionStorage
    const store = remember ? localStorage : sessionStorage;
    localStorage.removeItem('token'); localStorage.removeItem('user');
    sessionStorage.removeItem('token'); sessionStorage.removeItem('user');
    store.setItem('token', token);
    store.setItem('user', JSON.stringify(user));
  },
  token() { return localStorage.getItem('token') || sessionStorage.getItem('token'); },
  user() {
  const u = localStorage.getItem('user') || sessionStorage.getItem('user');
  if (!u || u === 'undefined') return null;
  try { return JSON.parse(u); } catch { return null; }
},
  logout() {
    ['token', 'user'].forEach(k => { localStorage.removeItem(k); sessionStorage.removeItem(k); });
    const badge = document.getElementById('role-badge');
    if (badge) badge.hidden = true;
  }
};

/* ---------- role display ---------- */
const ROLE_LABELS = {
  admin: 'Administrator',
  employee: 'Zaposlenik',
  customer: 'Kupac'
};

function renderRoleBadge() {
  const badge = document.getElementById('role-badge');
  if (!badge) return;
  const user = Auth.user();
  if (!user || !Auth.token()) {
    badge.hidden = true;
    return;
  }
  const label = ROLE_LABELS[user.role] ?? user.role;
  badge.textContent = 'Prijavljeni ste kao: ' + label;
  badge.className = 'role-badge ' + user.role;
  badge.hidden = false;
}

document.addEventListener('DOMContentLoaded', renderRoleBadge);

/* Reusable fetch for protected endpoints (/auth/me, etc.) */
async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = Auth.token();
  if (token) headers['Authorization'] = 'Bearer ' + token;

  const res = await fetch(API_URL + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && token) {      // expired / invalid token
    Auth.logout();
    window.location.href = 'login.html';
  }
  if (!res.ok) throw new Error(data.message || data.error || 'Greška na serveru.');
  return data;
}

/* ---------- login form ---------- */
document.addEventListener('submit', async (e) => {
  const form = e.target;
  if (form.id !== 'login-form') return;
  e.preventDefault();
  console.log('login submit caught');

  // Create the error box if the view doesn't have one
  let errorBox = document.getElementById('login-error');
  if (!errorBox) {
    errorBox = document.createElement('div');
    errorBox.id = 'login-error';
    errorBox.className = 'login-error';
    errorBox.setAttribute('role', 'alert');
    form.prepend(errorBox);
  }
  errorBox.hidden = true;

  const twofaGroup = document.getElementById('twofa-group');
  const codeInput  = document.getElementById('login-code');
  const submitBtn  = form.querySelector('button[type="submit"]');

  const payload = {
    email: document.getElementById('login-email').value.trim(),
    password: document.getElementById('login-lozinka').value
  };
  if (twofaGroup && !twofaGroup.hidden && codeInput && codeInput.value.trim()) {
    payload.code = codeInput.value.trim();
  }

  submitBtn.disabled = true;
  try {
    console.log('sending to', API_URL + '/auth/login');
    const res = await fetch(API_URL + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    console.log('response', res.status, data);
    if (!res.ok) throw new Error(data.message || data.error || 'Prijava nije uspjela.');

    if (data.two_factor_required) {
      if (twofaGroup) {
        twofaGroup.hidden = false;
        codeInput && codeInput.focus();
      } else {
        throw new Error('Račun ima uključenu dvofaktorsku autentifikaciju, ali polje za kod ne postoji u formi.');
      }
      return;
    }

    const remember = form.elements['zapamti'] ? form.elements['zapamti'].checked : false;
    Auth.save(data.token, data.user, remember);

    const roleLabel = ROLE_LABELS[data.user.role] ?? data.user.role;
    notify(`Uspješna prijava kao ${roleLabel}! Preusmjeravanje...`, 'success');
    renderRoleBadge();

    setTimeout(() => { window.location.hash = '#pocetna'; }, 1200);
  } catch (err) {
    console.error(err);
    errorBox.textContent = err.message;
    errorBox.hidden = false;
    notify(err.message, 'error');
  } finally {
    submitBtn.disabled = false;
  }
});

function notify(message, type = 'success') {
  const el = document.createElement('div');
  el.className = 'toast toast-' + type;
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}