// =====================================================
//  auth.js — Login, Signup, Token & Navbar State
// =====================================================

const TOKEN_KEY = 'ew_token';
const USER_KEY  = 'ew_user';

// ── Token helpers ─────────────────────────────────
const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
const getToken  = ()      => localStorage.getItem(TOKEN_KEY);
const removeToken = ()    => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); };

const saveUser = (user) => localStorage.setItem(USER_KEY, JSON.stringify(user));
const getUser  = ()     => { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; } };

const isLoggedIn = () => !!getToken();

// ── Login ─────────────────────────────────────────
const login = async (email, password) => {
  const data = await window.api.authAPI.login({ email, password });
  saveToken(data.data.token);
  saveUser(data.data);
  return data.data;
};

// ── Signup ────────────────────────────────────────
const signup = async (formData) => {
  const data = await window.api.authAPI.signup(formData);
  saveToken(data.data.token);
  saveUser(data.data);
  return data.data;
};

// ── Logout ────────────────────────────────────────
const logout = () => {
  removeToken();
  window.location.href = 'index.html';
};

// ── Fetch fresh profile from API ──────────────────
const fetchMe = async () => {
  try {
    const data = await window.api.authAPI.getMe();
    saveUser(data.data);
    return data.data;
  } catch {
    logout();
  }
};

// ── Protect page — redirect if not logged in ──────
const requireAuth = () => {
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
};

// ── Update navbar based on auth state ─────────────
const updateNavbar = () => {
  const user = getUser();
  const navActions = document.querySelector('.nav-actions');
  if (!navActions) return;

  if (user && isLoggedIn()) {
    navActions.innerHTML = `
      <a href="dashboard.html" class="btn-ghost" style="display:flex;align-items:center;gap:6px;">
        <span class="material-icons" style="font-size:18px;">dashboard</span>
        Dashboard
      </a>
      <div class="user-menu" style="display:flex;align-items:center;gap:10px;">
        <div class="user-avatar" style="
          width:36px;height:36px;border-radius:50%;background:var(--saffron);
          display:flex;align-items:center;justify-content:center;
          font-weight:700;font-size:14px;color:#fff;cursor:pointer;
        ">${user.name ? user.name[0].toUpperCase() : 'U'}</div>
        <button onclick="window.authUtils.logout()" class="btn-outline" 
          style="padding:8px 16px;font-size:13px;">
          Logout
        </button>
      </div>
    `;
  }
  // If not logged in, keep default Login / Sign Up buttons
};

// ── Dark mode ─────────────────────────────────────
const initDarkMode = () => {
  const saved = localStorage.getItem('ew_dark');
  if (saved === 'true') document.body.classList.add('dark');

  const toggle = document.getElementById('darkModeToggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      document.body.classList.toggle('dark');
      localStorage.setItem('ew_dark', document.body.classList.contains('dark'));
      const icon = toggle.querySelector('.material-icons');
      if (icon) icon.textContent = document.body.classList.contains('dark') ? 'light_mode' : 'dark_mode';
    });
    const icon = toggle.querySelector('.material-icons');
    if (icon) icon.textContent = document.body.classList.contains('dark') ? 'light_mode' : 'dark_mode';
  }
};

// ── Run on every page ─────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();
  initDarkMode();
});

window.authUtils = { login, signup, logout, fetchMe, isLoggedIn, getUser, getToken, requireAuth, updateNavbar };
