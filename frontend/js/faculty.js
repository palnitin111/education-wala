// =====================================================
//  faculty.js — Fetch & render faculty from API
// =====================================================

const renderFacultyCard = (f) => {
  const initials = f.avatarInitials || f.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  return `
    <div class="faculty-card">
      <div class="faculty-avatar" style="background:${f.avatarBg || '#0A1628'}">
        ${f.avatar ? `<img src="${f.avatar}" alt="${f.name}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">` : initials}
      </div>
      <div class="faculty-info">
        <h3>${f.name}</h3>
        <span class="faculty-role">${f.role}</span>
        <div class="faculty-tags">
          ${f.examTags.map(t => `<span class="ftag">${t}</span>`).join('')}
          ${f.subjectTags.slice(0,2).map(t => `<span class="ftag" style="background:#e8f5e9;color:#2e7d32;">${t}</span>`).join('')}
        </div>
        <p>${f.bio || ''}</p>
        <div class="faculty-stats">
          <div><strong>${(f.studentCount||0).toLocaleString('en-IN')}+</strong><span>Students</span></div>
          <div><strong>${f.courseCount||0}</strong><span>Courses</span></div>
          <div><strong>${f.experience}</strong><span>Experience</span></div>
          <div><strong>${f.rating} ⭐</strong><span>Rating</span></div>
        </div>
        <a href="courses.html" class="btn-outline faculty-btn">View Courses</a>
      </div>
    </div>
  `;
};

document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('facultyGrid');
  if (!grid) return;
  grid.innerHTML = Array(4).fill(`<div class="faculty-card"><div style="width:80px;height:80px;border-radius:50%;background:#e9ecef;flex-shrink:0;"></div><div style="flex:1;display:flex;flex-direction:column;gap:10px;"><div class="skeleton" style="height:18px;width:60%;border-radius:4px;"></div><div class="skeleton" style="height:13px;width:40%;border-radius:4px;"></div><div class="skeleton" style="height:80px;width:100%;border-radius:4px;"></div></div></div>`).join('');
  try {
    const res = await window.api.facultyAPI.getAll();
    grid.innerHTML = res.data.length ? res.data.map(renderFacultyCard).join('') : `<p style="color:#999;padding:24px;">No faculty found.</p>`;
  } catch {
    grid.innerHTML = `<p style="color:#999;padding:24px;">Failed to load faculty.</p>`;
  }
});
