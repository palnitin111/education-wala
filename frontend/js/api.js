// =====================================================
//  api.js — Central API fetch utility
//  All frontend API calls go through this file
// =====================================================

const BASE_URL = 'http://localhost:5000/api';

// Get JWT token from localStorage
const getToken = () => localStorage.getItem('ew_token');

// Build auth headers
const authHeaders = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
});

// Show loading spinner
const showSpinner = () => {
  let s = document.getElementById('globalSpinner');
  if (!s) {
    s = document.createElement('div');
    s.id = 'globalSpinner';
    s.innerHTML = `<div class="spinner-overlay"><div class="spinner"></div></div>`;
    document.body.appendChild(s);
  }
  s.style.display = 'flex';
};

const hideSpinner = () => {
  const s = document.getElementById('globalSpinner');
  if (s) s.style.display = 'none';
};

// Core fetch wrapper
const apiFetch = async (method, endpoint, body = null, showLoad = true) => {
  if (showLoad) showSpinner();
  try {
    const options = {
      method,
      headers: authHeaders(),
    };
    if (body) options.body = JSON.stringify(body);

    const res = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || `Request failed (${res.status})`);
    }
    return data;
  } catch (err) {
    if (window.showToast) showToast(err.message, 'error');
    throw err;
  } finally {
    if (showLoad) hideSpinner();
  }
};

// Convenience methods
const apiGet    = (endpoint, showLoad = true)       => apiFetch('GET',    endpoint, null, showLoad);
const apiPost   = (endpoint, body, showLoad = true) => apiFetch('POST',   endpoint, body, showLoad);
const apiPut    = (endpoint, body, showLoad = true) => apiFetch('PUT',    endpoint, body, showLoad);
const apiDelete = (endpoint, showLoad = true)       => apiFetch('DELETE', endpoint, null, showLoad);

// ── Courses ───────────────────────────────────────
const coursesAPI = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return apiGet(`/courses${q ? '?' + q : ''}`);
  },
  getById: (id) => apiGet(`/courses/${id}`),
};

// ── Faculty ───────────────────────────────────────
const facultyAPI = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return apiGet(`/faculty${q ? '?' + q : ''}`);
  },
  getById: (id) => apiGet(`/faculty/${id}`),
};

// ── Auth ──────────────────────────────────────────
const authAPI = {
  signup: (data) => apiPost('/auth/signup', data),
  login:  (data) => apiPost('/auth/login',  data),
  getMe:  ()     => apiGet('/auth/me'),
  updateMe: (data) => apiPut('/auth/me', data),
};

// ── Subscription ──────────────────────────────────
const subscriptionAPI = {
  getPlans: () => apiGet('/subscription/plans'),
  buy: (data) => apiPost('/subscription/buy', data),
};

// ── Progress ──────────────────────────────────────
const progressAPI = {
  get:    (userId)       => apiGet(`/progress/${userId}`),
  update: (userId, data) => apiPut(`/progress/${userId}`, data),
  report: (userId)       => apiGet(`/progress/${userId}/report`),
};

// ── Quiz ──────────────────────────────────────────
const quizAPI = {
  getByCourse: (courseId) => apiGet(`/quiz/${courseId}`),
  submit:      (data)     => apiPost('/quiz/submit', data),
  results:     (userId)   => apiGet(`/quiz/results/${userId}`),
};

// ── PYQ ───────────────────────────────────────────
const pyqAPI = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return apiGet(`/pyq${q ? '?' + q : ''}`);
  },
  getById: (id) => apiGet(`/pyq/${id}`),
};

// ── Syllabus ──────────────────────────────────────
const syllabusAPI = {
  get:    (examType) => apiGet(`/syllabus/${examType}`),
  update: (data)     => apiPut('/syllabus/update', data),
};

window.api = { coursesAPI, facultyAPI, authAPI, subscriptionAPI, progressAPI, quizAPI, pyqAPI, syllabusAPI };
