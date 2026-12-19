/**
 * pdf-store.js — Penyimpanan lokal Materi PDF berbasis IndexedDB
 * Menyimpan file PDF (Blob), jumlah/halaman terakhir dibaca, dan waktu buka terakhir.
 */
(function (global) {
  'use strict';

  var DB_NAME = 'cat_cpns_pdf_library_v1';
  var DB_VERSION = 1;
  var STORE_NAME = 'pdfs';

  function openDb() {
    return new Promise(function (resolve, reject) {
      if (!global.indexedDB) {
        reject(new Error('IndexedDB tidak didukung di browser ini.'));
        return;
      }
      var req = global.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function (ev) {
        var db = ev.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          var store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('lastOpenedAt', 'lastOpenedAt', { unique: false });
        }
      };
      req.onsuccess = function (ev) {
        resolve(ev.target.result);
      };
      req.onerror = function () {
        reject(req.error || new Error('Gagal membuka IndexedDB.'));
      };
    });
  }

  function listPdfs() {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, 'readonly');
        var store = tx.objectStore(STORE_NAME);
        var req = store.getAll();
        req.onsuccess = function () {
          var rows = Array.isArray(req.result) ? req.result : [];
          rows.sort(function (a, b) {
            return (b.lastOpenedAt || b.addedAt || 0) - (a.lastOpenedAt || a.addedAt || 0);
          });
          resolve(rows);
        };
        req.onerror = function () {
          reject(req.error || new Error('Gagal membaca daftar PDF.'));
        };
      });
    });
  }

  function getPdf(id) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, 'readonly');
        var store = tx.objectStore(STORE_NAME);
        var req = store.get(id);
        req.onsuccess = function () {
          resolve(req.result || null);
        };
        req.onerror = function () {
          reject(req.error || new Error('Gagal membaca file PDF.'));
        };
      });
    });
  }

  function savePdfFile(file, categoryTag) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var now = Date.now();
        var record = {
          id: 'pdf-' + now + '-' + Math.random().toString(36).slice(2, 7),
          name: file.name || 'Materi SKD.pdf',
          size: file.size || 0,
          category: categoryTag || 'Umum',
          blob: file,
          lastPage: 1,
          totalPages: 0,
          addedAt: now,
          lastOpenedAt: now
        };
        var tx = db.transaction(STORE_NAME, 'readwrite');
        var store = tx.objectStore(STORE_NAME);
        var req = store.put(record);
        req.onsuccess = function () {
          resolve(record);
        };
        req.onerror = function () {
          reject(req.error || new Error('Gagal menyimpan PDF ke IndexedDB.'));
        };
      });
    });
  }

  function updatePdfProgress(id, updates) {
    return getPdf(id).then(function (existing) {
      if (!existing) return null;
      return openDb().then(function (db) {
        return new Promise(function (resolve, reject) {
          var next = Object.assign({}, existing, updates || {});
          var tx = db.transaction(STORE_NAME, 'readwrite');
          var store = tx.objectStore(STORE_NAME);
          var req = store.put(next);
          req.onsuccess = function () {
            resolve(next);
          };
          req.onerror = function () {
            reject(req.error || new Error('Gagal memperbarui progres PDF.'));
          };
        });
      });
    });
  }

  function deletePdf(id) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, 'readwrite');
        var store = tx.objectStore(STORE_NAME);
        var req = store.delete(id);
        req.onsuccess = function () {
          resolve(true);
        };
        req.onerror = function () {
          reject(req.error || new Error('Gagal menghapus PDF.'));
        };
      });
    });
  }

  global.CatPdfStore = {
    listPdfs: listPdfs,
    getPdf: getPdf,
    savePdfFile: savePdfFile,
    updatePdfProgress: updatePdfProgress,
    deletePdf: deletePdf
  };
})(window);
