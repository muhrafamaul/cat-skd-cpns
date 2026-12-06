/**
 * parser.js — Parser & validator untuk Impor Bank Soal Mandiri
 * Mendukung format JSON, CSV, dan Teks Terstruktur (copy-paste dari buku latihan).
 */
(function (global) {
  'use strict';

  var OPTION_KEYS = ['A', 'B', 'C', 'D', 'E'];

  function normalizeCategory(raw, fallbackIndex) {
    var val = String(raw || '').trim().toUpperCase();
    if (val === 'TWK' || val.indexOf('WAWASAN') !== -1) return 'TWK';
    if (val === 'TIU' || val.indexOf('INTELEGENSIA') !== -1 || val.indexOf('INTELIGENSIA') !== -1) return 'TIU';
    if (val === 'TKP' || val.indexOf('KARAKTERISTIK') !== -1) return 'TKP';
    if (typeof fallbackIndex === 'number') {
      return global.CatScoring.getCategoryByNumber(fallbackIndex);
    }
    return 'TWK';
  }

  function parseTkpScores(rawScores) {
    if (!rawScores) return null;

    // Jika sudah berbentuk objek { A: 5, B: 4, ... }
    if (typeof rawScores === 'object' && !Array.isArray(rawScores)) {
      var obj = {};
      var validCount = 0;
      for (var i = 0; i < OPTION_KEYS.length; i++) {
        var k = OPTION_KEYS[i];
        var num = Number(rawScores[k] !== undefined ? rawScores[k] : rawScores[k.toLowerCase()]);
        if (!isNaN(num) && num >= 1 && num <= 5) {
          obj[k] = Math.round(num);
          validCount++;
        }
      }
      return validCount === 5 ? obj : null;
    }

    // Jika berbentuk array [5, 4, 3, 2, 1]
    if (Array.isArray(rawScores) && rawScores.length === 5) {
      var arrObj = {};
      for (var j = 0; j < 5; j++) {
        var n = Number(rawScores[j]);
        if (isNaN(n) || n < 1 || n > 5) return null;
        arrObj[OPTION_KEYS[j]] = Math.round(n);
      }
      return arrObj;
    }

    // Jika berbentuk string: "A=5, B=3, C=4, D=2, E=1" atau "5,3,4,2,1" atau "5-3-4-2-1"
    var text = String(rawScores).trim();
    if (!text) return null;

    var mapped = {};
    var pairMatches = text.match(/([A-Ea-e])\s*[:=]\s*([1-5])/g);
    if (pairMatches && pairMatches.length === 5) {
      for (var p = 0; p < pairMatches.length; p++) {
        var m = pairMatches[p].match(/([A-Ea-e])\s*[:=]\s*([1-5])/);
        if (m) mapped[m[1].toUpperCase()] = Number(m[2]);
      }
      if (Object.keys(mapped).length === 5) return mapped;
    }

    var nums = text.split(/[,;\-\/\s]+/).filter(Boolean);
    if (nums.length === 5) {
      var seqObj = {};
      for (var s = 0; s < 5; s++) {
        var val = Number(nums[s]);
        if (isNaN(val) || val < 1 || val > 5) return null;
        seqObj[OPTION_KEYS[s]] = Math.round(val);
      }
      return seqObj;
    }

    return null;
  }

  function normalizeQuestion(raw, idx) {
    var category = normalizeCategory(raw.category || raw.kategori || raw.subtes || raw.type, idx + 1);
    var questionText = String(raw.question || raw.soal || raw.text || raw.pertanyaan || '').trim();
    if (!questionText) {
      throw new Error('Teks soal kosong pada entri ke-' + (idx + 1));
    }

    var optsRaw = raw.options || raw.pilihan || raw.opsi || {};
    var options = {};
    for (var i = 0; i < OPTION_KEYS.length; i++) {
      var key = OPTION_KEYS[i];
      var candidate =
        optsRaw[key] ||
        optsRaw[key.toLowerCase()] ||
        raw[key] ||
        raw[key.toLowerCase()] ||
        raw['opsi_' + key.toLowerCase()] ||
        raw['pilihan_' + key.toLowerCase()];
      options[key] = String(candidate || '').trim();
      if (!options[key]) {
        throw new Error('Opsi ' + key + ' kosong pada soal: "' + questionText.slice(0, 40) + '..."');
      }
    }

    var explanation = String(raw.explanation || raw.pembahasan || raw.penjelasan || 'Pembahasan belum ditambahkan.').trim();
    var topic = String(raw.topic || raw.topik || raw.materi || category).trim();
    var imageUrl = String(raw.imageUrl || raw.gambar || raw.image || '').trim();

    var result = {
      id: Number(raw.id || raw.nomor || 0) || null,
      category: category,
      topic: topic,
      question: questionText,
      imageUrl: imageUrl,
      mediaHtml: '',
      options: options,
      explanation: explanation,
      isCustom: true
    };

    if (category === 'TKP') {
      var scores = parseTkpScores(raw.scores || raw.bobot || raw.poin || raw.nilai || raw.kunci);
      if (!scores) {
        // Fallback jika hanya ada 1 huruf kunci, beri skor 5 untuk kunci dan 4..1 sisanya
        var singleKey = String(raw.correctAnswer || raw.kunci || '').trim().toUpperCase();
        if (OPTION_KEYS.indexOf(singleKey) !== -1) {
          scores = {};
          var fallbackRank = 4;
          for (var k = 0; k < OPTION_KEYS.length; k++) {
            var optK = OPTION_KEYS[k];
            if (optK === singleKey) {
              scores[optK] = 5;
            } else {
              scores[optK] = fallbackRank--;
            }
          }
        } else {
          throw new Error('Bobot TKP (1-5 untuk A-E) tidak valid pada soal: "' + questionText.slice(0, 40) + '..."');
        }
      }
      result.scores = scores;
    } else {
      var keyAns = String(raw.correctAnswer || raw.kunci || raw.jawaban || raw.answer || '').trim().toUpperCase();
      if (OPTION_KEYS.indexOf(keyAns) === -1) {
        throw new Error('Kunci jawaban harus A/B/C/D/E pada soal: "' + questionText.slice(0, 40) + '..."');
      }
      result.correctAnswer = keyAns;
    }

    return result;
  }

  function parseJSON(text) {
    var data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error('Format JSON tidak valid: ' + e.message);
    }

    var list = Array.isArray(data) ? data : (data && Array.isArray(data.questions) ? data.questions : null);
    if (!list || list.length === 0) {
      throw new Error('JSON harus berupa array soal [...] atau objek { "questions": [...] } yang tidak kosong.');
    }

    var parsed = [];
    for (var i = 0; i < list.length; i++) {
      parsed.push(normalizeQuestion(list[i], i));
    }
    return parsed;
  }

  function splitCsvLine(line, delimiter) {
    var result = [];
    var current = '';
    var inQuotes = false;

    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  }

  function parseCSV(text) {
    var clean = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    if (!clean) throw new Error('Isi CSV kosong.');

    var lines = clean.split('\n').filter(function (l) { return l.trim().length > 0; });
    if (lines.length < 2) {
      throw new Error('CSV minimal berisi 1 baris header dan 1 baris soal.');
    }

    // Deteksi delimiter (koma atau titik koma)
    var firstLine = lines[0];
    var commaCount = (firstLine.match(/,/g) || []).length;
    var semiCount = (firstLine.match(/;/g) || []).length;
    var delimiter = semiCount > commaCount ? ';' : ',';

    var headers = splitCsvLine(lines[0], delimiter).map(function (h) {
      return h.toLowerCase().replace(/\s+/g, '_');
    });

    var parsed = [];
    for (var r = 1; r < lines.length; r++) {
      var cols = splitCsvLine(lines[r], delimiter);
      if (cols.length < 8) {
        throw new Error('Baris CSV ke-' + (r + 1) + ' tidak memiliki cukup kolom (minimal kategori, soal, opsi A-E, kunci/bobot).');
      }

      var rowObj = {};
      for (var c = 0; c < headers.length; c++) {
        rowObj[headers[c]] = cols[c] !== undefined ? cols[c] : '';
      }

      // Support positional fallback if header names vary slightly
      var rawObj = {
        category: rowObj.kategori || rowObj.category || rowObj.subtes || cols[0],
        topic: rowObj.topik || rowObj.topic || rowObj.materi || '',
        question: rowObj.soal || rowObj.question || rowObj.pertanyaan || cols[1],
        A: rowObj.a || rowObj.opsi_a || rowObj.pilihan_a,
        B: rowObj.b || rowObj.opsi_b || rowObj.pilihan_b,
        C: rowObj.c || rowObj.opsi_c || rowObj.pilihan_c,
        D: rowObj.d || rowObj.opsi_d || rowObj.pilihan_d,
        E: rowObj.e || rowObj.opsi_e || rowObj.pilihan_e,
        kunci: rowObj.kunci || rowObj.jawaban || rowObj.correctanswer || rowObj.kunci_atau_bobot,
        bobot: rowObj.bobot || rowObj.scores || rowObj.poin || rowObj.kunci_atau_bobot,
        pembahasan: rowObj.pembahasan || rowObj.explanation || rowObj.penjelasan || ''
      };

      parsed.push(normalizeQuestion(rawObj, r - 1));
    }

    return parsed;
  }

  function parseStructuredText(text) {
    var clean = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    if (!clean) throw new Error('Teks soal kosong.');

    // Pisahkan blok berdasarkan "---" atau "===" atau baris kosong sebelum [TWK]/[TIU]/[TKP] atau "Kategori:"
    var blocks = clean
      .split(/\n\s*(?:---+|\*\*\*+|===+)\s*\n/g)
      .map(function (b) { return b.trim(); })
      .filter(Boolean);

    // Jika pengguna tidak memakai "---", coba pisah berdasarkan header [TWK]/[TIU]/[TKP] atau "Soal:"
    if (blocks.length === 1) {
      var altBlocks = clean
        .split(/\n(?=\[(?:TWK|TIU|TKP)\]|Kategori\s*:)/gi)
        .map(function (b) { return b.trim(); })
        .filter(Boolean);
      if (altBlocks.length > 1) {
        blocks = altBlocks;
      }
    }

    var parsed = [];
    for (var b = 0; b < blocks.length; b++) {
      var lines = blocks[b].split('\n');
      var item = {
        category: '',
        topic: '',
        question: '',
        options: {},
        correctAnswer: '',
        scores: '',
        explanation: ''
      };

      var currentField = 'question';

      for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim();
        if (!line) {
          if (currentField === 'question' && item.question) {
            item.question += '\n\n';
          }
          continue;
        }

        // [TWK] / [TIU] / [TKP]
        var tagMatch = line.match(/^\[(TWK|TIU|TKP)\](?:\s*[-:]\s*(.+))?$/i);
        if (tagMatch) {
          item.category = tagMatch[1].toUpperCase();
          if (tagMatch[2]) item.topic = tagMatch[2].trim();
          continue;
        }

        // Kategori: TWK
        var catMatch = line.match(/^(?:Kategori|Subtes)\s*:\s*(.+)$/i);
        if (catMatch) {
          item.category = catMatch[1].trim();
          continue;
        }

        // Topik: ...
        var topMatch = line.match(/^(?:Topik|Materi)\s*:\s*(.+)$/i);
        if (topMatch) {
          item.topic = topMatch[1].trim();
          continue;
        }

        // Soal: ...
        var qMatch = line.match(/^(?:Soal|Pertanyaan)(?:\s+\d+)?\s*:\s*(.*)$/i);
        if (qMatch) {
          currentField = 'question';
          item.question = (item.question ? item.question + '\n' : '') + qMatch[1].trim();
          continue;
        }

        // Opsi A. ... / A) ... / A: ...
        var optMatch = line.match(/^([A-Ea-e])[\.\)\:]\s+(.+)$/);
        if (optMatch) {
          var key = optMatch[1].toUpperCase();
          item.options[key] = optMatch[2].trim();
          currentField = 'option_' + key;
          continue;
        }

        // Kunci: ...
        var keyMatch = line.match(/^(?:Kunci(?:\s+Jawaban)?|Jawaban)\s*:\s*(.+)$/i);
        if (keyMatch) {
          item.correctAnswer = keyMatch[1].trim();
          currentField = 'meta';
          continue;
        }

        // Bobot: ...
        var scoreMatch = line.match(/^(?:Bobot|Skor|Poin|Nilai)\s*:\s*(.+)$/i);
        if (scoreMatch) {
          item.scores = scoreMatch[1].trim();
          currentField = 'meta';
          continue;
        }

        // Pembahasan: ...
        var expMatch = line.match(/^(?:Pembahasan|Penjelasan)\s*:\s*(.*)$/i);
        if (expMatch) {
          item.explanation = expMatch[1].trim();
          currentField = 'explanation';
          continue;
        }

        // Lanjutan baris sebelumnya
        if (currentField === 'question') {
          var cleanedLine = line.replace(/^\d+[\.\)]\s+/, '');
          item.question = (item.question ? item.question + ' ' : '') + cleanedLine;
        } else if (currentField === 'explanation') {
          item.explanation = (item.explanation ? item.explanation + ' ' : '') + line;
        } else if (currentField.indexOf('option_') === 0) {
          var oKey = currentField.split('_')[1];
          item.options[oKey] = (item.options[oKey] + ' ' + line).trim();
        }
      }

      item.question = item.question.trim();
      parsed.push(normalizeQuestion(item, b));
    }

    return parsed;
  }

  /**
   * Menggabungkan daftar soal impor ke dalam 110 slot standar CAT BKN
   * (1-30 TWK, 31-65 TIU, 66-110 TKP). Slot yang belum terisi oleh soal impor
   * akan otomatis dilengkapi dengan soal dari defaultBank agar ujian 110 soal tetap utuh.
   */
  function buildExamDeck(customQuestions, defaultBank) {
    var deck = defaultBank.map(function (q) {
      return JSON.parse(JSON.stringify(q));
    });

    if (!customQuestions || customQuestions.length === 0) {
      return {
        deck: deck,
        stats: { totalCustom: 0, twkCustom: 0, tiuCustom: 0, tkpCustom: 0 }
      };
    }

    var buckets = { TWK: [], TIU: [], TKP: [] };
    for (var i = 0; i < customQuestions.length; i++) {
      var cq = customQuestions[i];
      if (buckets[cq.category]) {
        buckets[cq.category].push(cq);
      }
    }

    function applyToRange(list, startId, endId) {
      var applied = 0;
      for (var k = 0; k < list.length && (startId + k) <= endId; k++) {
        var slotIdx = (startId + k) - 1;
        var clone = JSON.parse(JSON.stringify(list[k]));
        clone.id = startId + k;
        clone.category = global.CatScoring.getCategoryByNumber(clone.id);
        clone.isCustom = true;
        deck[slotIdx] = clone;
        applied++;
      }
      return applied;
    }

    var twkApplied = applyToRange(buckets.TWK, 1, 30);
    var tiuApplied = applyToRange(buckets.TIU, 31, 65);
    var tkpApplied = applyToRange(buckets.TKP, 66, 110);

    return {
      deck: deck,
      stats: {
        totalCustom: twkApplied + tiuApplied + tkpApplied,
        twkCustom: twkApplied,
        tiuCustom: tiuApplied,
        tkpCustom: tkpApplied
      }
    };
  }

  var SAMPLE_TEMPLATES = {
    json: JSON.stringify([
      {
        category: 'TWK',
        topic: 'UUD 1945',
        question: 'Pasal 1 ayat (2) UUD 1945 setelah amandemen menyatakan bahwa kedaulatan berada di tangan rakyat dan dilaksanakan menurut...',
        options: {
          A: 'Majelis Permusyawaratan Rakyat',
          B: 'Undang-Undang Dasar',
          C: 'Dewan Perwakilan Rakyat',
          D: 'Presiden selaku kepala negara',
          E: 'Ketetapan MPR'
        },
        correctAnswer: 'B',
        explanation: 'Berdasarkan Pasal 1 ayat (2) UUD 1945 hasil amandemen ketiga, kedaulatan berada di tangan rakyat dan dilaksanakan menurut Undang-Undang Dasar.'
      },
      {
        category: 'TIU',
        topic: 'Deret Angka',
        question: 'Tentukan angka selanjutnya pada pola deret berikut: 4, 9, 19, 39, 79, ...',
        options: {
          A: '149',
          B: '155',
          C: '159',
          D: '169',
          E: '179'
        },
        correctAnswer: 'C',
        explanation: 'Pola: dikali 2 lalu ditambah 1 (4×2+1=9, 9×2+1=19, 19×2+1=39, 39×2+1=79, 79×2+1=159).'
      },
      {
        category: 'TKP',
        topic: 'Pelayanan Publik',
        question: 'Ketika loket pelayanan sedang ramai, seorang lansia terlihat kebingungan mengisi formulir pendaftaran digital. Sikap Anda yang paling tepat adalah...',
        options: {
          A: 'Membiarkannya bertanya kepada pengunjung lain yang sedang mengantre',
          B: 'Menegurnya agar membaca panduan di dinding terlebih dahulu',
          C: 'Membantu membimbing pengisian formulir dengan sabar tanpa mengabaikan ketertiban antrean',
          D: 'Memintanya pulang dan membawa anggota keluarga yang lebih muda',
          E: 'Menyuruh petugas keamanan mengarahkannya ke luar ruangan'
        },
        scores: { A: 3, B: 2, C: 5, D: 1, E: 1 },
        explanation: 'Aspek Pelayanan Publik menuntut ASN bersikap ramah, empatik, dan solutif terhadap kelompok rentan/lansia sambil tetap menjaga ketertiban layanan.'
      }
    ], null, 2),

    csv: [
      'kategori,topik,soal,A,B,C,D,E,kunci_atau_bobot,pembahasan',
      'TWK,Pancasila,"Kedudukan Pancasila sebagai dasar negara mengandung makna bahwa Pancasila menjadi...",Sumber hukum tertinggi secara tertulis,Dasar penyelenggaraan negara dan tertib hukum Indonesia,Pengganti UUD 1945,Pedoman teknis pemerintahan daerah,Peraturan pelaksana undang-undang,B,"Pancasila sebagai dasar negara merupakan sumber dari segala sumber hukum dan landasan penyelenggaraan negara."',
      'TIU,Analogi,"DOKTER : STETOSKOP = ... : ...",Nelayan : Ikan,Guru : Murid,Koki : Panci,Pelukis : Kuas,Petani : Beras,D,"Hubungan profesi dan alat kerja utama yang digunakan langsung: Dokter menggunakan stetoskop, Pelukis menggunakan kuas."',
      'TKP,Profesionalisme,"Atasan memberikan tugas mendadak dengan tenggat waktu ketat menjelang jam pulang kerja. Sikap Anda...",Menolak karena sudah di luar jam kerja,Mengerjakan semampunya tanpa target,Menyusun prioritas kerja dan menyelesaikan tugas tepat waktu secara bertanggung jawab,Melimpahkan tugas tersebut ke pegawai magang,Menunda hingga keesokan harinya tanpa konfirmasi,"A=1, B=3, C=5, D=2, E=4","Aspek profesionalisme menuntut kesiapsiagaan dan tanggung jawab penuh dalam menyelesaikan tugas prioritas."'
    ].join('\n'),

    text: [
      '[TWK] - Bhinneka Tunggal Ika',
      'Soal: Semboyan Bhinneka Tunggal Ika diambil dari kitab Sutasoma yang ditulis oleh...',
      'A. Mpu Prapanca',
      'B. Mpu Tantular',
      'C. Mpu Gandring',
      'D. Mpu Sedah',
      'E. Mpu Panuluh',
      'Kunci: B',
      'Pembahasan: Semboyan Bhinneka Tunggal Ika berasal dari kakawin Sutasoma karya Mpu Tantular pada masa Kerajaan Majapahit.',
      '---',
      '[TIU] - Silogisme',
      'Soal: Semua ASN wajib menjunjung tinggi integritas. Sebagian peserta pelatihan adalah ASN. Kesimpulan yang paling tepat adalah...',
      'A. Semua peserta pelatihan adalah ASN',
      'B. Sebagian peserta pelatihan tidak wajib berintegritas',
      'C. Sebagian peserta pelatihan wajib menjunjung tinggi integritas',
      'D. Semua yang berintegritas adalah peserta pelatihan',
      'E. Tidak ada peserta pelatihan yang berintegritas',
      'Kunci: C',
      'Pembahasan: Karena sebagian peserta pelatihan adalah ASN dan semua ASN wajib menjunjung tinggi integritas, maka sebagian peserta pelatihan wajib menjunjung tinggi integritas.',
      '---',
      '[TKP] - Jejaring Kerja',
      'Soal: Dalam sebuah tim lintas bidang, terjadi perbedaan pendapat yang membuat pekerjaan terhambat. Apa tindakan Anda?',
      'A. Mengikuti pendapat mayoritas tanpa berdiskusi',
      'B. Memfasilitasi diskusi terbuka untuk mencari titik temu berbasis tujuan bersama',
      'C. Mempertahankan pendapat sendiri karena merasa paling benar',
      'D. Membiarkan pimpinan yang memutuskan tanpa memberi masukan',
      'E. Menghindari rapat agar tidak terjadi konflik',
      'Bobot: A=3, B=5, C=2, D=4, E=1',
      'Pembahasan: Kemampuan jejaring kerja dan kolaborasi ditunjukkan dengan komunikasi konstruktif untuk menyelaraskan tujuan bersama.'
    ].join('\n')
  };

  global.CatParser = {
    parseJSON: parseJSON,
    parseCSV: parseCSV,
    parseStructuredText: parseStructuredText,
    buildExamDeck: buildExamDeck,
    SAMPLE_TEMPLATES: SAMPLE_TEMPLATES
  };
})(window);
