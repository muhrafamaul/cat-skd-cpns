/**
 * storage.js — Manajemen penyimpanan lokal (localStorage) agar progres ujian
 * dan bank soal kustom tidak hilang saat halaman di-refresh.
 */
(function (global) {
  'use strict';

  var KEYS = {
    EXAM_STATE: 'cat_cpns_skd_exam_state_v1',
    CUSTOM_BANK: 'cat_cpns_skd_custom_bank_v1',
    BANK_MODE: 'cat_cpns_skd_bank_mode_v1',
    HISTORY: 'cat_cpns_skd_history_v1',
    HISTORY_SEQ: 'cat_cpns_skd_history_seq_v1',
    EXAM_TARGET: 'cat_cpns_skd_exam_target_v1',
    STUDY_SCHEDULE: 'cat_cpns_skd_study_schedule_v1'
  };

  function safeGet(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      console.warn('Gagal membaca localStorage:', err);
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn('Gagal menyimpan ke localStorage:', err);
      return false;
    }
  }

  function safeRemove(key) {
    try {
      global.localStorage.removeItem(key);
    } catch (err) {
      console.warn('Gagal menghapus localStorage:', err);
    }
  }

  global.CatStorage = {
    KEYS: KEYS,

    loadExamState: function () {
      return safeGet(KEYS.EXAM_STATE, null);
    },

    saveExamState: function (state) {
      return safeSet(KEYS.EXAM_STATE, state);
    },

    clearExamState: function () {
      safeRemove(KEYS.EXAM_STATE);
    },

    loadCustomBank: function () {
      return safeGet(KEYS.CUSTOM_BANK, null);
    },

    saveCustomBank: function (bank) {
      return safeSet(KEYS.CUSTOM_BANK, bank);
    },

    clearCustomBank: function () {
      safeRemove(KEYS.CUSTOM_BANK);
    },

    loadBankMode: function () {
      return safeGet(KEYS.BANK_MODE, { source: 'default', label: 'Bank Soal Bawaan (110 Soal)' });
    },

    saveBankMode: function (mode) {
      return safeSet(KEYS.BANK_MODE, mode);
    },

    loadHistory: function () {
      var list = safeGet(KEYS.HISTORY, []);
      return Array.isArray(list) ? list : [];
    },

    saveHistory: function (list) {
      return safeSet(KEYS.HISTORY, Array.isArray(list) ? list : []);
    },

    addHistoryEntry: function (entry) {
      var list = this.loadHistory();
      // Cegah duplikasi jika examId yang sama sudah tersimpan
      var exists = list.some(function (item) {
        return item && entry && item.id === entry.id;
      });
      if (exists) return list;
      list.unshift(entry); // Terbaru di paling atas
      this.saveHistory(list);
      return list;
    },

    deleteHistoryEntry: function (entryId) {
      var list = this.loadHistory().filter(function (item) {
        return item && item.id !== entryId;
      });
      this.saveHistory(list);
      return list;
    },

    clearHistory: function () {
      safeRemove(KEYS.HISTORY);
      safeRemove(KEYS.HISTORY_SEQ);
      return [];
    },

    getNextTryOutNumber: function () {
      var storedSeq = Number(safeGet(KEYS.HISTORY_SEQ, 0)) || 0;
      var list = this.loadHistory();
      var maxFound = 0;
      for (var i = 0; i < list.length; i++) {
        var m = String(list[i].tryOutName || '').match(/^TO CAT CPNS\s+(\d+)$/i);
        if (m) {
          var n = Number(m[1]);
          if (n > maxFound) maxFound = n;
        }
      }
      return Math.max(storedSeq, maxFound, list.length) + 1;
    },

    bumpTryOutSequence: function (usedNumber) {
      var current = Number(safeGet(KEYS.HISTORY_SEQ, 0)) || 0;
      if (usedNumber > current) {
        safeSet(KEYS.HISTORY_SEQ, usedNumber);
      }
    },

    loadExamTarget: function () {
      var data = safeGet(KEYS.EXAM_TARGET, null);
      if (!data || !data.date) return null;
      return data;
    },

    saveExamTarget: function (target) {
      return safeSet(KEYS.EXAM_TARGET, target);
    },

    clearExamTarget: function () {
      safeRemove(KEYS.EXAM_TARGET);
    },

    loadStudySchedule: function () {
      var list = safeGet(KEYS.STUDY_SCHEDULE, null);
      if (Array.isArray(list)) return list;
      return [
        { id: 'sch-1', track: 'TWK', dayIdx: 0, span: 2, title: 'Pancasila & UUD', status: 'Selesai', color: 'purple' },
        { id: 'sch-2', track: 'TIU', dayIdx: 2, span: 2, title: 'Drill Deret & Silogisme', status: 'Aktif', color: 'amber' },
        { id: 'sch-3', track: 'TKP', dayIdx: 4, span: 2, title: 'Pola Skor 5 TKP', status: 'Terjadwal', color: 'coral' },
        { id: 'sch-4', track: 'TO', dayIdx: 5, span: 2, title: 'Try Out 110 Soal', status: 'Rutin', color: 'mint' }
      ];
    },

    saveStudySchedule: function (items) {
      return safeSet(KEYS.STUDY_SCHEDULE, Array.isArray(items) ? items : []);
    }
  };
})(window);
