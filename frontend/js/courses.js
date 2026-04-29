// =====================================================
//  courses.js — Fetch & render courses from API
// =====================================================

const examIconMap = {
  JEE:  { icon: 'science',         bg: 'linear-gradient(135deg,#FF6200,#ff8c42)', badge: '' },
  UPSC: { icon: 'account_balance',  bg: 'linear-gradient(135deg,#0A1628,#1e3a5f)', badge: 'upsc-badge' },
  CA:   { icon: 'calculate',        bg: 'linear-gradient(135deg,#1a237e,#283593)', badge: 'ca-badge' },
  NDA:  { icon: 'shield',           bg: 'linear-gradient(135deg,#4a1942,#7b2d8b)', badge: '' },
  SSC:  { icon: 'assignment',       bg: 'linear-gradient(135deg,#1e3a5f,#2d5a8e)', badge: '' },
  GATE: { icon: 'engineering',      bg: 'linear-gradient(135deg,#004d40,#00695c)', badge: '' },
  NEET: { icon: 'biotech',          bg: 'linear-gradient(135deg,#b71c1c,#c62828)', badge: '' },
  'Classes 6-12': { icon: 'school', bg: 'linear-gradient(135deg,#1b5e20,#2e7d32)', badge: '' },
};

const renderStars = (rating) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  let stars = '⭐'.repeat(full);
  if (half) stars += '½';
  return `${stars} <strong>${rating}</strong>`;
};

const renderCourseCard = (course) => {
  const meta = examIconMap[course.examType] || { icon: 'school', bg: '#0A1628', badge: '' };
  const discount = course.originalPrice > course.price
    ? Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)
    : 0;

  return `
    <div class="course-card-h" data-category="${course.examType.toLowerCase()}">
      <div class="course-card-h-left" style="background:${meta.bg}">
        <span class="material-icons">${meta.icon}</span>
      </div>
      <div class="course-card-h-body">
        <span class="course-badge ${meta.badge}">${course.examType}</span>
        <h3>${course.title}</h3>
        <p class="course-teacher">
          <span class="material-icons">person</span>
          ${course.instructor?.name || 'Expert Faculty'} &nbsp;•&nbsp; ${course.instructor?.role || ''}
        </p>
        <div class="course-meta">
          <span><span class="material-icons">schedule</span> ${course.duration}</span>
          <span><span class="material-icons">bar_chart</span> ${course.level}</span>
          <span><span class="material-icons">translate</span> ${course.language}</span>
          <span><span class="material-icons">people</span> ${course.enrolledCount.toLocaleString('en-IN')} enrolled</span>
        </div>
        <div class="course-footer">
          <div>
            <span class="course-price">₹${course.price.toLocaleString('en-IN')}</span>
            ${course.originalPrice > course.price
              ? `<span style="text-decoration:line-through;color:#999;font-size:13px;margin-left:8px;">₹${course.originalPrice.toLocaleString('en-IN')}</span>
                 <span class="save-badge" style="margin-left:6px;">${discount}% off</span>`
              : ''}
          </div>
          <a href="signup.html" class="btn-enroll">Enroll Now</a>
        </div>
      </div>
    </div>
  `;
};

const renderSkeletons = (count = 4) => {
  return Array(count).fill(`
    <div class="course-card-h skeleton-card" style="min-height:140px;">
      <div style="width:140px;background:#e9ecef;border-radius:var(--radius) 0 0 var(--radius);"></div>
      <div style="padding:20px 24px;flex:1;display:flex;flex-direction:column;gap:12px;">
        <div class="skeleton" style="height:14px;width:60px;border-radius:4px;"></div>
        <div class="skeleton" style="height:18px;width:80%;border-radius:4px;"></div>
        <div class="skeleton" style="height:13px;width:40%;border-radius:4px;"></div>
        <div class="skeleton" style="height:13px;width:70%;border-radius:4px;"></div>
      </div>
    </div>
  `).join('');
};

document.addEventListener('DOMContentLoaded', async () => {
  const grid      = document.getElementById('coursesGrid');
  const countEl   = document.getElementById('courseCount');
  const searchBox = document.getElementById('courseSearch');
  const clearBtn  = document.getElementById('clearFilters');

  if (!grid) return;

  let allCourses = [];
  let activeFilters = { exam: '', language: '' };

  // Fetch & render
  const loadCourses = async (params = {}) => {
    grid.innerHTML = renderSkeletons(4);
    try {
      const res = await window.api.coursesAPI.getAll(params);
      allCourses = res.data;
      renderCourses(allCourses);
      if (countEl) countEl.textContent = `Showing ${allCourses.length} course${allCourses.length !== 1 ? 's' : ''}`;
    } catch (e) {
      grid.innerHTML = `<p style="color:#999;padding:20px;">Failed to load courses. Please try again.</p>`;
    }
  };

  const renderCourses = (courses) => {
    if (!courses.length) {
      grid.innerHTML = `<div style="text-align:center;padding:48px;color:#999;">
        <span class="material-icons" style="font-size:48px;display:block;margin-bottom:12px;">search_off</span>
        No courses found matching your filters.
      </div>`;
      return;
    }
    grid.innerHTML = courses.map(renderCourseCard).join('');
    // Re-attach scroll reveal
    if (window.observeCards) window.observeCards();
  };

  // Filter sidebar checkboxes
  document.querySelectorAll('.filter-option input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      const examChecked = [...document.querySelectorAll('#examOptions input:checked')].map(i => i.value);
      const langChecked = [...document.querySelectorAll('#langOptions input:checked')].map(i => i.value);

      const params = {};
      if (examChecked.length === 1) params.exam = examChecked[0].toUpperCase();
      if (langChecked.length === 1) {
        const langMap = { hindi: 'Hindi', english: 'English', bilingual: 'Hinglish' };
        params.language = langMap[langChecked[0]] || langChecked[0];
      }
      loadCourses(params);
    });
  });

  // Search (client-side on loaded data)
  if (searchBox) {
    searchBox.addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase();
      const filtered = allCourses.filter(c =>
        c.title.toLowerCase().includes(term) ||
        c.examType.toLowerCase().includes(term) ||
        c.subject.toLowerCase().includes(term) ||
        (c.instructor?.name || '').toLowerCase().includes(term)
      );
      renderCourses(filtered);
      if (countEl) countEl.textContent = `Showing ${filtered.length} course${filtered.length !== 1 ? 's' : ''}`;
    });
  }

  // Clear filters
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      document.querySelectorAll('.filter-option input').forEach(i => i.checked = false);
      if (searchBox) searchBox.value = '';
      loadCourses();
    });
  }

  // Initial load
  await loadCourses();

  // Homepage featured courses
  const homepageGrid = document.querySelector('.courses-grid');
  if (homepageGrid) {
    try {
      const res = await window.api.coursesAPI.getAll({ featured: 'true', limit: 3 });
      if (res.data.length) {
        homepageGrid.innerHTML = res.data.map(course => {
          const meta = examIconMap[course.examType] || { icon: 'school', bg: '#0A1628', badge: '' };
          return `
            <div class="course-card ${course.isFeatured ? 'featured' : ''}">
              <div class="course-badge ${meta.badge}">${course.examType}</div>
              <div class="course-thumb" style="background:${meta.bg}">
                <span class="material-icons course-icon-big">${meta.icon}</span>
              </div>
              <div class="course-body">
                <h3>${course.title}</h3>
                <p class="course-teacher"><span class="material-icons">person</span> By ${course.instructor?.name || 'Expert Faculty'}</p>
                <div class="course-footer">
                  <span class="course-price">₹${course.price.toLocaleString('en-IN')}</span>
                  <a href="signup.html" class="btn-enroll">Enroll Now</a>
                </div>
              </div>
            </div>
          `;
        }).join('');
      }
    } catch {}
  }
});
