/**
 * scoring.js — Sistem penilaian resmi CAT SKD CPNS BKN.
 * TWK (1-30): Benar +5, Salah/Kosong 0 | Maks 150 | Ambang Batas 65
 * TIU (31-65): Benar +5, Salah/Kosong 0 | Maks 175 | Ambang Batas 80
 * TKP (66-110): Bobot 1-5, Kosong 0     | Maks 225 | Ambang Batas 166
 * Total Skor Maksimal: 550
 */
(function (global) {
  'use strict';

  var CONFIG = {
    TOTAL_QUESTIONS: 110,
    EXAM_DURATION_SECONDS: 100 * 60, // 100 menit = 6000 detik
    SUBTESTS: {
      TWK: {
        code: 'TWK',
        name: 'Tes Wawasan Kebangsaan',
        start: 1,
        end: 30,
        count: 30,
        maxScore: 150,
        passingGrade: 65
      },
      TIU: {
        code: 'TIU',
        name: 'Tes Intelegensia Umum',
        start: 31,
        end: 65,
        count: 35,
        maxScore: 175,
        passingGrade: 80
      },
      TKP: {
        code: 'TKP',
        name: 'Tes Karakteristik Pribadi',
        start: 66,
        end: 110,
        count: 45,
        maxScore: 225,
        passingGrade: 166
      }
    }
  };

  function getCategoryByNumber(num) {
    if (num >= 1 && num <= 30) return 'TWK';
    if (num >= 31 && num <= 65) return 'TIU';
    return 'TKP';
  }

  function evaluateExam(questions, answers, flags, usedSeconds) {
    var safeAnswers = answers || {};
    var safeFlags = flags || {};

    var summary = {
      TWK: {
        code: 'TWK',
        name: CONFIG.SUBTESTS.TWK.name,
        total: CONFIG.SUBTESTS.TWK.count,
        score: 0,
        maxScore: CONFIG.SUBTESTS.TWK.maxScore,
        passingGrade: CONFIG.SUBTESTS.TWK.passingGrade,
        passed: false,
        correct: 0,
        wrong: 0,
        unanswered: 0
      },
      TIU: {
        code: 'TIU',
        name: CONFIG.SUBTESTS.TIU.name,
        total: CONFIG.SUBTESTS.TIU.count,
        score: 0,
        maxScore: CONFIG.SUBTESTS.TIU.maxScore,
        passingGrade: CONFIG.SUBTESTS.TIU.passingGrade,
        passed: false,
        correct: 0,
        wrong: 0,
        unanswered: 0
      },
      TKP: {
        code: 'TKP',
        name: CONFIG.SUBTESTS.TKP.name,
        total: CONFIG.SUBTESTS.TKP.count,
        score: 0,
        maxScore: CONFIG.SUBTESTS.TKP.maxScore,
        passingGrade: CONFIG.SUBTESTS.TKP.passingGrade,
        passed: false,
        answered: 0,
        unanswered: 0,
        distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0, 0: 0 }
      }
    };

    var totalAnswered = 0;
    var totalFlagged = 0;
    var items = [];

    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      var num = q.id || (i + 1);
      var cat = q.category || getCategoryByNumber(num);
      var userAns = safeAnswers[num] || null;
      var isFlagged = Boolean(safeFlags[num]);

      if (userAns) totalAnswered++;
      if (isFlagged) totalFlagged++;

      var earned = 0;
      var status = 'unanswered'; // 'correct' | 'wrong' | 'unanswered' | 'tkp-max' | 'tkp-partial'

      if (cat === 'TKP') {
        if (userAns && q.scores && typeof q.scores[userAns] === 'number') {
          earned = q.scores[userAns];
          summary.TKP.answered++;
          status = earned === 5 ? 'tkp-max' : 'tkp-partial';
        } else {
          earned = 0;
          summary.TKP.unanswered++;
          status = 'unanswered';
        }
        summary.TKP.score += earned;
        var bucket = Math.max(0, Math.min(5, Math.round(earned)));
        summary.TKP.distribution[bucket]++;
      } else {
        var bucketObj = summary[cat];
        if (!userAns) {
          earned = 0;
          bucketObj.unanswered++;
          status = 'unanswered';
        } else if (userAns === q.correctAnswer) {
          earned = 5;
          bucketObj.correct++;
          status = 'correct';
        } else {
          earned = 0;
          bucketObj.wrong++;
          status = 'wrong';
        }
        bucketObj.score += earned;
      }

      items.push({
        id: num,
        category: cat,
        userAnswer: userAns,
        flagged: isFlagged,
        earnedScore: earned,
        status: status
      });
    }

    summary.TWK.passed = summary.TWK.score >= summary.TWK.passingGrade;
    summary.TIU.passed = summary.TIU.score >= summary.TIU.passingGrade;
    summary.TKP.passed = summary.TKP.score >= summary.TKP.passingGrade;

    var totalScore = summary.TWK.score + summary.TIU.score + summary.TKP.score;
    var allPassed = summary.TWK.passed && summary.TIU.passed && summary.TKP.passed;

    var clampedUsed = Math.max(0, Math.min(CONFIG.EXAM_DURATION_SECONDS, Math.round(usedSeconds || 0)));
    var avgPerAll = questions.length > 0 ? clampedUsed / questions.length : 0;
    var avgPerAnswered = totalAnswered > 0 ? clampedUsed / totalAnswered : 0;

    return {
      totalScore: totalScore,
      maxScore: 550,
      allPassed: allPassed,
      subtests: summary,
      totalQuestions: questions.length,
      totalAnswered: totalAnswered,
      totalUnanswered: questions.length - totalAnswered,
      totalFlagged: totalFlagged,
      usedSeconds: clampedUsed,
      avgSecondsPerQuestion: avgPerAll,
      avgSecondsPerAnswered: avgPerAnswered,
      items: items
    };
  }

  function evaluatePacing(questions, answers, questionDurations) {
    var safeAnswers = answers || {};
    var safeDurations = questionDurations || {};
    var counts = { fast: 0, normal: 0, slow: 0, unvisitedInFast: 0 };
    var items = [];

    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      var num = q.id || (i + 1);
      var cat = q.category || getCategoryByNumber(num);
      var userAns = safeAnswers[num] || null;
      var rawSec = Number(safeDurations[num] || 0);
      var sec = isNaN(rawSec) || rawSec < 0 ? 0 : Math.floor(rawSec);

      var bucket;
      if (sec <= 30) {
        bucket = 'fast';
        counts.fast++;
        if (sec === 0 && !userAns) {
          counts.unvisitedInFast++;
        }
      } else if (sec <= 90) {
        bucket = 'normal';
        counts.normal++;
      } else {
        bucket = 'slow';
        counts.slow++;
      }

      var statusLabel = 'Kosong';
      var statusKind = 'empty';
      if (cat === 'TKP') {
        if (userAns && q.scores && typeof q.scores[userAns] === 'number') {
          var pts = q.scores[userAns];
          statusLabel = 'Skor ' + pts + '/5';
          statusKind = pts === 5 ? 'correct' : 'partial';
        }
      } else {
        if (!userAns) {
          statusLabel = 'Kosong';
          statusKind = 'empty';
        } else if (userAns === q.correctAnswer) {
          statusLabel = 'Benar';
          statusKind = 'correct';
        } else {
          statusLabel = 'Salah';
          statusKind = 'wrong';
        }
      }

      items.push({
        id: num,
        category: cat,
        topic: q.topic || cat,
        duration: sec,
        bucket: bucket,
        userAnswer: userAns,
        statusLabel: statusLabel,
        statusKind: statusKind
      });
    }

    return {
      counts: counts,
      items: items
    };
  }

  function formatDurationWords(seconds) {
    var s = Math.max(0, Math.round(seconds || 0));
    var mins = Math.floor(s / 60);
    var secs = s % 60;
    if (mins === 0) return secs + ' detik';
    if (secs === 0) return mins + ' menit';
    return mins + ' menit ' + secs + ' detik';
  }

  function formatTimerClock(seconds) {
    var s = Math.max(0, Math.floor(seconds || 0));
    var mins = Math.floor(s / 60);
    var secs = s % 60;
    var mStr = mins < 10 ? '0' + mins : String(mins);
    var sStr = secs < 10 ? '0' + secs : String(secs);
    return mStr + ':' + sStr;
  }

  global.CatScoring = {
    CONFIG: CONFIG,
    getCategoryByNumber: getCategoryByNumber,
    evaluateExam: evaluateExam,
    evaluatePacing: evaluatePacing,
    formatDurationWords: formatDurationWords,
    formatTimerClock: formatTimerClock
  };
})(window);
