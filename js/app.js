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

  var OPTION_KEYS = ['A', 'B', 'C', 'D', 'E'];

  // ==================== STATE APLIKASI ====================
  var appState = {
    view: 'home', // 'home' | 'exam' | 'results' | 'review' | 'history'
    defaultBank: [],
    customQuestions: [],
    activeDeck: [],
    deckStats: { totalCustom: 0, twkCustom: 0, tiuCustom: 0, tkpCustom: 0 },
    exam: null,
    timerId: null,
    pendingDeleteHistoryId: null,
    quoteIndex: -1,
    isEditingTarget: false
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
    var views = ['home', 'exam', 'results', 'review', 'history'];
    for (var i = 0; i < views.length; i++) {
      var el = $('view-' + views[i]);
      if (el) {
        if (views[i] === viewName) el.classList.add('active');
        else el.classList.remove('active');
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

  function startTimerLoop() {
    stopTimer();
    updateTimerUI();

    appState.timerId = setInterval(function () {
      if (!appState.exam || appState.exam.status !== 'in_progress') {
        stopTimer();
        return;
      }

      var now = Date.now();
      var rem = Math.max(0, Math.ceil((appState.exam.endAtMs - now) / 1000));
      appState.exam.remainingSeconds = rem;
      updateTimerUI();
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
      appState.exam = saved;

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
            appState.exam.currentIndex = qNum - 1;
            persistExamState();
            renderActiveQuestion();
            updateNavStatsAndTiles();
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

    refreshHomeHistoryMeta();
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

    switchView('results');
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
    var history = Storage.loadHistory();
    var section = $('countdown-section');
    var displayPanel = $('countdown-display-panel');
    var formPanel = $('countdown-form-panel');
    if (!section || !displayPanel || !formPanel) return;

    // Hitung progress latihan dari Riwayat Try Out
    var totalTo = history.length;
    var passedTo = 0;
    var bestTo = 0;
    for (var i = 0; i < history.length; i++) {
      var s = history[i].summary || {};
      if (s.allPassed && s.twkPassed && s.tiuPassed && s.tkpPassed) passedTo++;
      if (Number(s.totalScore || 0) > bestTo) bestTo = Number(s.totalScore || 0);
    }

    $('countdown-setup-count').textContent = totalTo + ' sesi';
    $('countdown-progress-text').innerHTML =
      'Kamu sudah menyelesaikan <strong>' + totalTo + ' sesi Try Out</strong> menjelang hari ujian.';
    $('countdown-progress-sub').textContent = totalTo > 0
      ? 'Skor tertinggi: ' + bestTo + ' / 550 • Lulus PG: ' + passedTo + ' kali'
      : 'Belum ada sesi selesai. Mulai simulasi pertama Anda!';

    var showForm = !target || appState.isEditingTarget;
    if (showForm) {
      displayPanel.classList.add('hidden');
      formPanel.classList.remove('hidden');
      section.className = 'card countdown-card';

      if (target) {
        $('input-target-date').value = target.date || '';
        $('input-target-agency').value = target.agency || '';
        $('btn-cancel-target').classList.remove('hidden');
        $('btn-clear-target').classList.remove('hidden');
      } else {
        $('btn-cancel-target').classList.add('hidden');
        $('btn-clear-target').classList.add('hidden');
      }
      return;
    }

    formPanel.classList.add('hidden');
    displayPanel.classList.remove('hidden');

    var targetDate = parseYmdLocal(target.date);
    if (!targetDate) {
      appState.isEditingTarget = true;
      renderCountdownBanner();
      return;
    }

    var today = getTodayLocalMidnight();
    var diffDays = Math.round((targetDate.getTime() - today.getTime()) / 86400000);

    var phaseBadge = $('countdown-phase-badge');
    var headlineEl = $('countdown-headline');
    var sublineEl = $('countdown-subline');
    var expiredActions = $('countdown-expired-actions');
    var agencyBadge = $('countdown-agency-badge');

    if (target.agency) {
      agencyBadge.textContent = 'Target: ' + target.agency;
      agencyBadge.classList.remove('hidden');
    } else {
      agencyBadge.classList.add('hidden');
    }

    $('countdown-date-label').textContent = formatFullIndoDate(targetDate);

    section.className = 'card countdown-card';
    expiredActions.classList.add('hidden');

    if (diffDays > 0) {
      headlineEl.textContent = 'H-' + diffDays + ' Menuju Ujian SKD';
      sublineEl.textContent = 'Tinggal ' + diffDays + ' Hari Lagi!';

      if (diffDays > 30) {
        phaseBadge.textContent = 'Fase Membangun Kebiasaan';
        phaseBadge.className = 'pill pill-blue';
      } else if (diffDays >= 14) {
        phaseBadge.textContent = 'Fase Pemantapan';
        phaseBadge.className = 'pill pill-tiu';
      } else if (diffDays >= 7) {
        phaseBadge.textContent = 'Fase Penguatan Evaluasi';
        phaseBadge.className = 'pill pill-tkp';
        section.classList.add('state-urgent');
      } else {
        phaseBadge.textContent = 'Fase Menjaga Ketenangan (<7 Hari)';
        phaseBadge.className = 'pill';
        phaseBadge.style.background = '#fef3c7';
        phaseBadge.style.color = '#92400e';
        section.classList.add('state-urgent');
      }
    } else if (diffDays === 0) {
      section.classList.add('state-hari-h');
      phaseBadge.textContent = 'Hari H Ujian!';
      phaseBadge.className = 'pill pill-green';
      headlineEl.textContent = 'Hari Ini Ujian SKD!';
      sublineEl.textContent = 'Hari Ini Ujian SKD! Tetap tenang, fokus, dan berikan yang terbaik!';
    } else {
      var passedDays = Math.abs(diffDays);
      section.classList.add('state-expired');
      phaseBadge.textContent = 'Jadwal Terlewati';
      phaseBadge.className = 'pill';
      phaseBadge.style.background = '#fee2e2';
      phaseBadge.style.color = '#b91c1c';
      headlineEl.textContent = 'Target Terlewat (' + passedDays + ' Hari Lalu)';
      sublineEl.textContent = 'Atur ulang target tanggal ujian baru Anda.';
      expiredActions.classList.remove('hidden');
    }

    if (diffDays >= 7) {
      phaseBadge.style.background = '';
      phaseBadge.style.color = '';
    }

    var bucket = getMotivationBucket(diffDays);
    $('countdown-quote-text').textContent = '“' + pickQuoteForBucket(bucket, Boolean(forceNewQuote)) + '”';
  }

  function refreshHomeMeta() {
    refreshHomeHistoryMeta();
    renderCountdownBanner(false);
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
    // Home actions
    $('btn-start-exam').addEventListener('click', startNewExam);

    // Countdown Target Actions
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
      appState.isEditingTarget = false;
      appState.quoteIndex = -1;
      renderCountdownBanner(false);
    });

    $('btn-edit-target').addEventListener('click', function () {
      appState.isEditingTarget = true;
      renderCountdownBanner(false);
    });

    $('btn-reset-expired-target').addEventListener('click', function () {
      appState.isEditingTarget = true;
      renderCountdownBanner(false);
    });

    $('btn-cancel-target').addEventListener('click', function () {
      appState.isEditingTarget = false;
      renderCountdownBanner(false);
    });

    $('btn-clear-target').addEventListener('click', function () {
      Storage.clearExamTarget();
      $('input-target-date').value = '';
      $('input-target-agency').value = '';
      appState.isEditingTarget = false;
      renderCountdownBanner(false);
    });

    $('btn-shuffle-quote').addEventListener('click', function () {
      renderCountdownBanner(true);
    });

    $('btn-countdown-history').addEventListener('click', renderHistoryView);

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
      appState.exam.currentIndex--;
      persistExamState();
      renderActiveQuestion();
      updateNavStatsAndTiles();
    });

    $('btn-next-question').addEventListener('click', function () {
      if (!appState.exam) return;
      var lastIdx = appState.exam.questions.length - 1;
      if (appState.exam.currentIndex < lastIdx) {
        appState.exam.currentIndex++;
        persistExamState();
        renderActiveQuestion();
        updateNavStatsAndTiles();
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

    // History Actions
    $('btn-home-history').addEventListener('click', renderHistoryView);
    $('btn-history-back-home').addEventListener('click', function () {
      checkSavedExamBanner();
      refreshHomeMeta();
      switchView('home');
    });
    $('btn-history-start-new').addEventListener('click', function () {
      checkSavedExamBanner();
      refreshHomeMeta();
      switchView('home');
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

  function init() {
    appState.defaultBank = DefaultQuestions.getBank();
    appState.customQuestions = Storage.loadCustomBank() || [];
    rebuildActiveDeck();
    refreshHomeMeta();
    bindEvents();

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
