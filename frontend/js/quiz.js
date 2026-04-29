// =====================================================
//  quiz.js — Interactive Quiz & Practice Controller
// =====================================================

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.authUtils.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  // Element Refs
  const els = {
    title: document.getElementById('quizTitle'),
    timeDisplay: document.getElementById('timeDisplay'),
    navGrid: document.getElementById('qNavGrid'),
    submitBtn: document.getElementById('submitQuizBtn'),
    
    loader: document.getElementById('loader'),
    questionArea: document.getElementById('questionArea'),
    qCurrentIndex: document.getElementById('qCurrentIndex'),
    qTotal: document.getElementById('qTotal'),
    qMarks: document.getElementById('qMarks'),
    qText: document.getElementById('qText'),
    qOptions: document.getElementById('qOptions'),
    
    btnPrev: document.getElementById('btnPrev'),
    btnClear: document.getElementById('btnClear'),
    btnNext: document.getElementById('btnNext'),
    
    resultsScreen: document.getElementById('resultsScreen'),
    quizContainer: document.getElementById('quizContainer'),
    resPercentage: document.getElementById('resPercentage'),
    resScore: document.getElementById('resScore'),
    resCorrect: document.getElementById('resCorrect'),
    resWrong: document.getElementById('resWrong')
  };

  let currentQuiz = null;
  let questions = [];
  let currentIdx = 0;
  let userAnswers = []; // Array of { questionIndex, selected }
  let timerInterval = null;
  let timeTaken = 0;

  // ── 1. Fetch Quiz Data ───────────────────────────
  try {
    const urlParams = new URLSearchParams(window.location.search);
    let courseId = urlParams.get('courseId');

    if (!courseId) {
      // Fallback: fetch user's courses and pick the first one with a quiz
      const coursesRes = await window.api.coursesAPI.getAll();
      if (coursesRes.data && coursesRes.data.length > 0) {
        courseId = coursesRes.data[0]._id;
      }
    }

    if (!courseId) throw new Error("No course specified for quiz.");

    const res = await window.api.quizAPI.getByCourse(courseId);
    currentQuiz = res.data;
    questions = currentQuiz.questions || [];
    
    // Initialize answers array
    userAnswers = questions.map((_, i) => ({ questionIndex: i, selected: -1 }));

    els.title.innerHTML = `<span class="material-icons" style="color:var(--saffron);">quiz</span> ${currentQuiz.title}`;
    els.loader.style.display = 'none';
    els.questionArea.style.display = 'flex';
    
    initNavGrid();
    startTimer(currentQuiz.durationMinutes || 30);
    renderQuestion(0);

    // Join real-time room for this quiz
    setTimeout(() => {
      if (window.socket) {
        window.socket.emit('join-quiz', currentQuiz._id);
      }
    }, 1000); // Give socket time to init

  } catch (err) {
    els.loader.innerHTML = `<span class="material-icons" style="color:var(--error);font-size:40px;">error_outline</span><p>${err.message || 'Failed to load quiz'}</p>`;
    console.error(err);
  }

  // ── 2. Timer Logic ───────────────────────────────
  function startTimer(minutes) {
    let secondsLeft = minutes * 60;
    
    const updateDisplay = () => {
      const m = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
      const s = (secondsLeft % 60).toString().padStart(2, '0');
      els.timeDisplay.textContent = `${m}:${s}`;
      
      if (secondsLeft <= 60) {
        els.timeDisplay.parentElement.classList.add('danger');
      }
    };

    updateDisplay();
    
    timerInterval = setInterval(() => {
      secondsLeft--;
      timeTaken++;
      updateDisplay();
      
      if (secondsLeft <= 0) {
        clearInterval(timerInterval);
        submitQuiz(); // Auto submit
      }
    }, 1000);
  }

  // ── 3. Question Rendering ────────────────────────
  function renderQuestion(idx) {
    if (idx < 0 || idx >= questions.length) return;
    currentIdx = idx;
    const q = questions[idx];
    const ans = userAnswers[idx].selected;

    els.qCurrentIndex.textContent = idx + 1;
    els.qTotal.textContent = questions.length;
    els.qMarks.textContent = `+${q.marks || 4} / -${q.negativeMarks || 1} Marks`;
    els.qText.textContent = q.question;

    els.qOptions.innerHTML = q.options.map((opt, i) => `
      <label class="option-label ${ans === i ? 'selected' : ''}">
        <input type="radio" name="q_option" value="${i}" ${ans === i ? 'checked' : ''} onchange="selectOption(${i})">
        ${opt}
      </label>
    `).join('');

    // Button states
    els.btnPrev.disabled = idx === 0;
    els.btnPrev.style.opacity = idx === 0 ? '0.5' : '1';
    
    if (idx === questions.length - 1) {
      els.btnNext.innerHTML = 'Review <span class="material-icons" style="font-size:18px;">done_all</span>';
    } else {
      els.btnNext.innerHTML = 'Next <span class="material-icons" style="font-size:18px;">arrow_forward</span>';
    }

    updateNavGridStyles();
  }

  window.selectOption = (optIndex) => {
    userAnswers[currentIdx].selected = optIndex;
    renderQuestion(currentIdx); // Re-render to highlight selected
  };

  // ── 4. Navigation Handlers ───────────────────────
  els.btnNext.addEventListener('click', () => {
    if (currentIdx < questions.length - 1) renderQuestion(currentIdx + 1);
  });

  els.btnPrev.addEventListener('click', () => {
    if (currentIdx > 0) renderQuestion(currentIdx - 1);
  });

  els.btnClear.addEventListener('click', () => {
    userAnswers[currentIdx].selected = -1;
    renderQuestion(currentIdx);
  });

  // ── 5. Nav Grid (Sidebar) ────────────────────────
  function initNavGrid() {
    els.navGrid.innerHTML = questions.map((_, i) => `
      <button class="q-btn" id="navBtn_${i}" onclick="goToQuestion(${i})">${i + 1}</button>
    `).join('');
  }

  window.goToQuestion = (idx) => renderQuestion(idx);

  function updateNavGridStyles() {
    questions.forEach((_, i) => {
      const btn = document.getElementById(`navBtn_${i}`);
      if (!btn) return;
      btn.className = 'q-btn';
      if (userAnswers[i].selected !== -1) btn.classList.add('answered');
      if (i === currentIdx) btn.classList.add('active');
    });
  }

  // ── 6. Submit Logic ──────────────────────────────
  els.submitBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to submit the quiz?')) {
      submitQuiz();
    }
  });

  async function submitQuiz() {
    clearInterval(timerInterval);
    els.submitBtn.disabled = true;
    els.submitBtn.innerHTML = 'Submitting...';

    // Filter out unanswered before sending
    const payload = {
      quizId: currentQuiz._id,
      timeTaken,
      answers: userAnswers.filter(a => a.selected !== -1)
    };

    try {
      const res = await window.api.quizAPI.submit(payload);
      showResults(res.data);
    } catch (err) {
      window.showToast('Failed to submit quiz. Please try again.', 'error');
      els.submitBtn.disabled = false;
      els.submitBtn.innerHTML = 'Submit Quiz';
    }
  }

  // ── 7. Results Screen ────────────────────────────
  function showResults(data) {
    els.quizContainer.style.display = 'none';
    els.timeDisplay.parentElement.style.display = 'none';
    els.resultsScreen.style.display = 'block';

    els.resPercentage.textContent = `${data.percentage}%`;
    els.resPercentage.parentElement.style.borderColor = data.passed ? '#27ae60' : '#e74c3c';
    
    els.resScore.textContent = `${data.score} / ${data.totalMarks}`;
    
    const correct = data.results.filter(r => r.isCorrect).length;
    const answered = data.results.filter(r => r.selected !== -1).length;
    
    els.resCorrect.textContent = correct;
    els.resWrong.textContent = answered - correct;
    
    if (data.passed) {
      window.showToast('Congratulations! You passed the quiz! 🎉', 'success');
    } else {
      window.showToast('You failed the quiz. Better luck next time! 💡', 'error');
    }
  }
});
