/**
 * app.js — Pengendali utama Simulasi CAT SKD CPNS BKN
 * Mengelola alur halaman Awal, Layar Ujian (2 kolom), Hasil & Skor, serta Review & Pembahasan.
 */
(function (global) {
  'use strict';

  var Storage = global.CatStorage;
  var Scoring = global.CatScoring;
  var DefaultQuestions = global.CatDefaultQuestions;
  var Parser = global.CatParser;

  var PdfStore = global.CatPdfStore;

  var OPTION_KEYS = ['A', 'B', 'C', 'D', 'E'];

  // ==================== STATE APLIKASI ====================
  var appState = {
    view: 'home', // 'home' | 'tryout' | 'pdf' | 'history' | 'exam' | 'results' | 'review'
    defaultBank: [],
    customQuestions: [],
    activeDeck: [],
    deckStats: { totalCustom: 0, twkCustom: 0, tiuCustom: 0, tkpCustom: 0 },
    exam: null,
    timerId: null,
    pendingDeleteHistoryId: null,
    quoteIndex: -1,
    pacingFilter: 'slow',
    activePdfId: null,
    activePdfObjectUrl: null,
    cachedPdfs: [],
    swReady: false
  };

  // ==================== UTILITAS DOM & FORMAT ====================
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatParagraphsHtml(text) {
    var parts = String(text || '').split(/\n+/).map(function (p) {
      return p.trim();
    }).filter(Boolean);
    if (parts.length === 0) return '<p></p>';
    return parts.map(function (p) {
      return '<p>' + escapeHtml(p) + '</p>';
    }).join('');
  }

  function isSafeImageUrl(url) {
    if (!url) return false;
    var trimmed = String(url).trim();
    return /^https?:\/\//i.test(trimmed) || /^data:image\/(png|jpeg|jpg|gif|webp|svg\+xml);/i.test(trimmed);
  }

  function switchView(viewName) {
    appState.view = viewName;
    var shellViews = ['home', 'tryout', 'pdf', 'history'];
    var fullViews = ['exam', 'results', 'review'];
    var shell = $('workspace-shell');
    var inShell = shellViews.indexOf(viewName) !== -1;

    if (shell) {
      if (inShell) shell.classList.add('active');
      else shell.classList.remove('active');
    }

    var allViews = shellViews.concat(fullViews);
    for (var i = 0; i < allViews.length; i++) {
      var el = $('view-' + allViews[i]);
      if (el) {
        if (allViews[i] === viewName) el.classList.add('active');
        else el.classList.remove('active');
      }
    }

    if (inShell) {
      var navBtns = document.querySelectorAll('[data-nav-view]');
      for (var n = 0; n < navBtns.length; n++) {
        var target = navBtns[n].getAttribute('data-nav-view');
        if (target === viewName) navBtns[n].classList.add('active');
        else navBtns[n].classList.remove('active');
      }
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function formatDateTimeId(ms) {
    if (!ms) return '-';
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date(ms));
    } catch (e) {
      return new Date(ms).toLocaleString();
    }
  }

  function getFailureReasonText(subtests) {
    var failed = [];
    if (!subtests.TWK.passed) failed.push('TWK');
    if (!subtests.TIU.passed) failed.push('TIU');
    if (!subtests.TKP.passed) failed.push('TKP');
    if (failed.length === 0) return 'Memenuhi seluruh ambang batas';
    if (failed.length === 1) return 'Tidak Lulus - ' + failed[0] + ' di bawah ambang batas';
    if (failed.length === 2) return 'Tidak Lulus - ' + failed[0] + ' & ' + failed[1] + ' di bawah ambang batas';
    return 'Tidak Lulus - TWK, TIU & TKP di bawah ambang batas';
  }

  function openModal(id) {
    var el = $(id);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(id) {
    var el = $(id);
    if (el) el.classList.add('hidden');
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  // ==================== MANAJEMEN BANK SOAL ====================
  function rebuildActiveDeck() {
    var built = Parser.buildExamDeck(appState.customQuestions, appState.defaultBank);
    appState.activeDeck = built.deck;
    appState.deckStats = built.stats;
    renderHomeBankSummary();
    renderCustomPreviewList();
  }

  function renderHomeBankSummary() {
    var stats = appState.deckStats;
    var sourceLabel = $('bank-source-label');
    var statusPill = $('bank-status-pill');
    var customNote = $('bank-custom-note');
    var resetBtn = $('btn-reset-bank');

    $('bank-count-twk').textContent = '30' + (stats.twkCustom > 0 ? ' (' + stats.twkCustom + ' kustom)' : '');
    $('bank-count-tiu').textContent = '35' + (stats.tiuCustom > 0 ? ' (' + stats.tiuCustom + ' kustom)' : '');
    $('bank-count-tkp').textContent = '45' + (stats.tkpCustom > 0 ? ' (' + stats.tkpCustom + ' kustom)' : '');

    if (stats.totalCustom > 0) {
      sourceLabel.textContent = 'Paket Kustom (' + stats.totalCustom + ' soal diimpor)';
      statusPill.textContent = 'Kustom Aktif (110 Soal)';
      customNote.textContent =
        stats.totalCustom < 110
          ? stats.totalCustom + ' soal kustom Anda menempati slot awal masing-masing subtes; ' + (110 - stats.totalCustom) + ' slot lainnya otomatis dilengkapi dari bank soal bawaan.'
          : 'Seluruh 110 soal menggunakan paket soal kustom Anda.';
      customNote.classList.remove('hidden');
      resetBtn.classList.remove('hidden');
    } else {
      sourceLabel.textContent = 'Bank Soal Bawaan (110 Soal)';
      statusPill.textContent = 'Siap (110 Soal)';
      customNote.classList.add('hidden');
      resetBtn.classList.add('hidden');
    }
  }

  function showBankFeedback(message, isError) {
    var box = $('bank-feedback');
    box.textContent = message;
    box.className = 'feedback-banner ' + (isError ? 'feedback-error' : 'feedback-success');
    box.classList.remove('hidden');
  }

  function hideBankFeedback() {
    $('bank-feedback').classList.add('hidden');
  }

  function applyImportedQuestions(list, replaceMode) {
    if (!list || list.length === 0) {
      showBankFeedback('Tidak ada soal valid yang ditemukan.', true);
      return;
    }

    if (replaceMode) {
      appState.customQuestions = list;
    } else {
      appState.customQuestions = appState.customQuestions.concat(list);
    }

    Storage.saveCustomBank(appState.customQuestions);
    rebuildActiveDeck();

    var countTwk = list.filter(function (q) { return q.category === 'TWK'; }).length;
    var countTiu = list.filter(function (q) { return q.category === 'TIU'; }).length;
    var countTkp = list.filter(function (q) { return q.category === 'TKP'; }).length;

    showBankFeedback(
      'Berhasil mengimpor ' + list.length + ' soal (TWK: ' + countTwk + ', TIU: ' + countTiu + ', TKP: ' + countTkp + '). Paket siap diujikan!',
      false
    );
  }

  function renderCustomPreviewList() {
    var container = $('custom-questions-preview');
    var countEl = $('custom-list-count');
    if (!container || !countEl) return;

    var list = appState.customQuestions || [];
    countEl.textContent = String(list.length);

    if (list.length === 0) {
      container.innerHTML = '<div class="muted-text">Belum ada soal kustom. Saat ini ujian menggunakan 110 soal bawaan.</div>';
      return;
    }

    container.innerHTML = '';
    for (var i = 0; i < list.length; i++) {
      (function (idx, q) {
        var row = document.createElement('div');
        row.className = 'custom-preview-item';

        var info = document.createElement('div');
        info.innerHTML =
          '<span class="pill pill-' + q.category.toLowerCase() + '">' + q.category + '</span> ' +
          '<span>' + escapeHtml(q.question.slice(0, 75)) + (q.question.length > 75 ? '...' : '') + '</span>';

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-sm btn-outline-danger';
        delBtn.textContent = 'Hapus';
        delBtn.addEventListener('click', function () {
          appState.customQuestions.splice(idx, 1);
          Storage.saveCustomBank(appState.customQuestions);
          rebuildActiveDeck();
        });

        row.appendChild(info);
        row.appendChild(delBtn);
        container.appendChild(row);
      })(i, list[i]);
    }
  }

  // ==================== SESI UJIAN & TIMER ====================
  function persistExamState() {
    if (!appState.exam) return;
    Storage.saveExamState(appState.exam);
  }

  function stopTimer() {
    if (appState.timerId) {
      clearInterval(appState.timerId);
      appState.timerId = null;
    }
  }

  function updateTimerUI() {
    if (!appState.exam) return;
    var rem = appState.exam.remainingSeconds;
    $('exam-timer-text').textContent = Scoring.formatTimerClock(rem);
    var box = $('exam-timer-box');
    if (rem > 0 && rem < 300) {
      box.classList.add('timer-critical');
    } else {
      box.classList.remove('timer-critical');
    }
  }

  function ensureExamPacingFields(exam, fallbackNow) {
    if (!exam) return;
    if (!exam.questionDurations || typeof exam.questionDurations !== 'object') {
      exam.questionDurations = {};
    }
    if (!exam.questionDurationsMs || typeof exam.questionDurationsMs !== 'object') {
      exam.questionDurationsMs = {};
      var keys = Object.keys(exam.questionDurations);
      for (var i = 0; i < keys.length; i++) {
        exam.questionDurationsMs[keys[i]] = (Number(exam.questionDurations[keys[i]]) || 0) * 1000;
      }
    }
    if (!exam.activeQuestionTickMs) {
      exam.activeQuestionTickMs = fallbackNow || Date.now();
    }
  }

  function flushActiveQuestionTime(nowMs) {
    if (!appState.exam || appState.exam.status !== 'in_progress') return;
    var now = nowMs || Date.now();
    ensureExamPacingFields(appState.exam, now);

    var effectiveNow = appState.exam.endAtMs ? Math.min(now, appState.exam.endAtMs) : now;
    var deltaMs = Math.max(0, effectiveNow - appState.exam.activeQuestionTickMs);
    var q = appState.exam.questions && appState.exam.questions[appState.exam.currentIndex];
    if (q) {
      var num = q.id || (appState.exam.currentIndex + 1);
      var prevMs = Number(appState.exam.questionDurationsMs[num] || 0);
      var nextMs = prevMs + deltaMs;
      appState.exam.questionDurationsMs[num] = nextMs;
      appState.exam.questionDurations[num] = Math.floor(nextMs / 1000);
    }
    appState.exam.activeQuestionTickMs = effectiveNow;
  }

  function updateQuestionPacingUI() {
    if (!appState.exam || !appState.exam.questions) return;
    var pill = $('q-pacing-pill');
    var labelEl = $('q-pacing-label');
    var timeEl = $('q-pacing-time');
    if (!pill || !labelEl || !timeEl) return;

    var q = appState.exam.questions[appState.exam.currentIndex];
    var num = q ? (q.id || (appState.exam.currentIndex + 1)) : (appState.exam.currentIndex + 1);
    var sec = Number((appState.exam.questionDurations && appState.exam.questionDurations[num]) || 0);

    timeEl.textContent = Scoring.formatTimerClock(sec);

    if (sec <= 60) {
      pill.className = 'pacing-pill pacing-neutral';
      labelEl.textContent = 'Durasi soal';
    } else if (sec <= 90) {
      pill.className = 'pacing-pill pacing-warn';
      labelEl.textContent = 'Mulai perhatikan waktu';
    } else {
      pill.className = 'pacing-pill pacing-danger';
      labelEl.textContent = 'Lewat 90 dtk · Tandai ragu & lompat';
    }
  }

  function navigateToQuestionIndex(nextIndex) {
    if (!appState.exam || !appState.exam.questions) return;
    if (nextIndex < 0 || nextIndex >= appState.exam.questions.length) return;
    var now = Date.now();
    flushActiveQuestionTime(now);
    appState.exam.currentIndex = nextIndex;
    appState.exam.activeQuestionTickMs = now;
    persistExamState();
    renderActiveQuestion();
    updateNavStatsAndTiles();
  }

  function startTimerLoop() {
    stopTimer();
    updateTimerUI();
    updateQuestionPacingUI();

    appState.timerId = setInterval(function () {
      if (!appState.exam || appState.exam.status !== 'in_progress') {
        stopTimer();
        return;
      }

      var now = Date.now();
      flushActiveQuestionTime(now);
      var rem = Math.max(0, Math.ceil((appState.exam.endAtMs - now) / 1000));
      appState.exam.remainingSeconds = rem;
      updateTimerUI();
      updateQuestionPacingUI();
      persistExamState();

      if (rem <= 0) {
        finishExam(true);
      }
    }, 1000);
  }

  function startNewExam() {
    var nameInput = $('input-participant-name').value.trim();
    var tryOutInput = $('input-tryout-name') ? $('input-tryout-name').value.trim() : '';
    var nextSeq = Storage.getNextTryOutNumber();
    var tryOutName = tryOutInput || ('TO CAT CPNS ' + nextSeq);
    var participantName = nameInput || 'Peserta Simulasi CAT';
    var totalSeconds = Scoring.CONFIG.EXAM_DURATION_SECONDS;
    var now = Date.now();

    appState.exam = {
      examId: 'to-' + now + '-' + Math.random().toString(36).slice(2, 7),
      status: 'in_progress',
      tryOutName: tryOutName,
      autoSeqNum: tryOutInput ? 0 : nextSeq,
      participantName: participantName,
      currentIndex: 0,
      answers: {},
      flags: {},
      questionDurations: {},
      questionDurationsMs: {},
      activeQuestionTickMs: now,
      totalSeconds: totalSeconds,
      remainingSeconds: totalSeconds,
      startedAtMs: now,
      endAtMs: now + totalSeconds * 1000,
      timedOut: false,
      isHistoryView: false,
      customQuestionsSnapshot: JSON.parse(JSON.stringify(appState.customQuestions || [])),
      questions: JSON.parse(JSON.stringify(appState.activeDeck)),
      result: null
    };

    if ($('input-tryout-name')) $('input-tryout-name').value = '';
    persistExamState();
    enterExamView();
  }

  function resumeSavedExam() {
    var saved = Storage.loadExamState();
    if (!saved) return;

    if (saved.status === 'in_progress') {
      // Hitung ulang sisa waktu berbasis endAtMs agar akurat terhadap waktu sebenarnya
      var now = Date.now();
      var rem = saved.endAtMs ? Math.max(0, Math.ceil((saved.endAtMs - now) / 1000)) : saved.remainingSeconds;
      saved.remainingSeconds = rem;
      ensureExamPacingFields(saved, now);
      appState.exam = saved;
      flushActiveQuestionTime(now);

      if (rem <= 0) {
        finishExam(true);
      } else {
        enterExamView();
      }
    } else if (saved.status === 'finished' && saved.result) {
      appState.exam = saved;
      renderResultsView();
    }
  }

  function enterExamView() {
    $('exam-participant-label').textContent = 'Peserta: ' + appState.exam.participantName;
    renderNavGridSkeleton();
    renderActiveQuestion();
    updateNavStatsAndTiles();
    switchView('exam');
    startTimerLoop();
  }

  // ==================== RENDER LAYAR UJIAN (2 KOLOM) ====================
  function renderNavGridSkeleton() {
    var container = $('question-grid-container');
    container.innerHTML = '';

    var sections = [
      { code: 'TWK', label: 'Nomor 1 – 30 : TWK', start: 1, end: 30 },
      { code: 'TIU', label: 'Nomor 31 – 65 : TIU', start: 31, end: 65 },
      { code: 'TKP', label: 'Nomor 66 – 110 : TKP', start: 66, end: 110 }
    ];

    for (var s = 0; s < sections.length; s++) {
      var sec = sections[s];
      var secDiv = document.createElement('div');
      secDiv.className = 'grid-section';

      var header = document.createElement('div');
      header.className = 'grid-section-label';
      header.textContent = sec.label;
      secDiv.appendChild(header);

      var grid = document.createElement('div');
      grid.className = 'number-grid';

      for (var num = sec.start; num <= sec.end; num++) {
        (function (qNum) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'num-tile';
          btn.id = 'nav-tile-' + qNum;
          btn.textContent = String(qNum);
          btn.setAttribute('aria-label', 'Lompat ke soal nomor ' + qNum);
          btn.addEventListener('click', function () {
            navigateToQuestionIndex(qNum - 1);
            closeMobileNav();
          });
          grid.appendChild(btn);
        })(num);
      }

      secDiv.appendChild(grid);
      container.appendChild(secDiv);
    }
  }

  function updateNavStatsAndTiles() {
    if (!appState.exam) return;
    var questions = appState.exam.questions;
    var answers = appState.exam.answers || {};
    var flags = appState.exam.flags || {};
    var activeNum = appState.exam.currentIndex + 1;

    var answeredCount = 0;
    var flaggedCount = 0;

    for (var i = 0; i < questions.length; i++) {
      var num = questions[i].id || (i + 1);
      var hasAns = Boolean(answers[num]);
      var isFlag = Boolean(flags[num]);

      if (hasAns) answeredCount++;
      if (isFlag) flaggedCount++;

      var tile = $('nav-tile-' + num);
      if (tile) {
        tile.className = 'num-tile';
        if (isFlag) {
          tile.classList.add('tile-flagged');
        } else if (hasAns) {
          tile.classList.add('tile-answered');
        }
        if (num === activeNum) {
          tile.classList.add('tile-active');
        }
      }
    }

    var unansweredCount = questions.length - answeredCount;
    $('stat-answered-count').textContent = String(answeredCount);
    $('stat-unanswered-count').textContent = String(unansweredCount);
    $('stat-flagged-count').textContent = String(flaggedCount);
    $('mobile-progress-summary').textContent = 'Dijawab: ' + answeredCount + ' / ' + questions.length;
  }

  function renderActiveQuestion() {
    if (!appState.exam) return;
    var idx = appState.exam.currentIndex;
    var questions = appState.exam.questions;
    var q = questions[idx];
    var num = q.id || (idx + 1);
    var cat = q.category || Scoring.getCategoryByNumber(num);
    var selectedOpt = appState.exam.answers[num] || null;
    var isFlagged = Boolean(appState.exam.flags[num]);

    // Update Header Indikator Subtes Aktif
    var subtestInfo = Scoring.CONFIG.SUBTESTS[cat];
    var headerBadge = $('exam-active-subtest-badge');
    headerBadge.textContent = cat + ' — ' + subtestInfo.name;
    headerBadge.className = 'subtest-indicator indicator-' + cat.toLowerCase();

    // Update Meta Kartu Soal
    $('q-number-badge').textContent = 'Soal No. ' + num + ' / ' + questions.length;
    var catPill = $('q-category-pill');
    catPill.textContent = cat;
    catPill.className = 'pill pill-' + cat.toLowerCase();
    $('q-topic-pill').textContent = q.topic || cat;

    var statusPill = $('q-status-pill');
    if (isFlagged) {
      statusPill.textContent = selectedOpt ? 'Ragu-ragu (Terjawab ' + selectedOpt + ')' : 'Ditandai Ragu-ragu';
      statusPill.className = 'status-pill status-flagged';
    } else if (selectedOpt) {
      statusPill.textContent = 'Sudah Dijawab (' + selectedOpt + ')';
      statusPill.className = 'status-pill status-answered';
    } else {
      statusPill.textContent = 'Belum Dijawab';
      statusPill.className = 'status-pill status-empty';
    }
    updateQuestionPacingUI();

    // Update Teks & Media Soal
    $('q-text-container').innerHTML = formatParagraphsHtml(q.question);
    var mediaEl = $('q-media-container');
    mediaEl.innerHTML = '';
    if (q.mediaHtml) {
      mediaEl.innerHTML = q.mediaHtml;
      mediaEl.classList.remove('hidden');
    } else if (isSafeImageUrl(q.imageUrl)) {
      var img = document.createElement('img');
      img.src = q.imageUrl;
      img.alt = 'Gambar pendukung soal nomor ' + num;
      mediaEl.appendChild(img);
      mediaEl.classList.remove('hidden');
    } else {
      mediaEl.classList.add('hidden');
    }

    // Update Pilihan Jawaban A-E
    var optList = $('options-list');
    optList.innerHTML = '';
    for (var k = 0; k < OPTION_KEYS.length; k++) {
      (function (optKey) {
        var card = document.createElement('div');
        card.className = 'option-card' + (selectedOpt === optKey ? ' selected' : '');
        card.setAttribute('role', 'radio');
        card.setAttribute('aria-checked', selectedOpt === optKey ? 'true' : 'false');
        card.setAttribute('tabindex', '0');

        var circle = document.createElement('span');
        circle.className = 'option-radio-circle';
        circle.textContent = optKey;

        var textSpan = document.createElement('span');
        textSpan.className = 'option-text';
        textSpan.textContent = q.options[optKey] || '';

        card.appendChild(circle);
        card.appendChild(textSpan);

        var handleSelect = function () {
          appState.exam.answers[num] = optKey;
          persistExamState();
          renderActiveQuestion();
          updateNavStatsAndTiles();
        };

        card.addEventListener('click', handleSelect);
        card.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            handleSelect();
          }
        });

        optList.appendChild(card);
      })(OPTION_KEYS[k]);
    }

    // Tombol Navigasi Bawah
    $('btn-prev-question').disabled = idx === 0;

    var flagBtn = $('btn-flag-question');
    if (isFlagged) {
      flagBtn.classList.add('active');
      flagBtn.setAttribute('aria-pressed', 'true');
    } else {
      flagBtn.classList.remove('active');
      flagBtn.setAttribute('aria-pressed', 'false');
    }

    $('btn-clear-answer').disabled = !selectedOpt;

    var nextBtn = $('btn-next-question');
    if (idx === questions.length - 1) {
      nextBtn.innerHTML = 'Simpan &amp; Selesai Ujian';
    } else {
      nextBtn.innerHTML = 'Simpan &amp; Selanjutnya &rarr;';
    }
  }

  function openFinishConfirmModal() {
    if (!appState.exam) return;
    var questions = appState.exam.questions;
    var answers = appState.exam.answers || {};
    var flags = appState.exam.flags || {};

    var answered = Object.keys(answers).length;
    var unanswered = questions.length - answered;
    var flagged = Object.keys(flags).filter(function (k) { return Boolean(flags[k]); }).length;

    $('modal-finish-answered').textContent = String(answered);
    $('modal-finish-unanswered').textContent = String(unanswered);
    $('modal-finish-flagged').textContent = String(flagged);

    var warnEl = $('modal-finish-warning');
    if (unanswered > 0 || flagged > 0) {
      var msgs = [];
      if (unanswered > 0) msgs.push(unanswered + ' soal belum dijawab');
      if (flagged > 0) msgs.push(flagged + ' soal masih ditandai ragu-ragu');
      warnEl.textContent = 'Perhatian: Masih terdapat ' + msgs.join(' dan ') + '.';
      warnEl.classList.remove('hidden');
    } else {
      warnEl.classList.add('hidden');
    }

    openModal('modal-finish');
  }

  function finishExam(timedOut) {
    if (!appState.exam) return;
    flushActiveQuestionTime(Date.now());
    stopTimer();
    closeModal('modal-finish');

    var usedSeconds = appState.exam.totalSeconds - Math.max(0, appState.exam.remainingSeconds);
    var result = Scoring.evaluateExam(
      appState.exam.questions,
      appState.exam.answers,
      appState.exam.flags,
      usedSeconds
    );

    var finishedAt = Date.now();
    appState.exam.status = 'finished';
    appState.exam.timedOut = Boolean(timedOut);
    appState.exam.finishedAtMs = finishedAt;
    appState.exam.isHistoryView = false;
    appState.exam.result = result;

    if (!appState.exam.tryOutName) {
      var seq = Storage.getNextTryOutNumber();
      appState.exam.tryOutName = 'TO CAT CPNS ' + seq;
      appState.exam.autoSeqNum = seq;
    }

    // Simpan otomatis ke Riwayat Try Out permanen di localStorage
    var historyEntry = {
      id: appState.exam.examId || ('to-' + finishedAt),
      tryOutName: appState.exam.tryOutName,
      participantName: appState.exam.participantName || 'Peserta Simulasi CAT',
      startedAtMs: appState.exam.startedAtMs || (finishedAt - usedSeconds * 1000),
      finishedAtMs: finishedAt,
      timedOut: Boolean(timedOut),
      usedSeconds: usedSeconds,
      answers: JSON.parse(JSON.stringify(appState.exam.answers || {})),
      flags: JSON.parse(JSON.stringify(appState.exam.flags || {})),
      questionDurations: JSON.parse(JSON.stringify(appState.exam.questionDurations || {})),
      customQuestionsSnapshot: JSON.parse(JSON.stringify(appState.exam.customQuestionsSnapshot || [])),
      summary: {
        totalScore: result.totalScore,
        maxScore: result.maxScore,
        allPassed: result.allPassed,
        twkScore: result.subtests.TWK.score,
        twkPassed: result.subtests.TWK.passed,
        tiuScore: result.subtests.TIU.score,
        tiuPassed: result.subtests.TIU.passed,
        tkpScore: result.subtests.TKP.score,
        tkpPassed: result.subtests.TKP.passed,
        failReason: getFailureReasonText(result.subtests)
      }
    };

    Storage.addHistoryEntry(historyEntry);
    if (appState.exam.autoSeqNum) {
      Storage.bumpTryOutSequence(appState.exam.autoSeqNum);
    }

    refreshHomeMeta();
    persistExamState();
    renderResultsView();
  }

  // ==================== HALAMAN HASIL & PREVIEW SKOR ====================
  function renderResultsView() {
    if (!appState.exam || !appState.exam.result) return;
    var res = appState.exam.result;

    var tryOutTitle = appState.exam.tryOutName || 'Simulasi CAT SKD CPNS';
    $('result-tryout-title').textContent = 'Hasil: ' + tryOutTitle;
    $('result-participant-sub').textContent =
      'Peserta: ' + appState.exam.participantName +
      (appState.exam.finishedAtMs ? ' • ' + formatDateTimeId(appState.exam.finishedAtMs) : '');

    var histNotice = $('result-history-notice');
    if (appState.exam.isHistoryView) {
      $('result-history-notice-text').textContent =
        tryOutTitle + ' (' + formatDateTimeId(appState.exam.finishedAtMs) + ')';
      histNotice.classList.remove('hidden');
    } else {
      histNotice.classList.add('hidden');
    }

    if (appState.exam.timedOut) {
      $('result-timeout-alert').classList.remove('hidden');
    } else {
      $('result-timeout-alert').classList.add('hidden');
    }

    $('res-total-score').textContent = String(res.totalScore);
    var overallBadge = $('res-overall-badge');
    var overallNote = $('res-overall-note');

    if (res.allPassed) {
      overallBadge.textContent = 'Memenuhi Passing Grade';
      overallBadge.className = 'passing-badge badge-pass';
      overallNote.textContent = 'Selamat! Seluruh subtes (TWK, TIU, dan TKP) melampaui nilai ambang batas resmi BKN.';
    } else {
      overallBadge.textContent = 'Belum Memenuhi Passing Grade';
      overallBadge.className = 'passing-badge badge-fail';
      var failedList = [];
      if (!res.subtests.TWK.passed) failedList.push('TWK');
      if (!res.subtests.TIU.passed) failedList.push('TIU');
      if (!res.subtests.TKP.passed) failedList.push('TKP');
      overallNote.textContent = 'Subtes di bawah nilai ambang batas: ' + failedList.join(', ') + '. Gunakan Review & Pembahasan untuk evaluasi.';
    }

    $('res-time-used').textContent = Scoring.formatDurationWords(res.usedSeconds);
    $('res-time-avg-all').textContent = Math.round(res.avgSecondsPerQuestion) + ' detik';
    $('res-time-avg-ans').textContent =
      res.totalAnswered > 0 ? Math.round(res.avgSecondsPerAnswered) + ' detik' : '—';
    $('res-answered-summary').textContent = res.totalAnswered + ' dijawab / ' + res.totalUnanswered + ' kosong';

    // Kartu Rincian Subtes
    var grid = $('subtest-results-grid');
    grid.innerHTML = '';

    var order = ['TWK', 'TIU', 'TKP'];
    for (var i = 0; i < order.length; i++) {
      var key = order[i];
      var sub = res.subtests[key];
      var pct = Math.min(100, Math.round((sub.score / sub.maxScore) * 100));
      var pgPct = Math.min(100, Math.round((sub.passingGrade / sub.maxScore) * 100));

      var card = document.createElement('div');
      card.className = 'subtest-result-card';

      var statusBadgeHtml = sub.passed
        ? '<span class="pill pill-green">LULUS PG</span>'
        : '<span class="pill" style="background:#fee2e2;color:#b91c1c;">TIDAK LULUS</span>';

      var detailHtml = '';
      if (key === 'TKP') {
        detailHtml =
          '<div class="tkp-dist-grid">' +
            '<div class="tkp-dist-chip"><span>Skor 5</span><strong>' + sub.distribution[5] + '</strong></div>' +
            '<div class="tkp-dist-chip"><span>Skor 4</span><strong>' + sub.distribution[4] + '</strong></div>' +
            '<div class="tkp-dist-chip"><span>Skor 3</span><strong>' + sub.distribution[3] + '</strong></div>' +
            '<div class="tkp-dist-chip"><span>Skor 2</span><strong>' + sub.distribution[2] + '</strong></div>' +
            '<div class="tkp-dist-chip"><span>Skor 1</span><strong>' + sub.distribution[1] + '</strong></div>' +
            '<div class="tkp-dist-chip"><span>Kosong (0)</span><strong>' + sub.distribution[0] + '</strong></div>' +
          '</div>';
      } else {
        detailHtml =
          '<div class="subtest-breakdown-grid">' +
            '<div class="mini-metric"><strong style="color:#15803d;">' + sub.correct + '</strong><span>Benar</span></div>' +
            '<div class="mini-metric"><strong style="color:#dc2626;">' + sub.wrong + '</strong><span>Salah</span></div>' +
            '<div class="mini-metric"><strong>' + sub.unanswered + '</strong><span>Kosong</span></div>' +
          '</div>';
      }

      card.innerHTML =
        '<div class="subtest-res-head">' +
          '<div>' +
            '<span class="pill pill-' + key.toLowerCase() + '">' + key + '</span>' +
            '<div style="font-size:13px;font-weight:700;margin-top:6px;">' + escapeHtml(sub.name) + '</div>' +
          '</div>' +
          statusBadgeHtml +
        '</div>' +
        '<div class="subtest-res-score">' + sub.score + ' <span>/ ' + sub.maxScore + '</span></div>' +
        '<div class="pg-progress-track" title="Garis hitam menunjukkan ambang batas (' + sub.passingGrade + ')">' +
          '<div class="pg-progress-fill ' + (sub.passed ? 'fill-pass' : 'fill-fail') + '" style="width:' + pct + '%;"></div>' +
          '<div class="pg-marker" style="left:' + pgPct + '%;"></div>' +
        '</div>' +
        '<div class="pg-meta-line">' +
          '<span>Ambang Batas: <strong>' + sub.passingGrade + '</strong></span>' +
          '<span>' + sub.total + ' Soal</span>' +
        '</div>' +
        detailHtml;

      grid.appendChild(card);
    }

    renderPacingEvaluation();
    switchView('results');
  }

  function renderPacingEvaluation() {
    var card = $('pacing-guard-card');
    if (!card || !appState.exam) return;

    var legacyEl = $('pacing-legacy-note');
    var bodyEl = $('pacing-eval-body');
    var captionEl = $('pacing-eval-caption');
    var hasPacing = Boolean(appState.exam.questionDurations);

    if (!hasPacing) {
      legacyEl.classList.remove('hidden');
      bodyEl.classList.add('hidden');
      captionEl.textContent = '';
      return;
    }

    legacyEl.classList.add('hidden');
    bodyEl.classList.remove('hidden');

    var pacing = Scoring.evaluatePacing(
      appState.exam.questions,
      appState.exam.answers,
      appState.exam.questionDurations
    );

    appState.exam._lastPacingEval = pacing;

    $('pacing-count-fast').textContent = pacing.counts.fast + ' soal';
    $('pacing-count-normal').textContent = pacing.counts.normal + ' soal';
    $('pacing-count-slow').textContent = pacing.counts.slow + ' soal';

    $('pacing-tab-count-slow').textContent = String(pacing.counts.slow);
    $('pacing-tab-count-normal').textContent = String(pacing.counts.normal);
    $('pacing-tab-count-fast').textContent = String(pacing.counts.fast);

    var fastNoteEl = $('pacing-fast-note');
    if (pacing.counts.unvisitedInFast > 0) {
      fastNoteEl.textContent = 'Termasuk ' + pacing.counts.unvisitedInFast + ' soal belum dibuka (00:00).';
      fastNoteEl.classList.remove('hidden');
    } else {
      fastNoteEl.classList.add('hidden');
    }

    captionEl.textContent = 'Total ' + pacing.items.length + ' soal diklasifikasikan berdasarkan akumulasi durasi';

    renderPacingFilteredTable();
  }

  function renderPacingFilteredTable() {
    if (!appState.exam || !appState.exam._lastPacingEval) return;
    var pacing = appState.exam._lastPacingEval;
    var activeBucket = appState.pacingFilter || 'slow';

    var tabs = document.querySelectorAll('[data-pacing-filter]');
    for (var t = 0; t < tabs.length; t++) {
      var val = tabs[t].getAttribute('data-pacing-filter');
      if (val === activeBucket) tabs[t].classList.add('active');
      else tabs[t].classList.remove('active');
    }

    var cards = document.querySelectorAll('[data-pacing-card]');
    for (var c = 0; c < cards.length; c++) {
      var cVal = cards[c].getAttribute('data-pacing-card');
      if (cVal === activeBucket) cards[c].classList.add('active');
      else cards[c].classList.remove('active');
    }

    var filtered = pacing.items.filter(function (item) {
      return item.bucket === activeBucket;
    });

    // Urutkan: Terlama dari durasi tertinggi; Normal dari durasi tertinggi; Tercepat dahulukan yang sempat dibuka/dijawab
    filtered.sort(function (a, b) {
      if (activeBucket === 'fast') {
        var aTouched = (a.duration > 0 || a.userAnswer) ? 1 : 0;
        var bTouched = (b.duration > 0 || b.userAnswer) ? 1 : 0;
        if (aTouched !== bTouched) return bTouched - aTouched;
        return a.id - b.id;
      }
      if (b.duration !== a.duration) return b.duration - a.duration;
      return a.id - b.id;
    });

    var bucketTitleMap = {
      slow: 'Terlama (> 90 detik)',
      normal: 'Normal (31–90 detik)',
      fast: 'Tercepat (<= 30 detik)'
    };
    $('pacing-filter-meta').textContent =
      'Menampilkan ' + filtered.length + ' soal pada kategori ' + bucketTitleMap[activeBucket];

    var emptyEl = $('pacing-empty-note');
    var tableWrap = $('pacing-table-wrap');
    var tbody = $('pacing-table-tbody');
    tbody.innerHTML = '';

    if (filtered.length === 0) {
      emptyEl.textContent = 'Tidak ada soal pada kategori ' + bucketTitleMap[activeBucket] + '.';
      emptyEl.classList.remove('hidden');
      tableWrap.classList.add('hidden');
      return;
    }

    emptyEl.classList.add('hidden');
    tableWrap.classList.remove('hidden');

    for (var i = 0; i < filtered.length; i++) {
      (function (item) {
        var tr = document.createElement('tr');

        var statusClass = 'ps-empty';
        if (item.statusKind === 'correct') statusClass = 'ps-correct';
        else if (item.statusKind === 'wrong') statusClass = 'ps-wrong';
        else if (item.statusKind === 'partial') statusClass = 'ps-partial';

        tr.innerHTML =
          '<td><strong>No. ' + item.id + '</strong></td>' +
          '<td><span class="pill pill-' + item.category.toLowerCase() + '">' + item.category + '</span></td>' +
          '<td><span class="pacing-dur-mono">' + Scoring.formatTimerClock(item.duration) + '</span></td>' +
          '<td><span class="pacing-status-chip ' + statusClass + '">' + escapeHtml(item.statusLabel) + '</span></td>';

        var actionTd = document.createElement('td');
        var jumpBtn = document.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.className = 'btn btn-sm btn-outline';
        jumpBtn.textContent = 'Lihat Pembahasan';
        jumpBtn.addEventListener('click', function () {
          $('filter-subtest').value = 'ALL';
          $('filter-condition').value = 'ALL';
          renderReviewView();
          var targetCard = $('review-q-' + item.id);
          if (targetCard) {
            targetCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
        actionTd.appendChild(jumpBtn);
        tr.appendChild(actionTd);
        tbody.appendChild(tr);
      })(filtered[i]);
    }
  }

  // ==================== HALAMAN REVIEW & PEMBAHASAN ====================
  function renderReviewView() {
    if (!appState.exam || !appState.exam.result) return;
    var tryOutLabel = appState.exam.tryOutName ? appState.exam.tryOutName + ' • ' : '';
    $('review-score-summary').textContent =
      tryOutLabel + 'Skor Total: ' + appState.exam.result.totalScore + ' / 550 (' +
      (appState.exam.result.allPassed ? 'Memenuhi Passing Grade' : 'Belum Memenuhi Passing Grade') + ')';

    renderReviewList();
    switchView('review');
  }

  function renderReviewList() {
    if (!appState.exam || !appState.exam.result) return;
    var questions = appState.exam.questions;
    var items = appState.exam.result.items;
    var subtestFilter = $('filter-subtest').value;
    var condFilter = $('filter-condition').value;

    var container = $('review-list-container');
    container.innerHTML = '';

    var matchedCount = 0;

    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      var evalItem = items[i];
      var num = q.id || (i + 1);
      var cat = q.category || Scoring.getCategoryByNumber(num);

      if (subtestFilter !== 'ALL' && cat !== subtestFilter) continue;

      if (condFilter === 'WRONG_OR_LOW') {
        if (cat === 'TKP') {
          if (evalItem.earnedScore === 5) continue;
        } else {
          if (evalItem.status === 'correct') continue;
        }
      } else if (condFilter === 'UNANSWERED') {
        if (evalItem.userAnswer !== null) continue;
      } else if (condFilter === 'FLAGGED') {
        if (!evalItem.flagged) continue;
      }

      matchedCount++;

      var card = document.createElement('article');
      card.className = 'review-card';
      card.id = 'review-q-' + num;

      // Badges Status
      var statusBadge = '';
      if (cat === 'TKP') {
        if (!evalItem.userAnswer) {
          statusBadge = '<span class="status-pill status-empty">Tidak Dijawab (0)</span>';
        } else if (evalItem.earnedScore === 5) {
          statusBadge = '<span class="status-pill status-answered">Skor Maksimal (+5 / 5)</span>';
        } else {
          statusBadge = '<span class="status-pill status-flagged">Skor Diperoleh: +' + evalItem.earnedScore + ' / 5</span>';
        }
      } else {
        if (evalItem.status === 'correct') {
          statusBadge = '<span class="status-pill status-answered">Benar (+5)</span>';
        } else if (evalItem.status === 'wrong') {
          statusBadge = '<span class="status-pill" style="background:#fee2e2;color:#b91c1c;">Salah (0)</span>';
        } else {
          statusBadge = '<span class="status-pill status-empty">Tidak Dijawab (0)</span>';
        }
      }

      var flaggedBadge = evalItem.flagged
        ? '<span class="status-pill status-flagged">Ditandai Ragu-ragu</span>'
        : '';

      // Media
      var mediaMarkup = '';
      if (q.mediaHtml) {
        mediaMarkup = '<div class="q-media">' + q.mediaHtml + '</div>';
      } else if (isSafeImageUrl(q.imageUrl)) {
        mediaMarkup = '<div class="q-media"><img src="' + escapeHtml(q.imageUrl) + '" alt="Ilustrasi soal ' + num + '" /></div>';
      }

      // Options
      var optionsHtml = '<div class="review-options">';
      for (var k = 0; k < OPTION_KEYS.length; k++) {
        var optKey = OPTION_KEYS[k];
        var isUserChoice = evalItem.userAnswer === optKey;
        var optClasses = ['review-opt'];
        var tagsHtml = '';

        if (cat === 'TKP') {
          var weight = q.scores && typeof q.scores[optKey] === 'number' ? q.scores[optKey] : 0;
          if (weight === 5) optClasses.push('opt-tkp-best');
          if (isUserChoice) {
            optClasses.push('opt-tkp-user');
            tagsHtml += '<span class="opt-tag tag-user">Jawaban Anda</span>';
          }
          tagsHtml += '<span class="opt-tag ' + (weight === 5 ? 'tag-weight-5' : 'tag-weight') + '">Bobot: ' + weight + '</span>';
        } else {
          var isKey = q.correctAnswer === optKey;
          if (isKey) {
            optClasses.push('opt-correct');
            tagsHtml += '<span class="opt-tag tag-key">Kunci Benar</span>';
          }
          if (isUserChoice && !isKey) {
            optClasses.push('opt-wrong');
            tagsHtml += '<span class="opt-tag tag-wrong">Jawaban Anda (Salah)</span>';
          } else if (isUserChoice && isKey) {
            tagsHtml += '<span class="opt-tag tag-user">Jawaban Anda</span>';
          }
        }

        optionsHtml +=
          '<div class="' + optClasses.join(' ') + '">' +
            '<div class="review-opt-left">' +
              '<span class="review-opt-key">' + optKey + '.</span>' +
              '<span>' + escapeHtml(q.options[optKey] || '') + '</span>' +
            '</div>' +
            '<div class="review-opt-tags">' + tagsHtml + '</div>' +
          '</div>';
      }
      optionsHtml += '</div>';

      card.innerHTML =
        '<div class="review-card-header">' +
          '<div class="question-meta-left">' +
            '<span class="q-number-badge">Soal No. ' + num + '</span>' +
            '<span class="pill pill-' + cat.toLowerCase() + '">' + cat + '</span>' +
            '<span class="topic-pill">' + escapeHtml(q.topic || cat) + '</span>' +
          '</div>' +
          '<div class="review-badges">' + flaggedBadge + statusBadge + '</div>' +
        '</div>' +
        '<div class="q-text">' + formatParagraphsHtml(q.question) + '</div>' +
        mediaMarkup +
        optionsHtml +
        '<div class="explanation-box">' +
          '<strong>Pembahasan:</strong>' +
          '<div>' + escapeHtml(q.explanation || 'Pembahasan tidak tersedia.') + '</div>' +
        '</div>';

      container.appendChild(card);
    }

    $('review-filter-count').textContent = 'Menampilkan ' + matchedCount + ' dari ' + questions.length + ' soal';

    if (matchedCount === 0) {
      container.innerHTML =
        '<div class="card" style="text-align:center;padding:32px;">' +
          '<p class="muted-text" style="margin-bottom:10px;">Tidak ada soal yang cocok dengan filter yang dipilih.</p>' +
          '<button type="button" id="btn-inline-reset-filter" class="btn btn-outline">Tampilkan Semua Soal</button>' +
        '</div>';
      var inlineBtn = $('btn-inline-reset-filter');
      if (inlineBtn) {
        inlineBtn.addEventListener('click', function () {
          $('filter-subtest').value = 'ALL';
          $('filter-condition').value = 'ALL';
          renderReviewList();
        });
      }
    }
  }

  // ==================== HALAMAN RIWAYAT TRY OUT (HISTORY) ====================
  function refreshHomeHistoryMeta() {
    var list = Storage.loadHistory();
    var countEl = $('home-history-count');
    if (countEl) countEl.textContent = String(list.length);

    var inputEl = $('input-tryout-name');
    if (inputEl) {
      inputEl.placeholder = 'Otomatis: TO CAT CPNS ' + Storage.getNextTryOutNumber();
    }
  }

  function buildHistorySummaryModel(entry) {
    var s = entry.summary || {};
    var twkOk = Boolean(s.twkPassed);
    var tiuOk = Boolean(s.tiuPassed);
    var tkpOk = Boolean(s.tkpPassed);
    var allPassed = Boolean(s.allPassed && twkOk && tiuOk && tkpOk);
    var reason = allPassed ? '' : (s.failReason || 'Tidak Lulus - Ada subtes di bawah ambang batas');
    return {
      twkScore: Number(s.twkScore || 0),
      twkOk: twkOk,
      tiuScore: Number(s.tiuScore || 0),
      tiuOk: tiuOk,
      tkpScore: Number(s.tkpScore || 0),
      tkpOk: tkpOk,
      totalScore: Number(s.totalScore || 0),
      allPassed: allPassed,
      reason: reason
    };
  }

  function openHistoryEntry(entryId) {
    var list = Storage.loadHistory();
    var found = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === entryId) {
        found = list[i];
        break;
      }
    }
    if (!found) return;

    var rebuiltQuestions = found.questions && found.questions.length
      ? found.questions
      : Parser.buildExamDeck(found.customQuestionsSnapshot || [], appState.defaultBank).deck;

    var result = Scoring.evaluateExam(
      rebuiltQuestions,
      found.answers || {},
      found.flags || {},
      found.usedSeconds || 0
    );

    appState.exam = {
      examId: found.id,
      status: 'finished',
      tryOutName: found.tryOutName,
      participantName: found.participantName || 'Peserta Simulasi CAT',
      startedAtMs: found.startedAtMs,
      finishedAtMs: found.finishedAtMs,
      timedOut: Boolean(found.timedOut),
      totalSeconds: Scoring.CONFIG.EXAM_DURATION_SECONDS,
      remainingSeconds: Math.max(0, Scoring.CONFIG.EXAM_DURATION_SECONDS - (found.usedSeconds || 0)),
      answers: found.answers || {},
      flags: found.flags || {},
      questionDurations: found.questionDurations || null,
      questions: rebuiltQuestions,
      result: result,
      isHistoryView: true
    };

    renderResultsView();
  }

  function requestDeleteHistory(targetId, label) {
    appState.pendingDeleteHistoryId = targetId;
    var descEl = $('modal-delete-history-desc');
    if (targetId === 'ALL') {
      descEl.textContent = 'Apakah Anda yakin ingin menghapus seluruh riwayat try out secara permanen? Tindakan ini tidak dapat dibatalkan.';
    } else {
      descEl.textContent = 'Apakah Anda yakin ingin menghapus riwayat "' + label + '"?';
    }
    openModal('modal-delete-history');
  }

  function csvEscape(val) {
    var s = String(val === undefined || val === null ? '' : val);
    if (/[",\n\r]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function exportHistoryCsv() {
    var list = Storage.loadHistory();
    if (list.length === 0) return;

    var headers = [
      'No',
      'Nama Try Out',
      'Peserta',
      'Tanggal & Jam Selesai',
      'Durasi Pengerjaan',
      'Skor TWK',
      'Status TWK (PG >= 65)',
      'Skor TIU',
      'Status TIU (PG >= 80)',
      'Skor TKP',
      'Status TKP (PG >= 166)',
      'Total Skor (Maks 550)',
      'Status Akhir',
      'Keterangan'
    ];

    var rows = [headers.map(csvEscape).join(',')];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var m = buildHistorySummaryModel(item);
      var row = [
        i + 1,
        item.tryOutName || ('TO CAT CPNS ' + (list.length - i)),
        item.participantName || 'Peserta Simulasi CAT',
        formatDateTimeId(item.finishedAtMs),
        Scoring.formatDurationWords(item.usedSeconds || 0),
        m.twkScore,
        m.twkOk ? 'Lulus PG' : 'Tidak Lulus PG',
        m.tiuScore,
        m.tiuOk ? 'Lulus PG' : 'Tidak Lulus PG',
        m.tkpScore,
        m.tkpOk ? 'Lulus PG' : 'Tidak Lulus PG',
        m.totalScore,
        m.allPassed ? 'LULUS' : 'TIDAK LULUS',
        m.allPassed ? 'Memenuhi seluruh ambang batas' : m.reason
      ];
      rows.push(row.map(csvEscape).join(','));
    }

    // Tambahkan BOM UTF-8 agar karakter rapi saat dibuka di Microsoft Excel
    var csvContent = '\uFEFF' + rows.join('\r\n');
    downloadFile('rekap-riwayat-cat-cpns.csv', csvContent, 'text/csv;charset=utf-8');
  }

  function createHistoryActionButtons(item) {
    var wrap = document.createElement('div');
    wrap.className = 'hist-actions-cell';

    var detailBtn = document.createElement('button');
    detailBtn.type = 'button';
    detailBtn.className = 'btn btn-sm btn-primary';
    detailBtn.textContent = 'Lihat Detail & Pembahasan';
    detailBtn.addEventListener('click', function () {
      openHistoryEntry(item.id);
    });

    var delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-sm btn-outline-danger';
    delBtn.textContent = 'Hapus Riwayat';
    delBtn.addEventListener('click', function () {
      requestDeleteHistory(item.id, item.tryOutName);
    });

    wrap.appendChild(detailBtn);
    wrap.appendChild(delBtn);
    return wrap;
  }

  function renderHistoryView() {
    var list = Storage.loadHistory();
    refreshHomeHistoryMeta();

    var total = list.length;
    var passedCount = 0;
    var bestScore = 0;
    var sumScore = 0;

    for (var i = 0; i < list.length; i++) {
      var m = buildHistorySummaryModel(list[i]);
      if (m.allPassed) passedCount++;
      if (m.totalScore > bestScore) bestScore = m.totalScore;
      sumScore += m.totalScore;
    }

    $('hist-kpi-total').textContent = String(total);
    $('hist-kpi-passed').textContent = String(passedCount);
    $('hist-kpi-best').textContent = total > 0 ? bestScore + ' / 550' : '0 / 550';
    $('hist-kpi-avg').textContent = total > 0 ? String(Math.round(sumScore / total)) : '0';

    $('btn-export-history-csv').disabled = total === 0;
    $('btn-clear-all-history').disabled = total === 0;

    var emptyEl = $('history-empty-state');
    var tableWrap = $('history-table-wrap');
    var tbody = $('history-table-tbody');
    var cardsWrap = $('history-cards-wrap');

    tbody.innerHTML = '';
    cardsWrap.innerHTML = '';

    if (total === 0) {
      emptyEl.classList.remove('hidden');
      tableWrap.classList.add('hidden');
      cardsWrap.classList.add('hidden');
      switchView('history');
      return;
    }

    emptyEl.classList.add('hidden');
    tableWrap.classList.remove('hidden');
    cardsWrap.classList.remove('hidden');

    for (var idx = 0; idx < list.length; idx++) {
      var entry = list[idx];
      var model = buildHistorySummaryModel(entry);
      var dateStr = formatDateTimeId(entry.finishedAtMs);
      var durStr = Scoring.formatDurationWords(entry.usedSeconds || 0);

      var statusHtml = model.allPassed
        ? '<div class="hist-status-wrap"><span class="hist-status-badge hist-badge-pass">LULUS</span></div>'
        : '<div class="hist-status-wrap"><span class="hist-status-badge hist-badge-fail">TIDAK LULUS</span><span class="hist-status-reason">' + escapeHtml(model.reason) + '</span></div>';

      // Baris Tabel Desktop
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td class="hist-name-cell">' +
          '<strong>' + escapeHtml(entry.tryOutName) + '</strong>' +
          '<span class="hist-meta-line">' + escapeHtml(dateStr) + ' • ' + escapeHtml(durStr) + '</span>' +
          '<span class="hist-meta-line">Peserta: ' + escapeHtml(entry.participantName || 'Peserta Simulasi CAT') + '</span>' +
        '</td>' +
        '<td>' +
          '<span class="hist-sub-score">' + model.twkScore + '</span>' +
          '<span class="hist-pg-chip ' + (model.twkOk ? 'pg-ok' : 'pg-miss') + '">' + (model.twkOk ? 'Lulus PG' : 'Di bawah PG') + '</span>' +
        '</td>' +
        '<td>' +
          '<span class="hist-sub-score">' + model.tiuScore + '</span>' +
          '<span class="hist-pg-chip ' + (model.tiuOk ? 'pg-ok' : 'pg-miss') + '">' + (model.tiuOk ? 'Lulus PG' : 'Di bawah PG') + '</span>' +
        '</td>' +
        '<td>' +
          '<span class="hist-sub-score">' + model.tkpScore + '</span>' +
          '<span class="hist-pg-chip ' + (model.tkpOk ? 'pg-ok' : 'pg-miss') + '">' + (model.tkpOk ? 'Lulus PG' : 'Di bawah PG') + '</span>' +
        '</td>' +
        '<td><div class="hist-total-score">' + model.totalScore + ' <span>/ 550</span></div></td>' +
        '<td>' + statusHtml + '</td>';

      var actionTd = document.createElement('td');
      actionTd.appendChild(createHistoryActionButtons(entry));
      tr.appendChild(actionTd);
      tbody.appendChild(tr);

      // Kartu Mobile
      var card = document.createElement('div');
      card.className = 'history-mobile-card';
      card.innerHTML =
        '<div class="history-mobile-head">' +
          '<div class="hist-name-cell">' +
            '<strong>' + escapeHtml(entry.tryOutName) + '</strong>' +
            '<span class="hist-meta-line">' + escapeHtml(dateStr) + ' • ' + escapeHtml(durStr) + '</span>' +
          '</div>' +
          statusHtml +
        '</div>' +
        '<div class="history-mobile-scores">' +
          '<div><small>TWK</small><strong>' + model.twkScore + '</strong><span class="hist-pg-chip ' + (model.twkOk ? 'pg-ok' : 'pg-miss') + '">' + (model.twkOk ? 'Lulus' : 'Kurang') + '</span></div>' +
          '<div><small>TIU</small><strong>' + model.tiuScore + '</strong><span class="hist-pg-chip ' + (model.tiuOk ? 'pg-ok' : 'pg-miss') + '">' + (model.tiuOk ? 'Lulus' : 'Kurang') + '</span></div>' +
          '<div><small>TKP</small><strong>' + model.tkpScore + '</strong><span class="hist-pg-chip ' + (model.tkpOk ? 'pg-ok' : 'pg-miss') + '">' + (model.tkpOk ? 'Lulus' : 'Kurang') + '</span></div>' +
          '<div><small>Total</small><strong style="color:#1e3a8a;">' + model.totalScore + '</strong><span class="hist-meta-line">/ 550</span></div>' +
        '</div>';
      card.appendChild(createHistoryActionButtons(entry));
      cardsWrap.appendChild(card);
    }

    switchView('history');
  }

  // ==================== COUNTDOWN TARGET UJIAN & MOTIVASI ====================
  var MOTIVATION_QUOTES = {
    habit: [
      'Konsistensi 30 soal per hari lebih kuat daripada sistem kebut semalam. Bangun ritme belajar dari sekarang!',
      'Masih ada waktu lapang untuk menguasai konsep dasar TWK, mempercepat hitung TIU, dan melatih kepekaan TKP.',
      'Setiap soal yang kamu pahami hari ini adalah tabungan skor berharga saat duduk di ruang CAT BKN nanti.',
      'Fokus pada kebiasaan baik: kerjakan simulasi terukur, catat kelemahanmu, dan perbaiki satu topik setiap hari.'
    ],
    mid: [
      'Jaga keseimbangan kecepatan dan ketelitian: targetkan rata-rata kurang dari 54 detik per soal agar ada waktu meninjau ulang.',
      'Latih strategi pengerjaan urutan soal yang paling nyaman bagimu—amankan poin tinggi di TKP dan soal mudah lebih dulu.',
      'Setiap sesi Try Out membantu memetakan subtes yang masih rawan di bawah ambang batas. Terus pertajam fokusmu!'
    ],
    eval: [
      'Waktunya penguatan evaluasi! Tinjau kembali soal-soal yang salah lewat menu Review & Pembahasan agar kesalahan tidak terulang.',
      'Perhatikan pola soal TKP bernilai 5 dan trik cepat TIU. Peningkatan kecil di fase ini berdampak besar pada total skormu.',
      'Jangan hanya mengejar jumlah soal—pastikan kamu memahami alasan di balik setiap jawaban benar dan salah.'
    ],
    calm: [
      'Tinggal beberapa hari lagi. Jaga pola tidur, kesehatan fisik, dan ketenangan pikiran—materi sudah kamu bangun jauh hari!',
      'Di minggu terakhir, cukup lakukan review ringan pada catatan inti dan jaga kepercayaan diri agar performa tetap prima.',
      'Pikiran yang tenang membuat logika TIU dan ketelitian membaca soal TWK bekerja jauh lebih tajam.'
    ],
    hariH: [
      'Hari Ini Ujian SKD! Tetap tenang, fokus, dan berikan yang terbaik!',
      'Baca setiap soal dengan cermat, kelola waktu 100 menit dengan bijak, dan percaya pada persiapanmu hari ini!'
    ],
    expired: [
      'Target tanggal sebelumnya sudah terlewati. Evaluasi hasil latihanmu dan atur target tanggal ujian terbaru untuk menjaga momentum!',
      'Setiap langkah latihan tetap bernilai. Tetapkan jadwal target baru dan lanjutkan progres belajarmu.'
    ]
  };

  function getTodayLocalMidnight() {
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function parseYmdLocal(ymd) {
    if (!ymd) return null;
    var parts = String(ymd).split('-');
    if (parts.length !== 3) return null;
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
    return new Date(y, m - 1, d);
  }

  function formatFullIndoDate(dateObj) {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(dateObj);
    } catch (e) {
      return dateObj.toDateString();
    }
  }

  function getMotivationBucket(diffDays) {
    if (diffDays === 0) return 'hariH';
    if (diffDays < 0) return 'expired';
    if (diffDays < 7) return 'calm';
    if (diffDays < 14) return 'eval';
    if (diffDays <= 30) return 'mid';
    return 'habit';
  }

  function pickQuoteForBucket(bucket, forceDifferent) {
    var pool = MOTIVATION_QUOTES[bucket] || MOTIVATION_QUOTES.habit;
    if (pool.length === 1) return pool[0];
    var nextIdx;
    if (forceDifferent && appState.quoteIndex >= 0) {
      nextIdx = (appState.quoteIndex + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
    } else if (appState.quoteIndex >= 0 && appState.quoteIndex < pool.length) {
      nextIdx = appState.quoteIndex;
    } else {
      nextIdx = Math.floor(Math.random() * pool.length);
    }
    appState.quoteIndex = nextIdx;
    return pool[nextIdx];
  }

  function renderCountdownBanner(forceNewQuote) {
    var target = Storage.loadExamTarget();
    var modalStatus = $('countdown-modal-status');
    var clearBtn = $('btn-clear-target');
    var kpiDaysEl = $('kpi-days-left');
    var kpiPillEl = $('kpi-target-date-pill');
    var kpiSubEl = $('kpi-days-left-sub');
    var dashBtnLabel = $('dash-countdown-btn-label');

    if (!target) {
      if (modalStatus) modalStatus.classList.add('hidden');
      if (clearBtn) clearBtn.classList.add('hidden');
      if (kpiDaysEl) kpiDaysEl.textContent = 'Belum Diatur';
      if (kpiPillEl) {
        kpiPillEl.textContent = 'Atur Target';
        kpiPillEl.className = 'pastel-pill pill-pastel-mint';
      }
      if (kpiSubEl) kpiSubEl.textContent = 'Klik untuk atur target tanggal SKD';
      if (dashBtnLabel) dashBtnLabel.textContent = 'Countdown Ujian';
      return;
    }

    var targetDate = parseYmdLocal(target.date);
    if (!targetDate) return;

    if ($('input-target-date')) $('input-target-date').value = target.date || '';
    if ($('input-target-agency')) $('input-target-agency').value = target.agency || '';
    if (clearBtn) clearBtn.classList.remove('hidden');
    if (modalStatus) modalStatus.classList.remove('hidden');

    var today = getTodayLocalMidnight();
    var diffDays = Math.round((targetDate.getTime() - today.getTime()) / 86400000);
    var fullDateStr = formatFullIndoDate(targetDate);
    var shortDateStr = targetDate.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

    if (kpiPillEl) kpiPillEl.textContent = shortDateStr;

    var modalHeadline = '';
    if (diffDays > 0) {
      modalHeadline = 'H-' + diffDays + ' Menuju Ujian SKD (' + diffDays + ' hari lagi)';
      if (kpiDaysEl) kpiDaysEl.textContent = 'H-' + diffDays;
      if (dashBtnLabel) dashBtnLabel.textContent = 'H-' + diffDays + ' · ' + shortDateStr;
      if (kpiPillEl) kpiPillEl.className = diffDays < 7 ? 'pastel-pill pill-pastel-amber' : 'pastel-pill pill-pastel-mint';
      if (kpiSubEl) kpiSubEl.textContent = target.agency ? ('Target: ' + target.agency) : 'Menuju hari ujian SKD';
    } else if (diffDays === 0) {
      modalHeadline = 'Hari Ini Ujian SKD! Tetap tenang & fokus!';
      if (kpiDaysEl) kpiDaysEl.textContent = 'Hari H!';
      if (dashBtnLabel) dashBtnLabel.textContent = 'Hari H Ujian!';
      if (kpiPillEl) kpiPillEl.className = 'pastel-pill pill-pastel-mint';
      if (kpiSubEl) kpiSubEl.textContent = target.agency ? ('Target: ' + target.agency) : 'Semoga sukses & lulus PG!';
    } else {
      var passedDays = Math.abs(diffDays);
      modalHeadline = 'Jadwal Terlewat (' + passedDays + ' hari lalu)';
      if (kpiDaysEl) kpiDaysEl.textContent = 'Terlewat';
      if (dashBtnLabel) dashBtnLabel.textContent = 'Atur Target Baru';
      if (kpiPillEl) kpiPillEl.className = 'pastel-pill pill-pastel-coral';
      if (kpiSubEl) kpiSubEl.textContent = 'Klik untuk atur target tanggal baru';
    }

    if ($('countdown-modal-days')) $('countdown-modal-days').textContent = modalHeadline;
    if ($('countdown-modal-date')) {
      $('countdown-modal-date').textContent =
        fullDateStr + (target.agency ? ' • ' + target.agency : '');
    }

    var bucket = getMotivationBucket(diffDays);
    if ($('countdown-quote-text')) {
      $('countdown-quote-text').textContent = '“' + pickQuoteForBucket(bucket, Boolean(forceNewQuote)) + '”';
    }
  }

  // ==================== DASHBOARD MODERN: KPI, JADWAL, FOKUS, TABEL ====================
  function updatePwaAndDateStatus() {
    var todayEl = $('topbar-today-date');
    var statusTextEl = $('pwa-status-text');
    var dotEl = $('pwa-status-dot');
    if (todayEl) {
      try {
        todayEl.textContent = new Intl.DateTimeFormat('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        }).format(new Date());
      } catch (e) {
        todayEl.textContent = new Date().toLocaleDateString();
      }
    }
    var online = typeof navigator !== 'undefined' ? navigator.onLine : true;
    if (statusTextEl && dotEl) {
      if (online) {
        dotEl.classList.remove('offline');
        statusTextEl.textContent = appState.swReady ? 'Online • PWA Siap' : 'Online';
      } else {
        dotEl.classList.add('offline');
        statusTextEl.textContent = 'Mode Offline';
      }
    }
  }

  function computePacingSummaryForEntry(entry) {
    if (!entry || !entry.questionDurations) return null;
    var deck = entry.questions && entry.questions.length
      ? entry.questions
      : Parser.buildExamDeck(entry.customQuestionsSnapshot || [], appState.defaultBank).deck;
    return Scoring.evaluatePacing(deck, entry.answers || {}, entry.questionDurations);
  }

  function renderDashboard() {
    updatePwaAndDateStatus();
    renderCountdownBanner(false);

    var history = Storage.loadHistory();
    var latest = history.length > 0 ? history[0] : null;
    var prev = history.length > 1 ? history[1] : null;

    // KPI 1: Skor Try Out Terakhir
    var kpiScoreEl = $('kpi-last-score');
    var kpiDeltaEl = $('kpi-score-delta');
    var kpiScoreSubEl = $('kpi-last-score-sub');
    if (latest) {
      var latestScore = Number((latest.summary && latest.summary.totalScore) || 0);
      kpiScoreEl.textContent = String(latestScore);
      kpiScoreSubEl.textContent = 'dari 550 • ' + (latest.tryOutName || 'Sesi Terakhir');
      if (prev) {
        var prevScore = Number((prev.summary && prev.summary.totalScore) || 0);
        var diff = latestScore - prevScore;
        if (diff > 0) {
          kpiDeltaEl.textContent = '+' + diff + ' pts';
          kpiDeltaEl.className = 'pastel-pill pill-pastel-mint';
        } else if (diff < 0) {
          kpiDeltaEl.textContent = diff + ' pts';
          kpiDeltaEl.className = 'pastel-pill pill-pastel-coral';
        } else {
          kpiDeltaEl.textContent = '0 pts';
          kpiDeltaEl.className = 'pastel-pill pill-pastel-blue';
        }
      } else {
        var mLatest = buildHistorySummaryModel(latest);
        kpiDeltaEl.textContent = mLatest.allPassed ? 'Lulus PG' : 'Perlu Evaluasi';
        kpiDeltaEl.className = mLatest.allPassed ? 'pastel-pill pill-pastel-mint' : 'pastel-pill pill-pastel-amber';
      }
    } else {
      kpiScoreEl.textContent = '—';
      kpiDeltaEl.textContent = 'Maks 550';
      kpiDeltaEl.className = 'pastel-pill pill-pastel-blue';
      kpiScoreSubEl.textContent = 'Belum ada sesi Try Out';
    }

    // KPI 3 + Focus Cards 2 & 3 (Pacing Guard)
    var kpiAvgEl = $('kpi-avg-duration');
    var kpiSlowPillEl = $('kpi-slow-count-pill');
    var kpiAvgSubEl = $('kpi-avg-duration-sub');
    var focusSlowBadge = $('focus-slow-badge');
    var focusSlowDesc = $('focus-slow-desc');
    var focusSlowMeta = $('focus-slow-meta');
    var focusRhythmBreakdown = $('focus-rhythm-breakdown');
    var focusRhythmBadge = $('focus-rhythm-badge');

    if (latest) {
      var ansCount = latest.answers ? Object.keys(latest.answers).length : 0;
      var usedSec = Number(latest.usedSeconds || 0);
      var avgSec = ansCount > 0 ? Math.round(usedSec / ansCount) : Math.round(usedSec / 110);
      kpiAvgEl.textContent = avgSec + ' dtk';
      kpiAvgSubEl.textContent = 'Sesi ' + (latest.tryOutName || 'Terakhir');

      var pacing = computePacingSummaryForEntry(latest);
      if (pacing) {
        kpiSlowPillEl.textContent = 'Terlama: ' + pacing.counts.slow;
        kpiSlowPillEl.className = pacing.counts.slow > 0 ? 'pastel-pill pill-pastel-coral' : 'pastel-pill pill-pastel-mint';
        focusSlowBadge.textContent = pacing.counts.slow + ' soal';

        var slowItems = pacing.items.filter(function (it) { return it.bucket === 'slow'; });
        slowItems.sort(function (a, b) { return b.duration - a.duration; });
        if (slowItems.length > 0) {
          focusSlowDesc.textContent =
            slowItems.length + ' soal melewati 90 detik pada ' + latest.tryOutName +
            '. Terlama: No. ' + slowItems[0].id + ' (' + Scoring.formatTimerClock(slowItems[0].duration) + ').';
          focusSlowMeta.textContent = slowItems[0].category + ' • ' + slowItems[0].statusLabel;
        } else {
          focusSlowDesc.textContent =
            'Bagus! Tidak ada soal yang melewati 90 detik pada ' + latest.tryOutName + '.';
          focusSlowMeta.textContent = 'Ritme terjaga';
        }

        focusRhythmBadge.textContent = latest.tryOutName;
        focusRhythmBreakdown.innerHTML =
          '<span>Tercepat: <strong>' + pacing.counts.fast + '</strong> &bull; ' +
          'Normal: <strong>' + pacing.counts.normal + '</strong> &bull; ' +
          'Terlama: <strong>' + pacing.counts.slow + '</strong></span>';
      } else {
        kpiSlowPillEl.textContent = 'Data lama';
        kpiSlowPillEl.className = 'pastel-pill pill-pastel-blue';
        focusSlowBadge.textContent = '—';
        focusSlowDesc.textContent = 'Sesi terakhir belum memiliki rekaman durasi per soal.';
        focusSlowMeta.textContent = 'Mulai Try Out baru';
        focusRhythmBreakdown.innerHTML = '<span>Tercepat: 0 &bull; Normal: 0 &bull; Terlama: 0</span>';
      }
    } else {
      kpiAvgEl.textContent = '—';
      kpiSlowPillEl.textContent = 'Terlama: 0';
      kpiSlowPillEl.className = 'pastel-pill pill-pastel-coral';
      kpiAvgSubEl.textContent = 'Pacing Guard sesi terakhir';
      focusSlowBadge.textContent = '0 soal';
      focusSlowDesc.textContent = 'Selesaikan satu sesi Try Out untuk melacak soal yang paling menyita waktu.';
      focusSlowMeta.textContent = 'Pacing Guard';
      focusRhythmBadge.textContent = 'SKD 100 mnt';
      focusRhythmBreakdown.innerHTML = '<span>Tercepat: 0 &bull; Normal: 0 &bull; Terlama: 0</span>';
    }

    // KPI 4 + Focus Card 1 (Materi PDF dari IndexedDB)
    refreshDashboardPdfWidgets();

    // Jadwal & Agenda Belajar + Tabel Riwayat Terbaru
    renderStudyScheduleMatrix();
    renderRecentHistoryTable(history);
  }

  function refreshDashboardPdfWidgets() {
    if (!PdfStore) return;
    PdfStore.listPdfs().then(function (pdfs) {
      appState.cachedPdfs = pdfs || [];
      var countEl = $('kpi-pdf-count');
      var subEl = $('kpi-pdf-sub');
      if (countEl) countEl.textContent = String(appState.cachedPdfs.length);
      if (subEl) {
        subEl.textContent = appState.cachedPdfs.length > 0
          ? appState.cachedPdfs.length + ' file siap dibaca offline'
          : 'Klik untuk unggah modul PDF';
      }

      var focusBadge = $('focus-pdf-badge');
      var focusDesc = $('focus-pdf-desc');
      var focusPage = $('focus-pdf-page');
      if (appState.cachedPdfs.length > 0) {
        var latestPdf = appState.cachedPdfs[0];
        if (focusBadge) focusBadge.textContent = latestPdf.category || 'PDF';
        if (focusDesc) focusDesc.textContent = latestPdf.name;
        if (focusPage) focusPage.textContent = 'Halaman terakhir: Hal. ' + (latestPdf.lastPage || 1);
      } else {
        if (focusBadge) focusBadge.textContent = 'Pustaka';
        if (focusDesc) focusDesc.textContent = 'Belum ada materi PDF tersimpan. Unggah modul PDF untuk belajar offline.';
        if (focusPage) focusPage.textContent = 'Halaman: —';
      }
    }).catch(function (err) {
      console.warn('Gagal memuat daftar PDF:', err);
    });
  }

  function renderStudyScheduleMatrix() {
    var tbody = $('schedule-matrix-body');
    if (!tbody) return;
    var items = Storage.loadStudySchedule();

    var tracks = [
      { code: 'TWK', label: 'TWK', sub: 'Wawasan Kebangsaan', avClass: 'av-twk', color: 'purple' },
      { code: 'TIU', label: 'TIU', sub: 'Intelegensia Umum', avClass: 'av-tiu', color: 'amber' },
      { code: 'TKP', label: 'TKP', sub: 'Karakteristik Pribadi', avClass: 'av-tkp', color: 'coral' },
      { code: 'TO', label: 'Try Out', sub: 'Simulasi & Review', avClass: 'av-to', color: 'mint' }
    ];

    tbody.innerHTML = '';

    for (var t = 0; t < tracks.length; t++) {
      var tr = document.createElement('tr');
      var track = tracks[t];

      var nameTd = document.createElement('td');
      nameTd.className = 'track-name-cell';
      nameTd.innerHTML =
        '<div class="track-badge-row">' +
          '<span class="track-avatar ' + track.avClass + '">' + track.label.slice(0, 3) + '</span>' +
          '<div class="track-meta"><strong>' + track.label + '</strong><span>' + track.sub + '</span></div>' +
        '</div>';
      tr.appendChild(nameTd);

      var trackItems = items.filter(function (it) { return it.track === track.code; });
      var d = 0;
      while (d < 7) {
        var matched = null;
        for (var m = 0; m < trackItems.length; m++) {
          if (Number(trackItems[m].dayIdx) === d) {
            matched = trackItems[m];
            break;
          }
        }

        if (matched) {
          var span = Math.min(Number(matched.span || 1), 7 - d);
          var td = document.createElement('td');
          td.colSpan = span;

          var pill = document.createElement('div');
          var colorClass = 'ev-' + (matched.color || track.color || 'purple');
          pill.className = 'schedule-event-pill ' + colorClass;
          pill.innerHTML =
            '<span>' + escapeHtml(matched.title) + '</span>' +
            '<span class="ev-status-chip">' + escapeHtml(matched.status || 'Terjadwal') + '</span>';
          (function (evItem) {
            pill.addEventListener('click', function () {
              openScheduleModal(evItem, evItem.track, evItem.dayIdx);
            });
          })(matched);

          td.appendChild(pill);
          tr.appendChild(td);
          d += span;
        } else {
          var emptyTd = document.createElement('td');
          emptyTd.className = 'schedule-slot-cell';
          emptyTd.title = 'Klik untuk tambah agenda ' + track.label;
          (function (trackCode, dayIndex) {
            emptyTd.addEventListener('click', function () {
              openScheduleModal(null, trackCode, dayIndex);
            });
          })(track.code, d);
          tr.appendChild(emptyTd);
          d++;
        }
      }

      tbody.appendChild(tr);
    }
  }

  function openScheduleModal(existingItem, presetTrack, presetDay) {
    var editIdEl = $('schedule-edit-id');
    var trackEl = $('schedule-track');
    var dayEl = $('schedule-day');
    var titleEl = $('schedule-title');
    var statusEl = $('schedule-status');
    var spanEl = $('schedule-span');
    var delBtn = $('btn-delete-schedule');

    if (existingItem) {
      editIdEl.value = existingItem.id;
      trackEl.value = existingItem.track || 'TWK';
      dayEl.value = String(existingItem.dayIdx || 0);
      titleEl.value = existingItem.title || '';
      statusEl.value = existingItem.status || 'Terjadwal';
      spanEl.value = String(existingItem.span || 2);
      delBtn.classList.remove('hidden');
    } else {
      editIdEl.value = '';
      trackEl.value = presetTrack || 'TWK';
      dayEl.value = String(presetDay !== undefined ? presetDay : 0);
      titleEl.value = '';
      statusEl.value = 'Terjadwal';
      spanEl.value = '2';
      delBtn.classList.add('hidden');
    }
    openModal('modal-schedule');
  }

  function renderRecentHistoryTable(historyList) {
    var emptyEl = $('dash-recent-empty');
    var wrapEl = $('dash-recent-table-wrap');
    var tbody = $('dash-recent-tbody');
    if (!tbody || !emptyEl || !wrapEl) return;

    tbody.innerHTML = '';
    if (!historyList || historyList.length === 0) {
      emptyEl.classList.remove('hidden');
      wrapEl.classList.add('hidden');
      return;
    }

    emptyEl.classList.add('hidden');
    wrapEl.classList.remove('hidden');

    var limit = Math.min(5, historyList.length);
    for (var i = 0; i < limit; i++) {
      (function (entry) {
        var model = buildHistorySummaryModel(entry);
        var pacing = computePacingSummaryForEntry(entry);
        var rhythmHtml = pacing
          ? '<div class="modern-rhythm-pills">' +
              '<span class="pastel-pill pill-pastel-blue" title="Tercepat (<=30 dtk)">Cepat ' + pacing.counts.fast + '</span>' +
              '<span class="pastel-pill pill-pastel-mint" title="Normal (31-90 dtk)">Normal ' + pacing.counts.normal + '</span>' +
              '<span class="pastel-pill pill-pastel-coral" title="Terlama (>90 dtk)">Lama ' + pacing.counts.slow + '</span>' +
            '</div>'
          : '<span class="muted-text" style="margin:0;">&mdash;</span>';

        var statusHtml = model.allPassed
          ? '<span class="pastel-pill pill-pastel-mint">LULUS PG</span>'
          : '<span class="pastel-pill pill-pastel-coral">TIDAK LULUS</span>';

        var tr = document.createElement('tr');
        tr.innerHTML =
          '<td class="modern-row-title">' +
            '<strong>' + escapeHtml(entry.tryOutName) + '</strong>' +
            '<span>' + escapeHtml(formatDateTimeId(entry.finishedAtMs)) + '</span>' +
          '</td>' +
          '<td>' +
            '<strong>' + model.totalScore + ' / 550</strong>' +
            '<div style="font-size:12px;color:#71717a;">TWK ' + model.twkScore + ' &bull; TIU ' + model.tiuScore + ' &bull; TKP ' + model.tkpScore + '</div>' +
          '</td>' +
          '<td>' + rhythmHtml + '</td>' +
          '<td>' + statusHtml + '</td>';

        var actTd = document.createElement('td');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-sm btn-surface btn-pill';
        btn.textContent = 'Lihat Detail';
        btn.addEventListener('click', function () {
          openHistoryEntry(entry.id);
        });
        actTd.appendChild(btn);
        tr.appendChild(actTd);
        tbody.appendChild(tr);
      })(historyList[i]);
    }
  }

  // ==================== PUSTAKA MATERI PDF (INDEXEDDB) ====================
  function formatBytes(bytes) {
    var b = Number(bytes || 0);
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return Math.round(b / 1024) + ' KB';
    return (b / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function showPdfFeedback(msg, isError) {
    var box = $('pdf-feedback');
    if (!box) return;
    box.textContent = msg;
    box.className = 'feedback-banner ' + (isError ? 'feedback-error' : 'feedback-success');
    box.classList.remove('hidden');
  }

  function renderPdfLibrary(autoOpenId) {
    if (!PdfStore) return;
    PdfStore.listPdfs().then(function (list) {
      appState.cachedPdfs = list || [];
      refreshDashboardPdfWidgets();

      var subEl = $('pdf-library-count-sub');
      var emptyEl = $('pdf-empty-list');
      var listEl = $('pdf-items-list');
      if (subEl) subEl.textContent = appState.cachedPdfs.length + ' file tersimpan di IndexedDB';

      listEl.innerHTML = '';
      if (appState.cachedPdfs.length === 0) {
        emptyEl.classList.remove('hidden');
        clearPdfViewer();
        return;
      }

      emptyEl.classList.add('hidden');
      for (var i = 0; i < appState.cachedPdfs.length; i++) {
        (function (pdf) {
          var row = document.createElement('div');
          row.className = 'pdf-item-row' + (appState.activePdfId === pdf.id ? ' active' : '');

          row.innerHTML =
            '<div class="pdf-item-head">' +
              '<strong>' + escapeHtml(pdf.name) + '</strong>' +
              '<span class="pastel-pill pill-pastel-blue">' + escapeHtml(pdf.category || 'Umum') + '</span>' +
            '</div>' +
            '<div class="pdf-item-meta">' + formatBytes(pdf.size) + ' &bull; Halaman terakhir: <strong>Hal. ' + (pdf.lastPage || 1) + '</strong></div>';

          var actDiv = document.createElement('div');
          actDiv.className = 'pdf-item-actions';

          var openBtn = document.createElement('button');
          openBtn.type = 'button';
          openBtn.className = 'btn btn-sm btn-dark btn-pill';
          openBtn.textContent = appState.activePdfId === pdf.id ? 'Sedang Dibuka' : 'Baca Sekarang';
          openBtn.addEventListener('click', function () {
            openPdfViewer(pdf.id);
          });

          var delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'btn btn-sm btn-outline-danger btn-pill';
          delBtn.textContent = 'Hapus';
          delBtn.addEventListener('click', function () {
            PdfStore.deletePdf(pdf.id).then(function () {
              if (appState.activePdfId === pdf.id) clearPdfViewer();
              renderPdfLibrary();
            });
          });

          actDiv.appendChild(openBtn);
          actDiv.appendChild(delBtn);
          row.appendChild(actDiv);
          listEl.appendChild(row);
        })(appState.cachedPdfs[i]);
      }

      if (autoOpenId) {
        openPdfViewer(autoOpenId);
      }
    }).catch(function (err) {
      showPdfFeedback('Gagal mengakses IndexedDB: ' + err.message, true);
    });
  }

  function clearPdfViewer() {
    appState.activePdfId = null;
    if (appState.activePdfObjectUrl) {
      URL.revokeObjectURL(appState.activePdfObjectUrl);
      appState.activePdfObjectUrl = null;
    }
    if ($('pdf-viewer-frame')) {
      $('pdf-viewer-frame').src = '';
      $('pdf-viewer-frame').classList.add('hidden');
    }
    if ($('pdf-viewer-empty')) $('pdf-viewer-empty').classList.remove('hidden');
    if ($('pdf-page-controls')) $('pdf-page-controls').classList.add('hidden');
    if ($('pdf-reader-title')) $('pdf-reader-title').textContent = 'Pembaca Materi PDF';
    if ($('pdf-reader-meta')) $('pdf-reader-meta').textContent = 'Pilih salah satu file PDF di panel kiri untuk mulai membaca';
  }

  function openPdfViewer(pdfId) {
    if (!PdfStore) return;
    PdfStore.updatePdfProgress(pdfId, { lastOpenedAt: Date.now() }).then(function (record) {
      if (!record || !record.blob) return;
      appState.activePdfId = record.id;

      if (appState.activePdfObjectUrl) {
        URL.revokeObjectURL(appState.activePdfObjectUrl);
      }
      var objUrl = URL.createObjectURL(record.blob);
      appState.activePdfObjectUrl = objUrl;

      var pageNum = Math.max(1, Number(record.lastPage || 1));
      var frame = $('pdf-viewer-frame');
      frame.src = objUrl + '#page=' + pageNum;
      frame.classList.remove('hidden');
      $('pdf-viewer-empty').classList.add('hidden');
      $('pdf-page-controls').classList.remove('hidden');
      $('input-pdf-last-page').value = String(pageNum);
      $('pdf-reader-title').textContent = record.name;
      $('pdf-reader-meta').textContent =
        (record.category || 'Umum') + ' • ' + formatBytes(record.size) + ' • Halaman tersimpan: Hal. ' + pageNum;

      renderPdfLibrary(null);
    });
  }

  // ==================== PENCARIAN CEPAT ====================
  function renderQuickSearchResults(query) {
    var box = $('quick-search-results');
    if (!box) return;
    var q = String(query || '').trim().toLowerCase();
    box.innerHTML = '';

    var items = [];
    // Menu cepat
    var menus = [
      { title: 'Dashboard Utama', sub: 'Ringkasan metrik & jadwal belajar', action: function () { closeModal('modal-quick-search'); refreshHomeMeta(); switchView('home'); } },
      { title: 'Try Out 110 Soal & Bank Soal', sub: 'Mulai simulasi CAT atau impor soal JSON/CSV', action: function () { closeModal('modal-quick-search'); switchView('tryout'); } },
      { title: 'Pustaka Materi PDF (Offline)', sub: 'Baca & simpan file PDF di IndexedDB', action: function () { closeModal('modal-quick-search'); renderPdfLibrary(); switchView('pdf'); } },
      { title: 'Riwayat Try Out Lengkap', sub: 'Rekap nilai, Pacing Guard & ekspor CSV', action: function () { closeModal('modal-quick-search'); renderHistoryView(); } }
    ];
    for (var m = 0; m < menus.length; m++) {
      if (!q || menus[m].title.toLowerCase().indexOf(q) !== -1 || menus[m].sub.toLowerCase().indexOf(q) !== -1) {
        items.push({ badge: 'Menu', pill: 'pill-pastel-blue', title: menus[m].title, sub: menus[m].sub, action: menus[m].action });
      }
    }

    var history = Storage.loadHistory();
    for (var h = 0; h < history.length; h++) {
      (function (entry) {
        var name = entry.tryOutName || 'Try Out';
        if (!q || name.toLowerCase().indexOf(q) !== -1 || (entry.participantName || '').toLowerCase().indexOf(q) !== -1) {
          items.push({
            badge: 'Riwayat',
            pill: 'pill-pastel-mint',
            title: name,
            sub: 'Skor: ' + ((entry.summary && entry.summary.totalScore) || 0) + ' / 550 • ' + formatDateTimeId(entry.finishedAtMs),
            action: function () {
              closeModal('modal-quick-search');
              openHistoryEntry(entry.id);
            }
          });
        }
      })(history[h]);
    }

    for (var p = 0; p < appState.cachedPdfs.length; p++) {
      (function (pdf) {
        if (!q || pdf.name.toLowerCase().indexOf(q) !== -1 || (pdf.category || '').toLowerCase().indexOf(q) !== -1) {
          items.push({
            badge: 'PDF',
            pill: 'pill-pastel-amber',
            title: pdf.name,
            sub: (pdf.category || 'Umum') + ' • Hal. ' + (pdf.lastPage || 1),
            action: function () {
              closeModal('modal-quick-search');
              renderPdfLibrary(pdf.id);
              switchView('pdf');
            }
          });
        }
      })(appState.cachedPdfs[p]);
    }

    if (items.length === 0) {
      box.innerHTML = '<div class="muted-text" style="text-align:center;padding:16px;">Tidak ditemukan hasil yang cocok.</div>';
      return;
    }

    var cap = Math.min(12, items.length);
    for (var i = 0; i < cap; i++) {
      (function (it) {
        var row = document.createElement('div');
        row.className = 'search-result-item';
        row.innerHTML =
          '<div><strong>' + escapeHtml(it.title) + '</strong><div style="font-size:12px;color:#71717a;">' + escapeHtml(it.sub) + '</div></div>' +
          '<span class="pastel-pill ' + it.pill + '">' + it.badge + '</span>';
        row.addEventListener('click', it.action);
        box.appendChild(row);
      })(items[i]);
    }
  }

  function refreshHomeMeta() {
    refreshHomeHistoryMeta();
    renderDashboard();
  }

  // ==================== MOBILE DRAWER HELPER ====================
  function openMobileNav() {
    $('exam-nav-col').classList.add('mobile-open');
  }
  function closeMobileNav() {
    $('exam-nav-col').classList.remove('mobile-open');
  }

  // ==================== INISIALISASI EVENT ====================
  function bindEvents() {
    // Workspace Navigation (Rail, Top Pill Nav, Mobile Bottom Nav)
    var navBtns = document.querySelectorAll('[data-nav-view]');
    for (var nv = 0; nv < navBtns.length; nv++) {
      navBtns[nv].addEventListener('click', function (ev) {
        var targetView = ev.currentTarget.getAttribute('data-nav-view');
        if (targetView === 'home') {
          checkSavedExamBanner();
          refreshHomeMeta();
          switchView('home');
        } else if (targetView === 'tryout') {
          switchView('tryout');
        } else if (targetView === 'pdf') {
          renderPdfLibrary();
          switchView('pdf');
        } else if (targetView === 'history') {
          renderHistoryView();
        }
      });
    }

    // Rail Shortcuts & Dashboard Quick Actions
    $('btn-rail-target').addEventListener('click', function () {
      renderCountdownBanner(false);
      openModal('modal-target-countdown');
    });
    $('btn-rail-bank').addEventListener('click', function () {
      hideBankFeedback();
      openModal('modal-bank');
    });

    $('btn-dash-start-tryout').addEventListener('click', function () {
      switchView('tryout');
    });
    $('btn-dash-countdown').addEventListener('click', function () {
      renderCountdownBanner(false);
      openModal('modal-target-countdown');
    });
    $('kpi-card-countdown').addEventListener('click', function () {
      renderCountdownBanner(false);
      openModal('modal-target-countdown');
    });
    $('btn-dash-open-pdf').addEventListener('click', function () {
      renderPdfLibrary();
      switchView('pdf');
    });
    $('kpi-card-pdf').addEventListener('click', function () {
      renderPdfLibrary();
      switchView('pdf');
    });
    $('btn-tryout-back-dash').addEventListener('click', function () {
      refreshHomeMeta();
      switchView('home');
    });
    $('btn-pdf-back-dash').addEventListener('click', function () {
      refreshHomeMeta();
      switchView('home');
    });
    $('btn-recent-see-all').addEventListener('click', renderHistoryView);
    $('btn-focus-to-history').addEventListener('click', renderHistoryView);

    // Focus Cards Right Panel
    $('focus-card-pdf').addEventListener('click', function () {
      var latestPdfId = appState.cachedPdfs.length > 0 ? appState.cachedPdfs[0].id : null;
      renderPdfLibrary(latestPdfId);
      switchView('pdf');
    });
    $('focus-card-slow').addEventListener('click', function () {
      var history = Storage.loadHistory();
      if (history.length > 0) {
        appState.pacingFilter = 'slow';
        openHistoryEntry(history[0].id);
        var pacingCard = $('pacing-guard-card');
        if (pacingCard) pacingCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        switchView('tryout');
      }
    });

    // Quick Search
    $('btn-quick-search').addEventListener('click', function () {
      $('input-quick-search').value = '';
      renderQuickSearchResults('');
      openModal('modal-quick-search');
      setTimeout(function () { $('input-quick-search').focus(); }, 60);
    });
    $('input-quick-search').addEventListener('input', function (ev) {
      renderQuickSearchResults(ev.target.value);
    });

    // Study Schedule Modal
    $('btn-add-schedule').addEventListener('click', function () {
      openScheduleModal(null, 'TWK', 0);
    });
    $('form-schedule-item').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var editId = $('schedule-edit-id').value;
      var track = $('schedule-track').value;
      var colorMap = { TWK: 'purple', TIU: 'amber', TKP: 'coral', TO: 'mint' };
      var newItem = {
        id: editId || ('sch-' + Date.now()),
        track: track,
        dayIdx: parseInt($('schedule-day').value, 10) || 0,
        span: parseInt($('schedule-span').value, 10) || 1,
        title: $('schedule-title').value.trim(),
        status: $('schedule-status').value,
        color: colorMap[track] || 'purple'
      };
      var items = Storage.loadStudySchedule();
      if (editId) {
        items = items.map(function (it) { return it.id === editId ? newItem : it; });
      } else {
        items.push(newItem);
      }
      Storage.saveStudySchedule(items);
      closeModal('modal-schedule');
      renderStudyScheduleMatrix();
    });
    $('btn-delete-schedule').addEventListener('click', function () {
      var editId = $('schedule-edit-id').value;
      if (!editId) return;
      var items = Storage.loadStudySchedule().filter(function (it) { return it.id !== editId; });
      Storage.saveStudySchedule(items);
      closeModal('modal-schedule');
      renderStudyScheduleMatrix();
    });

    // PDF Upload & Page Bookmark
    $('input-pdf-file').addEventListener('change', function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      var cat = $('input-pdf-category').value || 'Umum';
      PdfStore.savePdfFile(file, cat).then(function (record) {
        showPdfFeedback('Berhasil menyimpan "' + record.name + '" ke penyimpanan lokal (IndexedDB).', false);
        ev.target.value = '';
        renderPdfLibrary(record.id);
      }).catch(function (err) {
        showPdfFeedback('Gagal menyimpan PDF: ' + err.message, true);
      });
    });
    $('btn-save-pdf-page').addEventListener('click', function () {
      if (!appState.activePdfId) return;
      var pageVal = Math.max(1, parseInt($('input-pdf-last-page').value, 10) || 1);
      PdfStore.updatePdfProgress(appState.activePdfId, { lastPage: pageVal }).then(function (updated) {
        if (updated) {
          var frame = $('pdf-viewer-frame');
          if (appState.activePdfObjectUrl) {
            frame.src = appState.activePdfObjectUrl + '#page=' + pageVal;
          }
          $('pdf-reader-meta').textContent =
            (updated.category || 'Umum') + ' • ' + formatBytes(updated.size) + ' • Halaman tersimpan: Hal. ' + pageVal;
          renderPdfLibrary(null);
        }
      });
    });

    // Online / Offline Status Listeners
    window.addEventListener('online', updatePwaAndDateStatus);
    window.addEventListener('offline', updatePwaAndDateStatus);

    // Home / Try Out actions
    $('btn-start-exam').addEventListener('click', startNewExam);

    // Countdown Target Actions (Modal)
    $('form-exam-target').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var dateVal = $('input-target-date').value;
      if (!dateVal) return;
      var agencyVal = $('input-target-agency').value.trim();
      Storage.saveExamTarget({
        date: dateVal,
        agency: agencyVal,
        updatedAtMs: Date.now()
      });
      appState.quoteIndex = -1;
      renderCountdownBanner(false);
    });

    $('btn-clear-target').addEventListener('click', function () {
      Storage.clearExamTarget();
      $('input-target-date').value = '';
      $('input-target-agency').value = '';
      renderCountdownBanner(false);
    });

    $('btn-shuffle-quote').addEventListener('click', function () {
      renderCountdownBanner(true);
    });

    $('btn-resume-exam').addEventListener('click', resumeSavedExam);
    $('btn-discard-exam').addEventListener('click', function () {
      Storage.clearExamState();
      $('resume-banner').classList.add('hidden');
    });

    $('btn-open-bank-modal').addEventListener('click', function () {
      hideBankFeedback();
      openModal('modal-bank');
    });

    $('btn-reset-bank').addEventListener('click', function () {
      appState.customQuestions = [];
      Storage.clearCustomBank();
      rebuildActiveDeck();
    });

    // Modal close buttons & backdrop click
    var closeBtns = document.querySelectorAll('[data-close-modal]');
    for (var i = 0; i < closeBtns.length; i++) {
      closeBtns[i].addEventListener('click', function (ev) {
        closeModal(ev.currentTarget.getAttribute('data-close-modal'));
      });
    }

    // Bank modal tabs
    var tabBtns = document.querySelectorAll('[data-bank-tab]');
    for (var t = 0; t < tabBtns.length; t++) {
      tabBtns[t].addEventListener('click', function (ev) {
        var targetId = ev.currentTarget.getAttribute('data-bank-tab');
        for (var j = 0; j < tabBtns.length; j++) tabBtns[j].classList.remove('active');
        var panels = document.querySelectorAll('.tab-panel');
        for (var p = 0; p < panels.length; p++) panels[p].classList.remove('active');

        ev.currentTarget.classList.add('active');
        $(targetId).classList.add('active');
      });
    }

    // Bank templates & import
    $('btn-load-sample-text').addEventListener('click', function () {
      $('textarea-import-text').value = Parser.SAMPLE_TEMPLATES.text;
    });
    $('btn-download-txt-template').addEventListener('click', function () {
      downloadFile('template-soal-skd.txt', Parser.SAMPLE_TEMPLATES.text, 'text/plain;charset=utf-8');
    });
    $('btn-download-json-template').addEventListener('click', function () {
      downloadFile('template-soal-skd.json', Parser.SAMPLE_TEMPLATES.json, 'application/json;charset=utf-8');
    });
    $('btn-download-csv-template').addEventListener('click', function () {
      downloadFile('template-soal-skd.csv', Parser.SAMPLE_TEMPLATES.csv, 'text/csv;charset=utf-8');
    });
    $('btn-load-sample-json').addEventListener('click', function () {
      $('textarea-import-raw').value = Parser.SAMPLE_TEMPLATES.json;
    });
    $('btn-load-sample-csv').addEventListener('click', function () {
      $('textarea-import-raw').value = Parser.SAMPLE_TEMPLATES.csv;
    });

    $('btn-import-text').addEventListener('click', function () {
      try {
        var list = Parser.parseStructuredText($('textarea-import-text').value);
        applyImportedQuestions(list, false);
      } catch (err) {
        showBankFeedback(err.message, true);
      }
    });

    $('input-file-import').addEventListener('change', function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      $('selected-file-name').textContent = file.name;
      var reader = new FileReader();
      reader.onload = function (loadEv) {
        $('textarea-import-raw').value = String(loadEv.target.result || '');
      };
      reader.readAsText(file, 'UTF-8');
    });

    $('btn-import-raw').addEventListener('click', function () {
      var raw = $('textarea-import-raw').value.trim();
      if (!raw) {
        showBankFeedback('Silakan unggah file atau tempel isi JSON/CSV terlebih dahulu.', true);
        return;
      }
      try {
        var list;
        if (raw.charAt(0) === '[' || raw.charAt(0) === '{') {
          list = Parser.parseJSON(raw);
        } else if (raw.indexOf(',') !== -1 || raw.indexOf(';') !== -1) {
          list = Parser.parseCSV(raw);
        } else {
          list = Parser.parseStructuredText(raw);
        }
        applyImportedQuestions(list, false);
      } catch (err) {
        showBankFeedback(err.message, true);
      }
    });

    // Manual single question form
    $('manual-cat').addEventListener('change', function (ev) {
      var isTkp = ev.target.value === 'TKP';
      if (isTkp) {
        $('manual-key-group').classList.add('hidden');
        $('manual-tkp-group').classList.remove('hidden');
      } else {
        $('manual-key-group').classList.remove('hidden');
        $('manual-tkp-group').classList.add('hidden');
      }
    });

    $('form-add-single').addEventListener('submit', function (ev) {
      ev.preventDefault();
      try {
        var cat = $('manual-cat').value;
        var rawItem = {
          category: cat,
          topic: $('manual-topic').value.trim() || cat,
          question: $('manual-question').value.trim(),
          options: {
            A: $('manual-opt-a').value.trim(),
            B: $('manual-opt-b').value.trim(),
            C: $('manual-opt-c').value.trim(),
            D: $('manual-opt-d').value.trim(),
            E: $('manual-opt-e').value.trim()
          },
          explanation: $('manual-explanation').value.trim() || 'Pembahasan belum ditambahkan.'
        };
        if (cat === 'TKP') {
          rawItem.scores = $('manual-tkp-scores').value.trim();
        } else {
          rawItem.correctAnswer = $('manual-correct').value;
        }
        var parsedList = Parser.parseJSON(JSON.stringify([rawItem]));
        applyImportedQuestions(parsedList, false);
        $('form-add-single').reset();
        $('manual-cat').dispatchEvent(new Event('change'));
      } catch (err) {
        showBankFeedback(err.message, true);
      }
    });

    $('btn-clear-custom-in-modal').addEventListener('click', function () {
      appState.customQuestions = [];
      Storage.clearCustomBank();
      rebuildActiveDeck();
      showBankFeedback('Semua soal kustom dihapus. Paket dikembalikan ke soal bawaan.', false);
    });

    // Exam Navigation Controls
    $('btn-prev-question').addEventListener('click', function () {
      if (!appState.exam || appState.exam.currentIndex <= 0) return;
      navigateToQuestionIndex(appState.exam.currentIndex - 1);
    });

    $('btn-next-question').addEventListener('click', function () {
      if (!appState.exam) return;
      var lastIdx = appState.exam.questions.length - 1;
      if (appState.exam.currentIndex < lastIdx) {
        navigateToQuestionIndex(appState.exam.currentIndex + 1);
      } else {
        openFinishConfirmModal();
      }
    });

    $('btn-flag-question').addEventListener('click', function () {
      if (!appState.exam) return;
      var q = appState.exam.questions[appState.exam.currentIndex];
      var num = q.id || (appState.exam.currentIndex + 1);
      if (appState.exam.flags[num]) {
        delete appState.exam.flags[num];
      } else {
        appState.exam.flags[num] = true;
      }
      persistExamState();
      renderActiveQuestion();
      updateNavStatsAndTiles();
    });

    $('btn-clear-answer').addEventListener('click', function () {
      if (!appState.exam) return;
      var q = appState.exam.questions[appState.exam.currentIndex];
      var num = q.id || (appState.exam.currentIndex + 1);
      delete appState.exam.answers[num];
      persistExamState();
      renderActiveQuestion();
      updateNavStatsAndTiles();
    });

    $('btn-finish-exam').addEventListener('click', openFinishConfirmModal);
    $('btn-confirm-finish').addEventListener('click', function () {
      finishExam(false);
    });

    $('btn-toggle-mobile-grid').addEventListener('click', openMobileNav);
    $('btn-close-mobile-grid').addEventListener('click', closeMobileNav);

    // Results Actions
    $('btn-go-review').addEventListener('click', renderReviewView);
    $('btn-retake-exam').addEventListener('click', function () {
      Storage.clearExamState();
      startNewExam();
    });
    $('btn-result-home').addEventListener('click', function () {
      checkSavedExamBanner();
      refreshHomeMeta();
      switchView('home');
    });
    $('btn-result-history').addEventListener('click', renderHistoryView);
    $('btn-result-cta-history').addEventListener('click', renderHistoryView);
    $('btn-result-back-history').addEventListener('click', renderHistoryView);

    // Pacing Guard Evaluation Filter Tabs & Cards
    var pacingFilterBtns = document.querySelectorAll('[data-pacing-filter]');
    for (var pf = 0; pf < pacingFilterBtns.length; pf++) {
      pacingFilterBtns[pf].addEventListener('click', function (ev) {
        appState.pacingFilter = ev.currentTarget.getAttribute('data-pacing-filter') || 'slow';
        renderPacingFilteredTable();
      });
    }
    var pacingCards = document.querySelectorAll('[data-pacing-card]');
    for (var pc = 0; pc < pacingCards.length; pc++) {
      pacingCards[pc].addEventListener('click', function (ev) {
        appState.pacingFilter = ev.currentTarget.getAttribute('data-pacing-card') || 'slow';
        renderPacingFilteredTable();
      });
    }

    // History Actions
    $('btn-history-back-home').addEventListener('click', function () {
      checkSavedExamBanner();
      refreshHomeMeta();
      switchView('home');
    });
    $('btn-history-start-new').addEventListener('click', function () {
      switchView('tryout');
    });
    $('btn-export-history-csv').addEventListener('click', exportHistoryCsv);
    $('btn-clear-all-history').addEventListener('click', function () {
      requestDeleteHistory('ALL', '');
    });
    $('btn-confirm-delete-history').addEventListener('click', function () {
      if (appState.pendingDeleteHistoryId === 'ALL') {
        Storage.clearHistory();
      } else if (appState.pendingDeleteHistoryId) {
        Storage.deleteHistoryEntry(appState.pendingDeleteHistoryId);
      }
      appState.pendingDeleteHistoryId = null;
      closeModal('modal-delete-history');
      renderHistoryView();
    });

    // Review Actions & Filters
    $('btn-review-back-results').addEventListener('click', function () {
      switchView('results');
    });
    $('btn-review-retake').addEventListener('click', function () {
      Storage.clearExamState();
      startNewExam();
    });

    $('filter-subtest').addEventListener('change', renderReviewList);
    $('filter-condition').addEventListener('change', renderReviewList);

    $('btn-reset-review-filters').addEventListener('click', function () {
      $('filter-subtest').value = 'ALL';
      $('filter-condition').value = 'ALL';
      $('filter-jump-num').value = '';
      renderReviewList();
    });

    $('btn-review-jump').addEventListener('click', function () {
      var val = parseInt($('filter-jump-num').value, 10);
      if (isNaN(val) || val < 1 || val > 110) return;

      // Pastikan kartu soal target tampak dengan mereset filter bila tersembunyi
      if (!$('review-q-' + val)) {
        $('filter-subtest').value = 'ALL';
        $('filter-condition').value = 'ALL';
        renderReviewList();
      }
      var target = $('review-q-' + val);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  function checkSavedExamBanner() {
    var saved = Storage.loadExamState();
    var banner = $('resume-banner');
    var resumeBtn = $('btn-resume-exam');
    if (saved && saved.status === 'in_progress') {
      var ansCount = saved.answers ? Object.keys(saved.answers).length : 0;
      var rem = saved.endAtMs ? Math.max(0, Math.ceil((saved.endAtMs - Date.now()) / 1000)) : saved.remainingSeconds;
      resumeBtn.textContent = 'Lanjutkan Ujian';
      $('resume-banner-desc').textContent =
        'Peserta: ' + (saved.participantName || 'Peserta') +
        ' • ' + ansCount + ' / 110 soal terjawab • Sisa waktu: ' + Scoring.formatTimerClock(rem) + '.';
      banner.classList.remove('hidden');
    } else if (saved && saved.status === 'finished' && saved.result) {
      resumeBtn.textContent = 'Lihat Hasil Terakhir';
      $('resume-banner-desc').textContent =
        'Hasil ujian terakhir (' + (saved.participantName || 'Peserta') + '): Skor ' +
        saved.result.totalScore + ' / 550.';
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && window.location && window.location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('./sw.js').then(function () {
        appState.swReady = true;
        updatePwaAndDateStatus();
      }).catch(function (err) {
        console.warn('Registrasi Service Worker dilewati:', err);
      });
    }
  }

  function init() {
    appState.defaultBank = DefaultQuestions.getBank();
    appState.customQuestions = Storage.loadCustomBank() || [];
    rebuildActiveDeck();
    refreshHomeMeta();
    bindEvents();
    registerServiceWorker();

    // Cek apakah pengguna sedang di tengah ujian saat halaman ter-refresh
    var saved = Storage.loadExamState();
    if (saved && saved.status === 'in_progress') {
      resumeSavedExam();
      return;
    }

    checkSavedExamBanner();
    switchView('home');
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
