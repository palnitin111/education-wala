// =====================================================
//  dashboard.js — Student Dashboard Logic
// =====================================================

const examIconMap = {
  JEE:  { icon: 'science',        bg: 'linear-gradient(135deg,#FF6200,#ff8c42)' },
  UPSC: { icon: 'account_balance', bg: 'linear-gradient(135deg,#0A1628,#1e3a5f)' },
  CA:   { icon: 'calculate',       bg: 'linear-gradient(135deg,#1a237e,#283593)' },
  NDA:  { icon: 'shield',          bg: 'linear-gradient(135deg,#4a1942,#7b2d8b)' },
  SSC:  { icon: 'assignment',      bg: 'linear-gradient(135deg,#1e3a5f,#2d5a8e)' },
};

// ── Sidebar Navigation ────────────────────────────
const initSidebarNav = () => {
  const items = document.querySelectorAll('.dash-nav-item[data-section]');
  const sections = document.querySelectorAll('.dash-section');

  const showSection = (id) => {
    sections.forEach(s => s.classList.toggle('active', s.id === id));
    items.forEach(i => i.classList.toggle('active', i.dataset.section === id));
  };

  items.forEach(item => {
    item.addEventListener('click', () => {
      showSection(item.dataset.section);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  showSection('overview');
};

// ── Render Stats ──────────────────────────────────
const renderStats = (progress) => {
  const enrolled   = progress.enrolledCourses?.length || 0;
  const quizzes    = progress.quizHistory?.length || 0;
  const totalMins  = progress.totalStudyTime || 0;
  const hours      = Math.floor(totalMins / 60);
  const streak     = progress.streak?.current || 0;

  const avgScore = quizzes > 0
    ? Math.round(progress.quizHistory.reduce((s, q) => s + (q.percentage || 0), 0) / quizzes)
    : 0;

  // Update welcome streak
  const streakEl = document.getElementById('dashStreak');
  if (streakEl) streakEl.textContent = streak;

  // Stats cards
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('statStudyHours',  `${hours}h`);
  set('statEnrolled',    enrolled);
  set('statQuizzes',     quizzes);
  set('statAvgScore',    `${avgScore}%`);
  set('overallPct',      `${progress.overallPercentage || 0}%`);
};

// ── Render Enrolled Courses ───────────────────────
const renderEnrolledCourses = (enrolledCourses) => {
  const el = document.getElementById('enrolledList');
  if (!el) return;

  if (!enrolledCourses?.length) {
    el.innerHTML = `
      <div class="empty-state">
        <span class="material-icons">school</span>
        <p>No courses enrolled yet.</p>
        <a href="courses.html" class="btn-primary" style="display:inline-flex;gap:6px;text-decoration:none;">
          <span class="material-icons" style="font-size:16px;">explore</span> Browse Courses
        </a>
      </div>`;
    return;
  }

  el.innerHTML = enrolledCourses.map(c => {
    const course  = c.courseId || {};
    const examType = course.examType || 'JEE';
    const meta = examIconMap[examType] || { icon: 'school', bg: '#0A1628' };
    const pct  = c.percentage || 0;
    return `
      <div class="enrolled-item">
        <div class="enrolled-icon" style="background:${meta.bg}">
          <span class="material-icons">${meta.icon}</span>
        </div>
        <div class="enrolled-info">
          <h4>${course.title || 'Course'}</h4>
          <div class="progress-bar-wrap">
            <div class="progress-bar-fill" style="width:${pct}%"></div>
          </div>
          <div class="progress-meta">
            ${c.lessonsCompleted || 0} / ${c.totalLessons || 0} lessons &nbsp;•&nbsp; Last watched: ${c.lastWatched ? new Date(c.lastWatched).toLocaleDateString('en-IN') : 'N/A'}
          </div>
        </div>
        <div class="progress-pct">${pct}%</div>
      </div>
    `;
  }).join('');
};

// ── Render Quiz History ───────────────────────────
const renderQuizHistory = (quizHistory) => {
  const tbody = document.getElementById('quizHistoryBody');
  if (!tbody) return;

  if (!quizHistory?.length) {
    const table = tbody.closest('table');
    if (table) {
      table.parentNode.innerHTML = `
        <div class="empty-state">
          <span class="material-icons">quiz</span>
          <p>No quizzes attempted yet.</p>
          <a href="courses.html" class="btn-outline" style="display:inline-flex;gap:6px;text-decoration:none;padding:8px 16px;border-radius:8px;">Start Learning</a>
        </div>`;
    }
    return;
  }

  tbody.innerHTML = quizHistory.slice().reverse().slice(0, 10).map(q => {
    const passed = q.percentage >= 33;
    const date   = q.completedAt ? new Date(q.completedAt).toLocaleDateString('en-IN') : 'N/A';
    return `
      <tr>
        <td>${q.quizId?.title || 'Quiz'}</td>
        <td>${q.quizId?.examType || '—'}</td>
        <td>${q.score} / ${q.totalMarks}</td>
        <td><span class="score-pill ${passed ? 'pass' : 'fail'}">${q.percentage}%</span></td>
        <td>${date}</td>
      </tr>
    `;
  }).join('');
};

// ── Render Streak Calendar (last 35 days) ─────────
const renderStreakCalendar = (progress) => {
  const el = document.getElementById('streakCalendar');
  if (!el) return;

  const days = 35;
  const today = new Date();
  const lastStudyDate = progress.streak?.lastStudyDate ? new Date(progress.streak.lastStudyDate) : null;
  const currentStreak = progress.streak?.current || 0;

  const cells = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);

    let cls = '';
    if (lastStudyDate) {
      const diffDays = Math.floor((lastStudyDate - d) / (1000*60*60*24));
      if (diffDays >= 0 && diffDays < currentStreak) cls = 'active';
      else if (diffDays >= 0 && diffDays < currentStreak + 5) cls = 'partial';
    }

    const label = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    cells.push(`<div class="streak-day ${cls}" title="${label}"></div>`);
  }
  el.innerHTML = cells.join('');
};

// ── Render Subject Performance ────────────────────
const renderSubjectPerformance = (subjectPerformance) => {
  const el = document.getElementById('subjectPerf');
  if (!el || !subjectPerformance?.length) return;

  el.innerHTML = subjectPerformance.slice(0, 5).map(s => {
    const pct = Math.min(100, Math.round((s.correct / (s.total || 1)) * 100));
    return `
      <div style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;">
          <span>${s.subject}</span>
          <strong>${pct}%</strong>
        </div>
        <div class="progress-bar-wrap">
          <div class="progress-bar-fill" style="width:${pct}%;background:${pct >= 70 ? '#27ae60' : pct >= 40 ? '#f39c12' : '#e74c3c'}"></div>
        </div>
      </div>
    `;
  }).join('');
};

// ── Main Init ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  // Guard: require login
  if (!window.authUtils?.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  const user = window.authUtils.getUser();

  // Populate user info
  const nameEls = document.querySelectorAll('.dash-user-name');
  nameEls.forEach(el => el.textContent = user?.name || 'Student');

  const greetEl = document.getElementById('dashGreet');
  if (greetEl) {
    const hour = new Date().getHours();
    const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    greetEl.textContent = `${greet}, ${user?.name?.split(' ')[0] || 'Student'}! 👋`;
  }

  const planEl = document.getElementById('dashPlan');
  if (planEl) planEl.textContent = user?.subscription?.plan || 'free';

  // Avatar
  const avatarEl = document.getElementById('dashAvatar');
  if (avatarEl) avatarEl.textContent = user?.name?.[0]?.toUpperCase() || 'S';

  initSidebarNav();

  // Load progress data
  const progressContainer = document.getElementById('progressLoader');
  if (progressContainer) progressContainer.innerHTML = '';

  try {
    const res = await window.api.progressAPI.get(user._id);
    const progress = res.data;

    renderStats(progress);
    renderEnrolledCourses(progress.enrolledCourses);
    renderQuizHistory(progress.quizHistory);
    renderStreakCalendar(progress);
    renderSubjectPerformance(progress.subjectPerformance);

    // Show upgrade banner if on free plan
    const banner = document.getElementById('upgradeBanner');
    if (banner && (!user.subscription?.plan || user.subscription.plan === 'free')) {
      banner.style.display = 'flex';
    }

  } catch (err) {
    console.error('Dashboard error:', err);
    // Show empty states — no progress yet
    renderStats({ enrolledCourses: [], quizHistory: [], totalStudyTime: 0, streak: { current: 0 } });
    renderEnrolledCourses([]);
    renderQuizHistory([]);
    renderStreakCalendar({ streak: {} });
  }

  // Tab switching via URL hash
  const hash = window.location.hash.replace('#', '');
  if (hash) {
    const item = document.querySelector(`.dash-nav-item[data-section="${hash}"]`);
    if (item) item.click();
  }
});
