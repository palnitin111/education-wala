/* ===================================================
   Education Wala — app.js
   Handles: navbar scroll, mobile menu, countdown,
   filter toggles, FAQ, billing toggle, form validation,
   password strength, toast notifications.
=================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ------ DARK MODE TOGGLE ------ */
  const darkModeToggle = document.getElementById('darkModeToggle');
  const icon = darkModeToggle?.querySelector('.material-icons');
  
  // Check local storage or system preference
  const isDark = localStorage.getItem('theme') === 'dark' || 
                 (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  if (isDark) {
    document.body.classList.add('dark');
    if (icon) icon.textContent = 'light_mode';
  }

  if (darkModeToggle) {
    darkModeToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark');
      const isNowDark = document.body.classList.contains('dark');
      localStorage.setItem('theme', isNowDark ? 'dark' : 'light');
      if (icon) icon.textContent = isNowDark ? 'light_mode' : 'dark_mode';
    });
  }

  /* ------ NAVBAR SCROLL ------ */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    });
  }

  /* ------ MOBILE HAMBURGER ------ */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      hamburger.classList.toggle('active');
    });
    // close on link click
    document.querySelectorAll('.navbar a').forEach(a => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('active');
      });
    });
  }

  /* ------ COUNTDOWN TIMER ------ */
  const cdDays  = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins  = document.getElementById('cd-mins');
  const cdSecs  = document.getElementById('cd-secs');
  if (cdDays) {
    const target = new Date();
    target.setDate(target.getDate() + 3);
    target.setHours(target.getHours() + 14);
    target.setMinutes(target.getMinutes() + 45);

    const pad = n => String(n).padStart(2, '0');
    setInterval(() => {
      const diff = target - Date.now();
      if (diff <= 0) return;
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      cdDays.textContent  = pad(d);
      cdHours.textContent = pad(h);
      cdMins.textContent  = pad(m);
      cdSecs.textContent  = pad(s);
    }, 1000);
  }

  /* ------ FILTER TOGGLES (Courses page) ------ */
  ['examToggle','subjectToggle','langToggle'].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    const targetId = id.replace('Toggle','Options');
    const panel = document.getElementById(targetId);
    btn.addEventListener('click', () => {
      panel.classList.toggle('open');
      btn.querySelector('.material-icons').style.transform =
        panel.classList.contains('open') ? 'rotate(180deg)' : '';
    });
  });

  /* ------ CLEAR FILTERS ------ */
  const clearBtn = document.getElementById('clearFilters');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      document.querySelectorAll('.filter-option input').forEach(c => c.checked = false);
      filterCourses('');
    });
  }

  /* ------ COURSE SEARCH ------ */
  const courseSearch = document.getElementById('courseSearch');
  if (courseSearch) {
    courseSearch.addEventListener('input', (e) => filterCourses(e.target.value));
  }

  function filterCourses(q) {
    const cards = document.querySelectorAll('.course-card-h');
    let visible = 0;
    const term = q.toLowerCase();
    cards.forEach(card => {
      const text = card.textContent.toLowerCase();
      const show = text.includes(term);
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    const count = document.getElementById('courseCount');
    if (count) count.textContent = `Showing ${visible} course${visible !== 1 ? 's' : ''}`;
  }

  /* ------ LOAD MORE COURSES ------ */
  const loadMoreBtn = document.getElementById('loadMore');
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      showToast('All courses loaded!', 'success');
      loadMoreBtn.textContent = 'All Courses Loaded ✓';
      loadMoreBtn.disabled = true;
      loadMoreBtn.style.opacity = '0.6';
    });
  }

  /* ------ FAQ ACCORDION ------ */
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const answer = btn.nextElementSibling;
      const isOpen = answer.classList.contains('open');
      // close all
      document.querySelectorAll('.faq-a').forEach(a => a.classList.remove('open'));
      document.querySelectorAll('.faq-q').forEach(b => b.classList.remove('open'));
      if (!isOpen) {
        answer.classList.add('open');
        btn.classList.add('open');
      }
    });
  });

  /* ------ BILLING TOGGLE (Subscription page) ------ */
  const billingBtn   = document.getElementById('billingToggle');
  const monthlyLabel = document.getElementById('monthlyLabel');
  const yearlyLabel  = document.getElementById('yearlyLabel');
  if (billingBtn) {
    let isYearly = false;
    billingBtn.addEventListener('click', () => {
      isYearly = !isYearly;
      billingBtn.classList.toggle('on', isYearly);
      billingBtn.setAttribute('aria-checked', isYearly);
      monthlyLabel.classList.toggle('active', !isYearly);
      yearlyLabel.classList.toggle('active', isYearly);

      document.querySelectorAll('.price-amount').forEach(el => {
        el.textContent = isYearly
          ? el.dataset.yearly
          : el.dataset.monthly;
      });
      document.querySelectorAll('.price-period').forEach(el => {
        el.textContent = isYearly ? '/year' : '/month';
      });
    });
  }

  /* ------ PASSWORD VISIBILITY TOGGLE ------ */
  ['toggleLoginPwd','toggleSignupPwd'].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      const icon  = btn.querySelector('.material-icons');
      if (input.type === 'password') {
        input.type = 'text';
        icon.textContent = 'visibility_off';
      } else {
        input.type = 'password';
        icon.textContent = 'visibility';
      }
    });
  });

  /* ------ PASSWORD STRENGTH ------ */
  const signupPwd = document.getElementById('signupPassword');
  const strengthFill  = document.getElementById('strengthFill');
  const strengthLabel = document.getElementById('strengthLabel');
  if (signupPwd && strengthFill) {
    signupPwd.addEventListener('input', () => {
      const val = signupPwd.value;
      let score = 0;
      if (val.length >= 8)  score++;
      if (/[A-Z]/.test(val)) score++;
      if (/[0-9]/.test(val)) score++;
      if (/[^A-Za-z0-9]/.test(val)) score++;

      const pct   = ['0%','25%','50%','75%','100%'][score];
      const color = ['','#e53935','#fb8c00','#f9a825','#43a047'][score];
      const label = ['','Weak','Fair','Good','Strong'][score];

      strengthFill.style.width = pct;
      strengthFill.style.background = color;
      if (strengthLabel) {
        strengthLabel.textContent = val.length ? label : '';
        strengthLabel.style.color = color;
      }
    });
  }

  // Login & Signup forms are handled by inline scripts in login.html/signup.html
  // which call window.authUtils.login() and window.authUtils.signup() from auth.js

  /* ------ SOCIAL AUTH BUTTONS ------ */
  ['googleLogin','phoneLogin','googleSignup','phoneSignup'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => showToast('Feature coming soon!', 'success'));
  });

  /* ------ SMOOTH SCROLL for anchor links ------ */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ------ SCROLL REVEAL (lightweight) ------ */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity    = '1';
        entry.target.style.transform  = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(
    '.exam-card, .feature-card, .course-card, .course-card-h, .faculty-card, .plan-card'
  ).forEach(el => {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });

  /* ------ TOAST ------ */
  function showToast(message, type = 'success') {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    const icon = type === 'success' ? 'check_circle' : 'error';
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="material-icons">${icon}</span><span>${message}</span>`;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('show'));
    });
    setTimeout(() => toast.classList.remove('show'), 3500);
  }

  window.showToast = showToast;

  /* ------ REAL-TIME SOCKET.IO ------ */
  function initSocket() {
    if (!window.authUtils || !window.authUtils.isLoggedIn()) return;
    
    // Dynamically load Socket.io client script
    const script = document.createElement('script');
    script.src = 'https://cdn.socket.io/4.7.2/socket.io.min.js';
    script.async = true;
    script.onload = () => {
      if (typeof io !== 'undefined') {
        const socket = io('http://localhost:5000');
        window.socket = socket;

        socket.on('connect', () => {
          console.log('✅ Connected to real-time server:', socket.id);
          const user = window.authUtils.getUser();
          if (user && user._id) {
            socket.emit('join-user', user._id);
          }
        });

        // Listen for global notifications
        socket.on('notification', (data) => {
          if (window.showToast) {
            window.showToast(`${data.title ? `<strong>${data.title}</strong><br>` : ''}${data.message}`, data.type || 'info');
          }
        });

        // Listen for leaderboard updates (used in quiz)
        socket.on('leaderboard-update', (data) => {
          if (window.showToast) {
            window.showToast(`🔥 ${data.name} just scored ${data.percentage}%!`, 'success');
          }
          if (typeof window.updateLeaderboardUI === 'function') {
            window.updateLeaderboardUI(data);
          }
        });
      }
    };
    document.body.appendChild(script);
  }

  // Initialize socket after a short delay so main content loads first
  setTimeout(initSocket, 500);

});
