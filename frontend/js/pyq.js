// =====================================================
//  pyq.js — Previous Year Questions Controller
// =====================================================

document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('pyqGrid');
  const loader = document.getElementById('loadingPyq');
  const examFilter = document.getElementById('examFilter');
  const yearFilter = document.getElementById('yearFilter');

  let allPapers = [];

  // ── Fetch PYQs ───────────────────────────────────
  try {
    const res = await window.api.pyqAPI.getAll();
    allPapers = res.data;
    loader.style.display = 'none';
    grid.style.display = 'grid';
    renderPapers(allPapers);
  } catch (err) {
    loader.innerHTML = `<span class="material-icons" style="color:var(--error);font-size:40px;">error_outline</span><p>Failed to load PYQs. Please try again.</p>`;
    console.error('PYQ Load Error:', err);
  }

  // ── Render Function ──────────────────────────────
  function renderPapers(papers) {
    if (!papers.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:#888;">No previous year papers found matching your criteria.</div>`;
      return;
    }

    grid.innerHTML = papers.map(p => `
      <div class="pyq-card">
        <span class="pyq-tag">${p.examType}</span>
        <h3>${p.title}</h3>
        <div class="pyq-meta">
          <span><span class="material-icons">calendar_today</span> ${p.year}</span>
          <span><span class="material-icons">description</span> ${p.questions?.length || 0} Questions</span>
        </div>
        <div class="pyq-actions">
          <button class="btn-primary" style="flex:1;padding:8px 0;font-size:13px;" onclick="startPyq('${p._id}')">Start Practice</button>
          ${p.pdfUrl ? `<a href="${p.pdfUrl}" target="_blank" class="btn-outline"><span class="material-icons" style="font-size:16px;">picture_as_pdf</span> PDF</a>` : ''}
        </div>
      </div>
    `).join('');
  }

  // ── Filters ──────────────────────────────────────
  function applyFilters() {
    const exam = examFilter.value;
    const year = yearFilter.value;

    let filtered = allPapers;
    if (exam) filtered = filtered.filter(p => p.examType === exam);
    if (year) filtered = filtered.filter(p => p.year === parseInt(year));

    renderPapers(filtered);
  }

  examFilter.addEventListener('change', applyFilters);
  yearFilter.addEventListener('change', applyFilters);

  // ── Start Practice Handler ───────────────────────
  window.startPyq = (id) => {
    if (!window.authUtils.isLoggedIn()) {
      window.showToast('Please login to practice PYQs', 'error');
      setTimeout(() => window.location.href = 'login.html', 1500);
      return;
    }
    // For now, redirect to a generic practice page or quiz interface
    window.location.href = `quiz.html?pyqId=${id}`;
  };
});
