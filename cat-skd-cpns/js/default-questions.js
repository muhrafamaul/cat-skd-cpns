/**
 * default-questions.js — Bank Soal Bawaan Simulasi CAT SKD CPNS (110 Soal Lengkap)
 * Terdiri dari:
 * - Nomor 1–30: TWK (Tes Wawasan Kebangsaan) — 30 soal
 * - Nomor 31–65: TIU (Tes Intelegensia Umum) — 35 soal (termasuk tabel & diagram SVG)
 * - Nomor 66–110: TKP (Tes Karakteristik Pribadi) — 45 soal dengan bobot 1–5
 */
(function (global) {
  'use strict';

  var TWK_QUESTIONS = [
    {
      id: 1,
      category: 'TWK',
      topic: 'Pancasila',
      question: 'Rumusan Pancasila yang sah dan autentik sebagai dasar negara Republik Indonesia tercantum di dalam...',
      options: {
        A: 'Piagam Jakarta tanggal 22 Juni 1945',
        B: 'Batang Tubuh UUD 1945 Pasal 1 sampai 37',
        C: 'Pembukaan UUD 1945 alinea keempat',
        D: 'Dekrit Presiden 5 Juli 1959',
        E: 'Ketetapan MPRS Nomor XX/MPRS/1966'
      },
      correctAnswer: 'C',
      explanation: 'Rumusan Pancasila yang sah dan mengikat secara yuridis konstitusional tercantum dalam Pembukaan UUD 1945 alinea keempat yang ditetapkan PPKI pada 18 Agustus 1945.'
    },
    {
      id: 2,
      category: 'TWK',
      topic: 'UUD 1945',
      question: 'Berdasarkan Pasal 1 ayat (3) Undang-Undang Dasar Negara Republik Indonesia Tahun 1945 hasil amandemen, ditegaskan bahwa Negara Indonesia adalah...',
      options: {
        A: 'Negara kesatuan yang berbentuk republik',
        B: 'Negara hukum',
        C: 'Negara demokrasi Pancasila',
        D: 'Negara kepulauan yang berciri Nusantara',
        E: 'Negara berkedaulatan rakyat'
      },
      correctAnswer: 'B',
      explanation: 'Pasal 1 ayat (1) menyatakan Indonesia negara kesatuan berbentuk republik, ayat (2) kedaulatan di tangan rakyat, dan ayat (3) menegaskan "Negara Indonesia adalah negara hukum."'
    },
    {
      id: 3,
      category: 'TWK',
      topic: 'Nasionalisme',
      question: 'Organisasi pergerakan nasional pertama di Indonesia yang menandai lahirnya Kebangkitan Nasional pada tanggal 20 Mei 1908 adalah...',
      options: {
        A: 'Sarekat Islam',
        B: 'Indische Partij',
        C: 'Budi Utomo',
        D: 'Perhimpunan Indonesia',
        E: 'Partai Nasional Indonesia'
      },
      correctAnswer: 'C',
      explanation: 'Budi Utomo didirikan pada 20 Mei 1908 oleh dr. Sutomo dan para mahasiswa STOVIA atas gagasan dr. Wahidin Sudirohusodo, yang kemudian diperingati sebagai Hari Kebangkitan Nasional.'
    },
    {
      id: 4,
      category: 'TWK',
      topic: 'Bhinneka Tunggal Ika',
      question: 'Semboyan "Bhinneka Tunggal Ika" yang tercantum pada lambang negara Garuda Pancasila berasal dari kitab Sutasoma karya...',
      options: {
        A: 'Mpu Prapanca',
        B: 'Mpu Tantular',
        C: 'Mpu Kanwa',
        D: 'Mpu Panuluh',
        E: 'Mpu Dharmaja'
      },
      correctAnswer: 'B',
      explanation: 'Semboyan Bhinneka Tunggal Ika Tan Hana Dharma Mangrwa ditulis oleh Mpu Tantular dalam kitab Kakawin Sutasoma pada masa Kerajaan Majapahit.'
    },
    {
      id: 5,
      category: 'TWK',
      topic: 'Integritas',
      question: 'Seorang ASN menolak pemberian parsel bernilai jutaan rupiah dari rekanan proyek pengadaan barang di instansinya meskipun rekanan tersebut menyebutnya sebagai ucapan terima kasih pribadi. Sikap ASN tersebut mencerminkan nilai integritas berupa...',
      options: {
        A: 'Peduli dan kerja keras',
        B: 'Berani dan tanggung jawab',
        C: 'Jujur dan anti-gratifikasi',
        D: 'Sederhana dan adil',
        E: 'Mandiri dan disiplin'
      },
      correctAnswer: 'C',
      explanation: 'Menolak pemberian dari pihak terkait jabatan atau proyek merupakan bentuk kejujuran dan kepatuhan terhadap aturan larangan gratifikasi dalam menjaga integritas ASN.'
    },
    {
      id: 6,
      category: 'TWK',
      topic: 'NKRI',
      question: 'Sistem pemerintahan Indonesia menurut UUD 1945 menempatkan Presiden sebagai kepala negara sekaligus kepala pemerintahan. Hal ini menunjukkan Indonesia menganut sistem...',
      options: {
        A: 'Parlementer murni',
        B: 'Semipresidensial',
        C: 'Presidensial',
        D: 'Federalisme konstitusional',
        E: 'Monarki konstitusional'
      },
      correctAnswer: 'C',
      explanation: 'Dalam sistem presidensial, Presiden dipilih langsung oleh rakyat, menjabat untuk masa tertentu, dan memegang fungsi ganda sebagai kepala negara sekaligus kepala pemerintahan.'
    },
    {
      id: 7,
      category: 'TWK',
      topic: 'Bela Negara',
      question: 'Berikut ini yang merupakan wujud implementasi nilai bela negara "Cinta Tanah Air" bagi seorang aparatur sipil negara di era transformasi digital adalah...',
      options: {
        A: 'Menggunakan seluruh waktu kerja untuk bermain media sosial',
        B: 'Mengutamakan penggunaan produk dan perangkat lunak karya anak bangsa serta menjaga kerahasiaan data negara',
        C: 'Menolak kerja sama internasional dalam bidang teknologi',
        D: 'Membagikan dokumen internal instansi di forum publik agar transparan',
        E: 'Hanya melayani masyarakat yang berasal dari daerah asalnya'
      },
      correctAnswer: 'B',
      explanation: 'Cinta tanah air dapat diwujudkan melalui penghargaan terhadap karya anak bangsa dan perlindungan terhadap kedaulatan informasi serta keamanan data negara.'
    },
    {
      id: 8,
      category: 'TWK',
      topic: 'Pancasila',
      question: 'Nilai-nilai Pancasila yang bersifat tetap, tidak berubah, dan menjadi pedoman umum bagi seluruh penyelenggaraan negara disebut sebagai...',
      options: {
        A: 'Nilai praksis',
        B: 'Nilai instrumental',
        C: 'Nilai dasar',
        D: 'Nilai historis',
        E: 'Nilai prosedural'
      },
      correctAnswer: 'C',
      explanation: 'Pancasila memiliki tiga dimensi nilai: nilai dasar (sila-sila yang bersifat tetap dan universal), nilai instrumental (penjabaran dalam peraturan perundangan), dan nilai praksis (penerapan nyata sehari-hari).'
    },
    {
      id: 9,
      category: 'TWK',
      topic: 'UUD 1945',
      question: 'Lembaga negara yang berwenang menguji undang-undang terhadap Undang-Undang Dasar Negara Republik Indonesia Tahun 1945 adalah...',
      options: {
        A: 'Mahkamah Agung',
        B: 'Mahkamah Konstitusi',
        C: 'Komisi Yudisial',
        D: 'Majelis Permusyawaratan Rakyat',
        E: 'Dewan Perwakilan Daerah'
      },
      correctAnswer: 'B',
      explanation: 'Sesuai Pasal 24C ayat (1) UUD 1945, Mahkamah Konstitusi berwenang mengadili pada tingkat pertama dan terakhir yang putusannya bersifat final untuk menguji undang-undang terhadap UUD.'
    },
    {
      id: 10,
      category: 'TWK',
      topic: 'Bahasa Indonesia',
      question: 'Bacalah paragraf berikut dengan saksama!\n\nReformasi birokrasi menuntut aparatur pemerintah untuk bekerja secara efektif, akuntabel, dan berorientasi pada kepuasan masyarakat. Tanpa perubahan pola pikir dari dilayani menjadi melayani, digitalisasi layanan publik hanya akan memindahkan kerumitan administratif ke ruang virtual.\n\nGagasan utama paragraf tersebut adalah...',
      options: {
        A: 'Digitalisasi layanan publik harus segera dihentikan sementara',
        B: 'Perubahan pola pikir melayani merupakan kunci keberhasilan reformasi birokrasi',
        C: 'Kerumitan administratif hanya terjadi pada instansi daerah',
        D: 'Masyarakat belum siap menggunakan layanan publik berbasis digital',
        E: 'Reformasi birokrasi cukup dilakukan dengan pengadaan komputer baru'
      },
      correctAnswer: 'B',
      explanation: 'Kalimat utama dan penegas menekankan bahwa digitalisasi tidak cukup tanpa perubahan pola pikir aparatur dari dilayani menjadi melayani agar reformasi birokrasi efektif.'
    },
    {
      id: 11,
      category: 'TWK',
      topic: 'Bahasa Indonesia',
      question: 'Penulisan kata baku sesuai Ejaan Bahasa Indonesia yang Disempurnakan (EYD V) yang tepat pada kalimat berikut adalah...',
      options: {
        A: 'Para pegawai sedang melakukan analisa terhadap laporan keuangan.',
        B: 'Sistem pelayanan publik harus diimplementasikan secara kongkrit.',
        C: 'Kepala dinas memberikan izin cuti kepada pegawai yang bersangkutan.',
        D: 'Kegiatan sosialisasi tersebut dilaksanakan di propinsi Jawa Tengah.',
        E: 'Pemohon wajib melampirkan foto copy identitas diri yang masih berlaku.'
      },
      correctAnswer: 'C',
      explanation: 'Bentuk baku yang benar: izin (bukan ijin), analisis (bukan analisa), konkret (bukan kongkrit), provinsi (bukan propinsi), dan fotokopi (bukan foto copy).'
    },
    {
      id: 12,
      category: 'TWK',
      topic: 'Nasionalisme',
      question: 'Peristiwa Rengasdengklok pada tanggal 16 Agustus 1945 dilatarbelakangi oleh...',
      options: {
        A: 'Kedatangan pasukan Sekutu di Pelabuhan Tanjung Priok',
        B: 'Perbedaan pendapat antara golongan tua dan golongan muda mengenai waktu pelaksanaan proklamasi kemerdekaan',
        C: 'Penolakan Jepang terhadap hasil sidang BPUPKI kedua',
        D: 'Keinginan untuk memindahkan ibu kota Indonesia ke luar Jakarta',
        E: 'Terjadinya pertempuran lima hari di Semarang'
      },
      correctAnswer: 'B',
      explanation: 'Golongan muda mendesak agar proklamasi segera dilaksanakan tanpa campur tangan PPKI bentukan Jepang, sedangkan golongan tua ingin berkoordinasi melalui rapat PPKI.'
    },
    {
      id: 13,
      category: 'TWK',
      topic: 'Pancasila',
      question: 'Mengakui persamaan derajat, hak, dan kewajiban asasi setiap manusia tanpa membeda-bedakan suku, keturunan, agama, maupun kedudukan sosial merupakan pengamalan Pancasila sila ke...',
      options: {
        A: 'Pertama',
        B: 'Kedua',
        C: 'Ketiga',
        D: 'Keempat',
        E: 'Kelima'
      },
      correctAnswer: 'B',
      explanation: 'Pengakuan terhadap harkat, martabat, dan persamaan derajat manusia merupakan butir pengamalan sila kedua: Kemanusiaan yang adil dan beradab.'
    },
    {
      id: 14,
      category: 'TWK',
      topic: 'NKRI',
      question: 'Deklarasi Djuanda tanggal 13 Desember 1957 memiliki arti sangat strategis bagi kedaulatan NKRI karena...',
      options: {
        A: 'Menetapkan batas wilayah darat Indonesia dengan Malaysia di Kalimantan',
        B: 'Menyatakan bahwa laut di antara pulau-pulau Indonesia merupakan satu kesatuan wilayah yang utuh (Wawasan Nusantara)',
        C: 'Membubarkan sistem pemerintahan parlementer dan kembali ke UUD 1945',
        D: 'Menetapkan zona waktu Indonesia menjadi tiga wilayah utama',
        E: 'Mengakhiri status negara serikat RIS menjadi NKRI'
      },
      correctAnswer: 'B',
      explanation: 'Deklarasi Djuanda menegaskan Indonesia sebagai negara kepulauan (archipelagic state) di mana laut antar-pulau bukan pemisah, melainkan penghubung kesatuan wilayah.'
    },
    {
      id: 15,
      category: 'TWK',
      topic: 'UUD 1945',
      question: 'Menurut Pasal 33 ayat (3) UUD 1945, bumi dan air dan kekayaan alam yang terkandung di dalamnya dikuasai oleh negara dan dipergunakan untuk...',
      options: {
        A: 'Meningkatkan investasi asing secara bebas',
        B: 'Sebesar-besar kemakmuran rakyat',
        C: 'Membiayai seluruh partai politik peserta pemilu',
        D: 'Kepentingan badan usaha milik swasta nasional',
        E: 'Menambah cadangan devisa tanpa batas waktu'
      },
      correctAnswer: 'B',
      explanation: 'Pasal 33 ayat (3) UUD 1945 berbunyi: "Bumi dan air dan kekayaan alam yang terkandung di dalamnya dikuasai oleh negara dan dipergunakan untuk sebesar-besar kemakmuran rakyat."'
    },
    {
      id: 16,
      category: 'TWK',
      topic: 'Integritas',
      question: 'Prinsip tata kelola pemerintahan yang baik (Good Governance) yang mengharuskan setiap kebijakan dan penggunaan anggaran publik dapat dipertanggungjawabkan kepada masyarakat disebut...',
      options: {
        A: 'Efisiensi',
        B: 'Akuntabilitas',
        C: 'Desentralisasi',
        D: 'Sentralisasi',
        E: 'Kompetensi'
      },
      correctAnswer: 'B',
      explanation: 'Akuntabilitas adalah kewajiban penyelenggara negara untuk mempertanggungjawabkan pengelolaan sumber daya dan pelaksanaan kebijakan kepada publik.'
    },
    {
      id: 17,
      category: 'TWK',
      topic: 'Bela Negara',
      question: 'Berdasarkan UU Nomor 23 Tahun 2019 tentang Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara, keikutsertaan warga negara dalam usaha bela negara diselenggarakan melalui hal-hal berikut, KECUALI...',
      options: {
        A: 'Pendidikan kewarganegaraan',
        B: 'Pelatihan dasar kemiliteran secara wajib',
        C: 'Pengabdian sebagai prajurit TNI secara sukarela atau wajib',
        D: 'Pengabdian sesuai dengan profesi',
        E: 'Penghimpunan kelompok bersenjata secara mandiri di luar komando negara'
      },
      correctAnswer: 'E',
      explanation: 'Empat jalur bela negara yang sah adalah pendidikan kewarganegaraan, pelatihan dasar kemiliteran wajib, pengabdian prajurit TNI, dan pengabdian sesuai profesi.'
    },
    {
      id: 18,
      category: 'TWK',
      topic: 'Bhinneka Tunggal Ika',
      question: 'Sikap yang harus dihindari dalam menjaga keutuhan masyarakat multikultural Indonesia karena menganggap budayanya sendiri paling unggul dibanding budaya daerah lain disebut...',
      options: {
        A: 'Patriotisme',
        B: 'Etnosentrisme',
        C: 'Pluralisme',
        D: 'Kosmopolitanisme',
        E: 'Akulturasi'
      },
      correctAnswer: 'B',
      explanation: 'Etnosentrisme adalah penilaian terhadap kebudayaan lain dengan menggunakan standar nilai kebudayaannya sendiri sehingga memicu sikap merendahkan suku/budaya lain.'
    },
    {
      id: 19,
      category: 'TWK',
      topic: 'UUD 1945',
      question: 'Dalam tata urutan peraturan perundang-undangan di Indonesia menurut UU No. 12 Tahun 2011, kedudukan tepat di bawah Undang-Undang Dasar Negara Republik Indonesia Tahun 1945 adalah...',
      options: {
        A: 'Undang-Undang / Perppu',
        B: 'Ketetapan Majelis Permusyawaratan Rakyat (Tap MPR)',
        C: 'Peraturan Pemerintah',
        D: 'Peraturan Presiden',
        E: 'Peraturan Daerah Provinsi'
      },
      correctAnswer: 'B',
      explanation: 'Hierarki menurut Pasal 7 UU No. 12 Tahun 2011: (1) UUD 1945, (2) Tap MPR, (3) UU/Perppu, (4) PP, (5) Perpres, (6) Perda Provinsi, (7) Perda Kab/Kota.'
    },
    {
      id: 20,
      category: 'TWK',
      topic: 'Nasionalisme',
      question: 'Sumpah Pemuda yang diikrarkan pada Kongres Pemuda II tanggal 28 Oktober 1928 mengandung tiga pokok pernyataan persatuan, yaitu bertumpah darah satu, berbangsa satu, dan...',
      options: {
        A: 'Berideologi satu Pancasila',
        B: 'Menjunjung bahasa persatuan, bahasa Indonesia',
        C: 'Bernegara satu negara kesatuan',
        D: 'Berpemerintahan satu yang merdeka',
        E: 'Berkebudayaan satu Nusantara'
      },
      correctAnswer: 'B',
      explanation: 'Ikrar ketiga Sumpah Pemuda berbunyi: "Kami putra dan putri Indonesia menjunjung bahasa persatuan, bahasa Indonesia."'
    },
    {
      id: 21,
      category: 'TWK',
      topic: 'Integritas',
      question: 'Menurut UU Nomor 5 Tahun 2014 (diperbarui melalui UU No. 20 Tahun 2023 tentang ASN), asas netralitas ASN mewajibkan setiap pegawai ASN untuk...',
      options: {
        A: 'Mendukung pasangan calon kepala daerah yang berpeluang menang agar program berjalan lancar',
        B: 'Tidak berpihak dari segala bentuk pengaruh manapun dan tidak memihak kepada kepentingan siapapun',
        C: 'Mempromosikan program partai politik tertentu di luar jam kerja menggunakan fasilitas kantor',
        D: 'Menolak memberikan suara pada pemilihan umum demi menjaga netralitas',
        E: 'Mengikuti arahan politik atasan langsung di instansi daerah'
      },
      correctAnswer: 'B',
      explanation: 'Asas netralitas berarti setiap pegawai ASN tidak berpihak dari segala bentuk pengaruh manapun dan tidak memihak kepentingan siapapun, tetap memiliki hak pilih secara rahasia di bilik suara.'
    },
    {
      id: 22,
      category: 'TWK',
      topic: 'Bahasa Indonesia',
      question: 'Kalimat berikut yang menggunakan tanda baca koma secara tepat adalah...',
      options: {
        A: 'Meskipun hujan turun sangat deras, para peserta ujian tetap datang tepat waktu.',
        B: 'Kepala bagian kepegawaian mengatakan, bahwa rapat evaluasi akan ditunda.',
        C: 'Peserta wajib membawa kartu ujian, pensil dan, kartu identitas.',
        D: 'Karena terlambat bangun, maka ia tidak sempat sarapan pagi.',
        E: 'Ibu membeli beras, gula, dan kopi di pasar, kemarin sore.'
      },
      correctAnswer: 'A',
      explanation: 'Anak kalimat yang mendahului induk kalimat dipisahkan dengan tanda koma ("Meskipun hujan turun sangat deras, ..."). Pilihan B salah karena ada koma sebelum "bahwa", C salah letak koma setelah "dan", D tidak efektif ("karena ... maka"), E koma sebelum keterangan waktu tidak diperlukan.'
    },
    {
      id: 23,
      category: 'TWK',
      topic: 'Pancasila',
      question: 'Sidang BPUPKI pertama (29 Mei – 1 Juni 1945) secara khusus membahas tentang...',
      options: {
        A: 'Rancangan hukum dasar negara dan wilayah NKRI',
        B: 'Dasar negara Indonesia merdeka',
        C: 'Pembentukan Tentara Keamanan Rakyat',
        D: 'Pemilihan Presiden dan Wakil Presiden pertama',
        E: 'Pengesahan Undang-Undang Dasar 1945'
      },
      correctAnswer: 'B',
      explanation: 'Sidang BPUPKI I membahas rumusan dasar negara dengan tokoh pengusul utama Moh. Yamin, Soepomo, dan Soekarno (pidato 1 Juni 1945).'
    },
    {
      id: 24,
      category: 'TWK',
      topic: 'NKRI',
      question: 'Otonomi daerah di Indonesia diselenggarakan berdasarkan prinsip Negara Kesatuan, di mana urusan pemerintahan absolut yang tetap menjadi kewenangan penuh pemerintah pusat meliputi hal berikut, KECUALI...',
      options: {
        A: 'Politik luar negeri',
        B: 'Pertahanan dan keamanan',
        C: 'Yustisi',
        D: 'Moneter dan fiskal nasional',
        E: 'Pengelolaan pendidikan menengah dan perizinan daerah'
      },
      correctAnswer: 'E',
      explanation: 'Menurut UU No. 23 Tahun 2014 tentang Pemerintahan Daerah, 6 urusan absolut pemerintah pusat adalah politik luar negeri, pertahanan, keamanan, yustisi, moneter & fiskal nasional, serta agama.'
    },
    {
      id: 25,
      category: 'TWK',
      topic: 'UUD 1945',
      question: 'Hak Dewan Perwakilan Rakyat (DPR) untuk meminta keterangan kepada Pemerintah mengenai kebijakan pemerintah yang penting dan strategis serta berdampak luas disebut hak...',
      options: {
        A: 'Angket',
        B: 'Interpelasi',
        C: 'Menyatakan pendapat',
        D: 'Inisiatif',
        E: 'Budget'
      },
      correctAnswer: 'B',
      explanation: 'Hak interpelasi adalah hak DPR meminta keterangan kepada Pemerintah mengenai kebijakan penting dan strategis. Hak angket adalah hak melakukan penyelidikan terhadap pelaksanaan UU/kebijakan.'
    },
    {
      id: 26,
      category: 'TWK',
      topic: 'Integritas',
      question: 'Perilaku penyalahgunaan wewenang oleh pejabat publik untuk menguntungkan keluarga atau kerabat dekatnya dalam pengisian jabatan disebut...',
      options: {
        A: 'Kolusi',
        B: 'Nepotisme',
        C: 'Suap-menyuap',
        D: 'Pemerasan',
        E: 'Penggelapan'
      },
      correctAnswer: 'B',
      explanation: 'Menurut UU No. 28 Tahun 1999, nepotisme adalah perbuatan penyelenggara negara secara melawan hukum yang menguntungkan kepentingan keluarganya dan/atau kroninya di atas kepentingan masyarakat.'
    },
    {
      id: 27,
      category: 'TWK',
      topic: 'Bahasa Indonesia',
      question: 'Kalimat di bawah ini yang merupakan kalimat efektif adalah...',
      options: {
        A: 'Kepada seluruh peserta ujian dimohon untuk segera memasuki ruangan.',
        B: 'Para hadirin sekalian diharapkan berdiri sejenak.',
        C: 'Pemerintah berupaya meningkatkan kualitas layanan kesehatan bagi masyarakat.',
        D: 'Rapat koordinasi itu membahas tentang rencana anggaran tahun depan.',
        E: 'Banyak negara-negara berkembang yang mengikuti konferensi tersebut.'
      },
      correctAnswer: 'C',
      explanation: 'Kalimat A tidak memiliki subjek jelas karena kata "Kepada", B dan E pleonasme ("Para hadirin sekalian", "Banyak negara-negara"), D tidak baku setelah "membahas" memakai "tentang". Kalimat C efektif dan lengkap S-P-O-K.'
    },
    {
      id: 28,
      category: 'TWK',
      topic: 'Nasionalisme',
      question: 'Pertempuran Surabaya pada tanggal 10 November 1945 dipicu oleh ultimatum tentara Sekutu setelah tewasnya pimpinan pasukan Inggris di Surabaya, yaitu...',
      options: {
        A: 'Letnan Jenderal Sir Philip Christison',
        B: 'Brigadir Jenderal A.W.S. Mallaby',
        C: 'Mayor Jenderal E.C. Mansergh',
        D: 'Jenderal Douglas MacArthur',
        E: 'Laksamana Lord Louis Mountbatten'
      },
      correctAnswer: 'B',
      explanation: 'Tewasnya Brigjen A.W.S. Mallaby pada 30 Oktober 1945 mendorong Mayor Jenderal Mansergh mengeluarkan ultimatum 9 November 1945 yang ditolak arek-arek Suroboyo dan memicu pertempuran 10 November 1945.'
    },
    {
      id: 29,
      category: 'TWK',
      topic: 'Pancasila',
      question: 'Dalam musyawarah desa, usulan seorang warga ditolak karena bertentangan dengan kepentingan umum, namun ia tetap menerima dan melaksanakan hasil keputusan bersama dengan lapang dada. Sikap warga tersebut sesuai dengan nilai sila ke...',
      options: {
        A: 'Satu',
        B: 'Dua',
        C: 'Tiga',
        D: 'Empat',
        E: 'Lima'
      },
      correctAnswer: 'D',
      explanation: 'Mengutamakan musyawarah untuk mufakat serta menerima dan melaksanakan hasil keputusan musyawarah dengan iktikad baik merupakan pengamalan sila keempat Pancasila.'
    },
    {
      id: 30,
      category: 'TWK',
      topic: 'Bela Negara',
      question: 'Ancaman nonmiliter yang berdimensi ideologi dan dapat melemahkan ketahanan nasional generasi muda di era keterbukaan informasi adalah...',
      options: {
        A: 'Pelanggaran wilayah udara oleh pesawat asing',
        B: 'Penyebaran paham ekstremisme, radikalisme, dan disinformasi melalui ruang siber',
        C: 'Kerusakan infrastruktur jalan akibat bencana gempa bumi',
        D: 'Ketergantungan impor komoditas buah-buahan tropis',
        E: 'Kemacetan lalu lintas di kawasan perkotaan'
      },
      correctAnswer: 'B',
      explanation: 'Penyebaran paham radikalisme, ekstremisme, dan hoaks/disinformasi di ruang digital merupakan ancaman nonmiliter berdimensi ideologi yang menggerus persatuan dan nilai Pancasila.'
    }
  ];

  var TIU_QUESTIONS = [
    {
      id: 31,
      category: 'TIU',
      topic: 'Analogi Verbal',
      question: 'KERTAS : PENA = ... : ...',
      options: {
        A: 'Buku : Perpustakaan',
        B: 'Kanvas : Kuas',
        C: 'Meja : Kursi',
        D: 'Cat : Dinding',
        E: 'Kayu : Gergaji'
      },
      correctAnswer: 'B',
      explanation: 'Kertas merupakan media yang digores/ditulisi menggunakan pena; kanvas merupakan media yang dilukis menggunakan kuas.'
    },
    {
      id: 32,
      category: 'TIU',
      topic: 'Analogi Verbal',
      question: 'INSOMNIA : TIDUR = ... : ...',
      options: {
        A: 'Amnesia : Ingatan',
        B: 'Rabun : Kacamata',
        C: 'Haus : Minum',
        D: 'Lapar : Kenyang',
        E: 'Lelah : Istirahat'
      },
      correctAnswer: 'A',
      explanation: 'Insomnia adalah gangguan ketidakmampuan untuk tidur; amnesia adalah gangguan hilangnya ingatan.'
    },
    {
      id: 33,
      category: 'TIU',
      topic: 'Silogisme',
      question: 'Semua peserta seleksi CPNS wajib membawa kartu ujian. Sebagian mahasiswa tingkat akhir mengikuti seleksi CPNS. Simpulan yang tepat adalah...',
      options: {
        A: 'Semua mahasiswa tingkat akhir wajib membawa kartu ujian',
        B: 'Sebagian mahasiswa tingkat akhir wajib membawa kartu ujian',
        C: 'Tidak ada mahasiswa tingkat akhir yang membawa kartu ujian',
        D: 'Semua yang membawa kartu ujian adalah mahasiswa tingkat akhir',
        E: 'Sebagian peserta seleksi CPNS tidak wajib membawa kartu ujian'
      },
      correctAnswer: 'B',
      explanation: 'Karena sebagian mahasiswa tingkat akhir adalah peserta seleksi CPNS dan seluruh peserta seleksi CPNS wajib membawa kartu ujian, maka sebagian mahasiswa tingkat akhir wajib membawa kartu ujian.'
    },
    {
      id: 34,
      category: 'TIU',
      topic: 'Silogisme',
      question: 'Jika pelayanan publik berbasis digital berjalan optimal, maka antrean di loket berkurang. Ternyata antrean di loket tidak berkurang. Kesimpulan yang sah adalah...',
      options: {
        A: 'Pelayanan publik berbasis digital berjalan sangat optimal',
        B: 'Pelayanan publik berbasis digital belum berjalan optimal',
        C: 'Masyarakat lebih menyukai layanan tatap muka',
        D: 'Petugas loket bekerja tidak sesuai jadwal',
        E: 'Jumlah loket pelayanan perlu ditambah'
      },
      correctAnswer: 'B',
      explanation: 'Dengan kaidah Modus Tollens (Jika P maka Q; tidak Q; kesimpulan tidak P): pelayanan publik berbasis digital belum berjalan optimal.'
    },
    {
      id: 35,
      category: 'TIU',
      topic: 'Penalaran Analitis',
      question: 'Lima peserta ujian—Andi, Budi, Citra, Dewi, dan Eko—duduk berjajar dalam satu baris dari kursi 1 hingga 5.\n• Budi duduk tepat di sebelah kiri Citra.\n• Eko duduk di kursi nomor 5.\n• Andi tidak duduk bersebelahan dengan Eko maupun Dewi.\n• Dewi duduk di kursi nomor 4.\n\nSiapakah yang duduk di kursi nomor 2?',
      options: {
        A: 'Andi',
        B: 'Budi',
        C: 'Citra',
        D: 'Dewi',
        E: 'Eko'
      },
      correctAnswer: 'B',
      explanation: 'Kursi 5 = Eko, Kursi 4 = Dewi. Karena Budi tepat di kiri Citra dan hanya kursi 1, 2, 3 yang tersisa, pasangan (Budi, Citra) bisa di (1,2) atau (2,3). Karena Andi tidak bersebelahan dengan Dewi (kursi 4), Andi tidak bisa di kursi 3. Jadi Andi di kursi 1, Budi di kursi 2, dan Citra di kursi 3.'
    },
    {
      id: 36,
      category: 'TIU',
      topic: 'Deret Angka',
      question: 'Tentukan bilangan yang tepat untuk melengkapi deret berikut:\n3, 7, 13, 21, 31, ...',
      options: {
        A: '41',
        B: '42',
        C: '43',
        D: '44',
        E: '45'
      },
      correctAnswer: 'C',
      explanation: 'Selisih antar-suku bertambah +2 berturut-turut: +4, +6, +8, +10, maka berikutnya +12. Jadi 31 + 12 = 43.'
    },
    {
      id: 37,
      category: 'TIU',
      topic: 'Deret Angka',
      question: 'Tentukan dua bilangan berikutnya pada pola deret berikut:\n2, 5, 4, 10, 6, 15, 8, ..., ...',
      options: {
        A: '20, 10',
        B: '18, 10',
        C: '20, 12',
        D: '16, 10',
        E: '22, 12'
      },
      correctAnswer: 'A',
      explanation: 'Terdapat dua larik berselang-seling: larik ganjil (2, 4, 6, 8, +2 → 10) dan larik genap (5, 10, 15, +5 → 20). Jadi jawabannya 20, 10.'
    },
    {
      id: 38,
      category: 'TIU',
      topic: 'Deret Angka',
      question: 'Tentukan nilai X yang tepat pada deret berikut:\n5, 6, 11, 17, 28, X, 73',
      options: {
        A: '39',
        B: '43',
        C: '45',
        D: '47',
        E: '51'
      },
      correctAnswer: 'C',
      explanation: 'Pola Fibonacci (penjumlahan dua suku sebelumnya): 5+6=11, 6+11=17, 11+17=28, maka X = 17+28 = 45. Cek suku terakhir: 28+45 = 73 (benar).'
    },
    {
      id: 39,
      category: 'TIU',
      topic: 'Deret Angka',
      question: 'Tentukan suku selanjutnya pada deret: 120, 60, 20, 5, ...',
      options: {
        A: '1',
        B: '2',
        C: '0,5',
        D: '1,25',
        E: '0'
      },
      correctAnswer: 'A',
      explanation: 'Pola pembagian bertingkat: 120 ÷ 2 = 60, 60 ÷ 3 = 20, 20 ÷ 4 = 5, maka berikutnya 5 ÷ 5 = 1.'
    },
    {
      id: 40,
      category: 'TIU',
      topic: 'Berhitung Cepat',
      question: 'Hasil dari 37,5% × 640 − 125% × 80 adalah...',
      options: {
        A: '120',
        B: '140',
        C: '160',
        D: '180',
        E: '200'
      },
      correctAnswer: 'B',
      explanation: '37,5% = 3/8, maka (3/8) × 640 = 240. 125% = 5/4, maka (5/4) × 80 = 100. Hasil akhir: 240 − 100 = 140.'
    },
    {
      id: 41,
      category: 'TIU',
      topic: 'Berhitung Cepat',
      question: 'Nilai dari (24² − 16²) / (24 − 16) adalah...',
      options: {
        A: '8',
        B: '32',
        C: '40',
        D: '48',
        E: '64'
      },
      correctAnswer: 'C',
      explanation: 'Gunakan identitas selisih kuadrat a² − b² = (a + b)(a − b). Maka (24² − 16²)/(24 − 16) = 24 + 16 = 40.'
    },
    {
      id: 42,
      category: 'TIU',
      topic: 'Perbandingan Kuantitatif',
      question: 'Perhatikan tabel nilai P dan Q berikut untuk x = 4 dan y = −3.',
      mediaHtml: '<table class="question-table"><thead><tr><th>P</th><th>Q</th></tr></thead><tbody><tr><td>2x² − 3y</td><td>(x − y)² − 8</td></tr></tbody></table>',
      options: {
        A: 'P > Q',
        B: 'P < Q',
        C: 'P = Q',
        D: 'P = 2Q',
        E: 'Hubungan P dan Q tidak dapat ditentukan'
      },
      correctAnswer: 'C',
      explanation: 'P = 2(4)² − 3(−3) = 32 + 9 = 41. Q = (4 − (−3))² − 8 = 7² − 8 = 49 − 8 = 41. Jadi P = Q.'
    },
    {
      id: 43,
      category: 'TIU',
      topic: 'Perbandingan Kuantitatif',
      question: 'Diketahui sebuah persegi panjang memiliki panjang 18 cm dan lebar 8 cm. Jika P adalah luas persegi panjang tersebut dan Q adalah luas persegi yang kelilingnya 48 cm, maka...',
      options: {
        A: 'P > Q',
        B: 'P < Q',
        C: 'P = Q',
        D: 'P + Q = 250',
        E: 'Hubungan P dan Q tidak dapat ditentukan'
      },
      correctAnswer: 'C',
      explanation: 'P = 18 × 8 = 144 cm². Keliling persegi = 48 cm → sisi = 48 ÷ 4 = 12 cm → Q = 12² = 144 cm². Maka P = Q.'
    },
    {
      id: 44,
      category: 'TIU',
      topic: 'Soal Cerita',
      question: 'Suatu pekerjaan pengarsipan dapat diselesaikan oleh 12 pegawai dalam waktu 15 hari. Jika pekerjaan tersebut harus selesai dalam 10 hari, berapa banyak tambahan pegawai yang dibutuhkan (dengan kemampuan kerja sama)?',
      options: {
        A: '4 orang',
        B: '5 orang',
        C: '6 orang',
        D: '8 orang',
        E: '18 orang'
      },
      correctAnswer: 'C',
      explanation: 'Perbandingan berbalik nilai: 12 × 15 = n × 10 → n = 180 ÷ 10 = 18 orang total. Tambahan pegawai = 18 − 12 = 6 orang.'
    },
    {
      id: 45,
      category: 'TIU',
      topic: 'Soal Cerita',
      question: 'Sebuah bus berangkat dari Kota A pukul 07.15 dengan kecepatan rata-rata 60 km/jam menuju Kota B yang berjarak 210 km. Jika bus berhenti istirahat selama 25 menit di tengah perjalanan, pukul berapa bus tiba di Kota B?',
      options: {
        A: '10.45',
        B: '11.00',
        C: '11.10',
        D: '11.20',
        E: '11.30'
      },
      correctAnswer: 'C',
      explanation: 'Waktu tempuh = 210 ÷ 60 = 3,5 jam = 3 jam 30 menit. Ditambah istirahat 25 menit = 3 jam 55 menit. Tiba = 07.15 + 3 jam 55 menit = pukul 11.10.'
    },
    {
      id: 46,
      category: 'TIU',
      topic: 'Soal Cerita',
      question: 'Harga sebuah laptop setelah mendapat diskon 20% adalah Rp6.400.000. Berapakah harga awal laptop tersebut sebelum diskon?',
      options: {
        A: 'Rp7.680.000',
        B: 'Rp7.800.000',
        C: 'Rp8.000.000',
        D: 'Rp8.200.000',
        E: 'Rp8.400.000'
      },
      correctAnswer: 'C',
      explanation: 'Harga setelah diskon 20% adalah 80% dari harga awal. 0,8 × Harga Awal = 6.400.000 → Harga Awal = 6.400.000 ÷ 0,8 = Rp8.000.000.'
    },
    {
      id: 47,
      category: 'TIU',
      topic: 'Soal Cerita',
      question: 'Rata-rata nilai ujian 14 siswa adalah 75. Setelah seorang siswa mengikuti ujian susulan dan nilainya digabungkan, rata-rata kelas menjadi 76. Berapakah nilai siswa yang mengikuti ujian susulan tersebut?',
      options: {
        A: '85',
        B: '88',
        C: '90',
        D: '92',
        E: '94'
      },
      correctAnswer: 'C',
      explanation: 'Total nilai 14 siswa = 14 × 75 = 1.050. Total nilai 15 siswa = 15 × 76 = 1.140. Nilai siswa susulan = 1.140 − 1.050 = 90.'
    },
    {
      id: 48,
      category: 'TIU',
      topic: 'Figural / Pola Gambar',
      question: 'Perhatikan pola urutan 4 gambar berikut. Berapa banyak titik hitam pada gambar ke-5 apabila pola berlanjut konsisten?',
      mediaHtml: '<div class="svg-figure-wrap"><svg viewBox="0 0 440 100" width="440" height="100" role="img" aria-label="Pola gambar 1 sampai 4 dengan jumlah titik bertambah"><rect x="8" y="10" width="84" height="80" rx="8" fill="#f8fafc" stroke="#cbd5e1"/><text x="50" y="26" text-anchor="middle" font-size="11" fill="#475569">Gbr 1</text><circle cx="50" cy="56" r="6" fill="#1e3a8a"/><rect x="118" y="10" width="84" height="80" rx="8" fill="#f8fafc" stroke="#cbd5e1"/><text x="160" y="26" text-anchor="middle" font-size="11" fill="#475569">Gbr 2</text><circle cx="145" cy="48" r="5" fill="#1e3a8a"/><circle cx="175" cy="48" r="5" fill="#1e3a8a"/><circle cx="145" cy="68" r="5" fill="#1e3a8a"/><circle cx="175" cy="68" r="5" fill="#1e3a8a"/><rect x="228" y="10" width="84" height="80" rx="8" fill="#f8fafc" stroke="#cbd5e1"/><text x="270" y="26" text-anchor="middle" font-size="11" fill="#475569">Gbr 3</text><circle cx="250" cy="42" r="4.5" fill="#1e3a8a"/><circle cx="270" cy="42" r="4.5" fill="#1e3a8a"/><circle cx="290" cy="42" r="4.5" fill="#1e3a8a"/><circle cx="250" cy="58" r="4.5" fill="#1e3a8a"/><circle cx="270" cy="58" r="4.5" fill="#1e3a8a"/><circle cx="290" cy="58" r="4.5" fill="#1e3a8a"/><circle cx="250" cy="74" r="4.5" fill="#1e3a8a"/><circle cx="270" cy="74" r="4.5" fill="#1e3a8a"/><circle cx="290" cy="74" r="4.5" fill="#1e3a8a"/><rect x="338" y="10" width="92" height="80" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-dasharray="4 3"/><text x="384" y="26" text-anchor="middle" font-size="11" fill="#1d4ed8">Gbr 4 (4×4)</text><text x="384" y="58" text-anchor="middle" font-size="18" font-weight="bold" fill="#1e3a8a">16 titik</text></svg></div>',
      options: {
        A: '20 titik',
        B: '24 titik',
        C: '25 titik',
        D: '30 titik',
        E: '36 titik'
      },
      correctAnswer: 'C',
      explanation: 'Jumlah titik mengikuti pola bilangan kuadrat n²: Gbr 1 = 1² = 1, Gbr 2 = 2² = 4, Gbr 3 = 3² = 9, Gbr 4 = 4² = 16, maka Gbr 5 = 5² = 25 titik.'
    },
    {
      id: 49,
      category: 'TIU',
      topic: 'Figural / Rotasi',
      question: 'Sebuah anak panah mula-mula menghadap tepat ke arah Utara (atas). Jika anak panah tersebut diputar 90° searah jarum jam, kemudian diputar lagi 180° berlawanan arah jarum jam, ke arah manakah anak panah kini menunjuk?',
      options: {
        A: 'Utara (atas)',
        B: 'Timur (kanan)',
        C: 'Selatan (bawah)',
        D: 'Barat (kiri)',
        E: 'Timur Laut'
      },
      correctAnswer: 'D',
      explanation: 'Dari Utara +90° searah jarum jam = Timur. Lalu diputar 180° berlawanan jarum jam dari Timur = Barat (kiri).'
    },
    {
      id: 50,
      category: 'TIU',
      topic: 'Analogi Verbal',
      question: 'PISAU : TAJAM = ... : ...',
      options: {
        A: 'Batu : Keras',
        B: 'Air : Dingin',
        C: 'Api : Merah',
        D: 'Kertas : Putih',
        E: 'Pohon : Tinggi'
      },
      correctAnswer: 'A',
      explanation: 'Pisau identik dengan sifat fungsional utamanya yaitu tajam; batu identik dengan sifat utamanya yaitu keras.'
    },
    {
      id: 51,
      category: 'TIU',
      topic: 'Silogisme',
      question: 'Semua pegawai bagian keuangan menguasai aplikasi akuntansi. Tidak ada pegawai bagian humas yang menguasai aplikasi akuntansi. Kesimpulan yang paling tepat adalah...',
      options: {
        A: 'Sebagian pegawai bagian humas adalah pegawai bagian keuangan',
        B: 'Tidak ada pegawai bagian humas yang merupakan pegawai bagian keuangan',
        C: 'Semua yang menguasai aplikasi akuntansi adalah pegawai keuangan',
        D: 'Sebagian pegawai bagian keuangan tidak menguasai aplikasi akuntansi',
        E: 'Pegawai bagian humas tidak membutuhkan aplikasi akuntansi'
      },
      correctAnswer: 'B',
      explanation: 'Himpunan pegawai keuangan berada di dalam himpunan penguasai aplikasi akuntansi, sementara himpunan pegawai humas terpisah total dari penguasai aplikasi akuntansi. Jadi irisan humas dan keuangan adalah himpunan kosong.'
    },
    {
      id: 52,
      category: 'TIU',
      topic: 'Penalaran Analitis',
      question: 'Dalam sebuah lomba lari, Rina finis lebih cepat daripada Sinta. Tono finis tepat di belakang Sinta. Rina bukan yang paling cepat karena Dewi finis tepat di depan Rina. Siapakah yang finis di urutan kedua?',
      options: {
        A: 'Dewi',
        B: 'Rina',
        C: 'Sinta',
        D: 'Tono',
        E: 'Tidak dapat ditentukan'
      },
      correctAnswer: 'B',
      explanation: 'Urutan dari tercepat (1) ke paling lambat (4): Dewi (1) → Rina (2) → Sinta (3) → Tono (4). Jadi urutan kedua adalah Rina.'
    },
    {
      id: 53,
      category: 'TIU',
      topic: 'Deret Angka',
      question: 'Tentukan angka yang hilang pada deret berikut: 1, 4, 9, 16, ..., 36, 49',
      options: {
        A: '20',
        B: '24',
        C: '25',
        D: '27',
        E: '30'
      },
      correctAnswer: 'C',
      explanation: 'Deret bilangan kuadrat berurutan: 1², 2², 3², 4², 5² = 25, 6², 7².'
    },
    {
      id: 54,
      category: 'TIU',
      topic: 'Deret Angka',
      question: 'Lanjutkan pola deret huruf berikut: A, C, F, J, O, ...',
      options: {
        A: 'S',
        B: 'T',
        C: 'U',
        D: 'V',
        E: 'W'
      },
      correctAnswer: 'C',
      explanation: 'Posisi alfabet: A(1), C(3), F(6), J(10), O(15). Selisihnya +2, +3, +4, +5, maka berikutnya +6 → 15 + 6 = 21 yaitu huruf U.'
    },
    {
      id: 55,
      category: 'TIU',
      topic: 'Berhitung Cepat',
      question: 'Jika 3/5 dari suatu bilangan adalah 54, maka 2/3 dari bilangan tersebut adalah...',
      options: {
        A: '45',
        B: '50',
        C: '60',
        D: '72',
        E: '90'
      },
      correctAnswer: 'C',
      explanation: '(3/5) × N = 54 → N = 54 × (5/3) = 90. Maka (2/3) × 90 = 60.'
    },
    {
      id: 56,
      category: 'TIU',
      topic: 'Perbandingan Kuantitatif',
      question: 'Diketahui x adalah bilangan bulat positif dengan 3 < x < 6, dan y adalah bilangan bulat negatif dengan −5 < y < −2. Nilai maksimum yang mungkin dari (x − y) adalah...',
      options: {
        A: '6',
        B: '7',
        C: '8',
        D: '9',
        E: '10'
      },
      correctAnswer: 'D',
      explanation: 'x bulat antara 3 dan 6 → x ∈ {4, 5}, maks x = 5. y bulat antara −5 dan −2 → y ∈ {−4, −3}, min y = −4. Nilai maksimum (x − y) = 5 − (−4) = 9.'
    },
    {
      id: 57,
      category: 'TIU',
      topic: 'Soal Cerita',
      question: 'Perbandingan umur Ibu dan Ani saat ini adalah 7 : 2. Jika selisih umur mereka 25 tahun, berapakah umur Ani 5 tahun yang akan datang?',
      options: {
        A: '10 tahun',
        B: '12 tahun',
        C: '15 tahun',
        D: '18 tahun',
        E: '20 tahun'
      },
      correctAnswer: 'C',
      explanation: 'Selisih rasio = 7 − 2 = 5 bagian = 25 tahun → 1 bagian = 5 tahun. Umur Ani sekarang = 2 × 5 = 10 tahun. Lima tahun lagi = 10 + 5 = 15 tahun.'
    },
    {
      id: 58,
      category: 'TIU',
      topic: 'Soal Cerita',
      question: 'Sebuah tangki air berkapasitas 1.200 liter diisi oleh keran A dengan debit 20 liter/menit dan keran B dengan debit 30 liter/menit secara bersamaan. Waktu yang diperlukan hingga tangki terisi penuh dari keadaan kosong adalah...',
      options: {
        A: '20 menit',
        B: '24 menit',
        C: '30 menit',
        D: '36 menit',
        E: '40 menit'
      },
      correctAnswer: 'B',
      explanation: 'Debit gabungan = 20 + 30 = 50 liter/menit. Waktu = 1.200 ÷ 50 = 24 menit.'
    },
    {
      id: 59,
      category: 'TIU',
      topic: 'Analogi Verbal',
      question: 'BENIH : POHON = ... : ...',
      options: {
        A: 'Telur : Ayam',
        B: 'Akar : Daun',
        C: 'Bunga : Buah',
        D: 'Hujan : Banjir',
        E: 'Kertas : Buku'
      },
      correctAnswer: 'A',
      explanation: 'Benih tumbuh berkembang menjadi pohon; telur menetas dan tumbuh menjadi ayam.'
    },
    {
      id: 60,
      category: 'TIU',
      topic: 'Berhitung Cepat',
      question: 'Jika a = 5 dan b = 2, maka nilai dari a³ − 3a²b + 3ab² − b³ adalah...',
      options: {
        A: '9',
        B: '27',
        C: '64',
        D: '125',
        E: '343'
      },
      correctAnswer: 'B',
      explanation: 'Bentuk tersebut merupakan penjabaran aljabar (a − b)³. Dengan a = 5 dan b = 2, maka (5 − 2)³ = 3³ = 27.'
    },
    {
      id: 61,
      category: 'TIU',
      topic: 'Penalaran Analitis',
      question: 'Dalam sebuah jadwal piket Senin sampai Jumat, hanya ada 5 pegawai: P, Q, R, S, dan T (satu orang per hari).\n• P piket sebelum R.\n• Q piket pada hari Rabu.\n• S piket tepat sehari setelah T.\n• R tidak piket pada hari Jumat.\n\nJika P piket pada hari Senin, siapakah yang piket pada hari Selasa?',
      options: {
        A: 'R',
        B: 'S',
        C: 'T',
        D: 'Q',
        E: 'P'
      },
      correctAnswer: 'A',
      explanation: 'Senin = P, Rabu = Q. Tersisa Selasa, Kamis, Jumat untuk R, S, T. Karena S tepat setelah T, pasangan (T, S) harus berurutan pada Kamis-Jumat. Maka R wajib di hari Selasa (dan memenuhi syarat R tidak di Jumat).'
    },
    {
      id: 62,
      category: 'TIU',
      topic: 'Deret Angka',
      question: 'Tentukan angka yang tepat untuk melengkapi deret berikut:\n81, 27, 9, 3, 1, ...',
      options: {
        A: '0',
        B: '1/2',
        C: '1/3',
        D: '1/9',
        E: '−3'
      },
      correctAnswer: 'C',
      explanation: 'Deret geometri dengan rasio ÷ 3 (atau × 1/3). Suku setelah 1 adalah 1 ÷ 3 = 1/3.'
    },
    {
      id: 63,
      category: 'TIU',
      topic: 'Soal Cerita',
      question: 'Sebuah kantor memesan 48 rim kertas. Jika setiap hari rata-rata pemakaian adalah 3 rim dan persediaan masih tersisa 6 rim di hari terakhir evaluasi, sudah berapa hari kertas tersebut digunakan?',
      options: {
        A: '12 hari',
        B: '14 hari',
        C: '15 hari',
        D: '16 hari',
        E: '18 hari'
      },
      correctAnswer: 'B',
      explanation: 'Kertas yang terpakai = 48 − 6 = 42 rim. Lama pemakaian = 42 ÷ 3 = 14 hari.'
    },
    {
      id: 64,
      category: 'TIU',
      topic: 'Perbandingan Kuantitatif',
      question: 'Sebuah denah gedung digambar dengan skala 1 : 200. Jika ruang rapat pada denah berukuran 4 cm × 3 cm, berapakah luas sebenarnya ruang rapat tersebut?',
      options: {
        A: '24 m²',
        B: '48 m²',
        C: '60 m²',
        D: '96 m²',
        E: '120 m²'
      },
      correctAnswer: 'B',
      explanation: 'Panjang sebenarnya = 4 × 200 cm = 800 cm = 8 m. Lebar sebenarnya = 3 × 200 cm = 600 cm = 6 m. Luas sebenarnya = 8 × 6 = 48 m².'
    },
    {
      id: 65,
      category: 'TIU',
      topic: 'Figural / Geometri',
      question: 'Sebuah kubus memiliki panjang rusuk 5 cm. Jika seluruh permukaan luar kubus dicat warna biru lalu dipotong menjadi kubus-kubus kecil berukuran rusuk 1 cm, berapa banyak kubus kecil yang TIDAK terkena cat sama sekali?',
      options: {
        A: '8',
        B: '16',
        C: '27',
        D: '36',
        E: '64'
      },
      correctAnswer: 'C',
      explanation: 'Kubus kecil di bagian dalam yang tidak terkena cat membentuk kubus berdimensi (n − 2)³ = (5 − 2)³ = 3³ = 27 kubus kecil.'
    }
  ];

  var TKP_SCENARIOS = [
    {
      topic: 'Pelayanan Publik',
      question: 'Seorang warga lanjut usia datang ke loket layanan terpadu dalam keadaan bingung karena persyaratan berkasnya belum lengkap dan ia tidak memahami cara mengurusnya secara daring. Antrean di belakangnya cukup panjang. Tindakan Anda yang paling tepat adalah...',
      options: {
        A: 'Menjelaskan kekurangan berkas dengan bahasa yang ramah, memintanya menunggu sebentar di kursi prioritas, lalu membantu memandu pengurusan saat jeda singkat atau mengarahkannya ke petugas pendamping khusus',
        B: 'Menjelaskan secara singkat syarat yang kurang lalu segera memanggil nomor antrean berikutnya agar antrean tidak menumpuk',
        C: 'Memintanya pulang terlebih dahulu dan membaca papan informasi di lobi',
        D: 'Menyuruh anggota keluarganya yang lain untuk datang menggantikan',
        E: 'Memproses berkas seadanya meskipun tidak lengkap agar warga tersebut tidak kecewa'
      },
      scores: { A: 5, B: 4, C: 2, D: 3, E: 1 },
      explanation: 'Pelayanan publik yang prima tetap menaati prosedur namun memberikan perlakuan ramah, empatik, dan solutif terutama bagi kelompok rentan/lansia.'
    },
    {
      topic: 'Jejaring Kerja',
      question: 'Anda ditunjuk memimpin tim lintas divisi untuk menyusun laporan tahunan. Salah satu anggota dari divisi lain sering terlambat mengirimkan data sehingga menghambat progres tim. Sikap Anda adalah...',
      options: {
        A: 'Menghubunginya secara personal dengan nada kooperatif untuk menanyakan kendala, lalu bersama-sama menyepakati tenggat waktu realistis dan format pengumpulan yang lebih mudah',
        B: 'Mengambil alih seluruh pekerjaannya agar laporan cepat selesai tanpa drama',
        C: 'Melaporkan keterlambatannya langsung ke pimpinan puncak tanpa berbicara dengannya terlebih dahulu',
        D: 'Mengingatkannya melalui pesan grup tim secara terbuka agar semua anggota mengetahui',
        E: 'Membiarkannya saja dan menuliskan catatan di laporan bahwa datanya belum tersedia'
      },
      scores: { A: 5, B: 3, C: 2, D: 4, E: 1 },
      explanation: 'Jejaring kerja menekankan komunikasi konstruktif, empati terhadap kendala rekan, dan kolaborasi mencari solusi bersama.'
    },
    {
      topic: 'Sosial Budaya',
      question: 'Anda baru saja dimutasi ke kantor cabang di daerah yang memiliki bahasa daerah dan adat kebiasaan berbeda dengan daerah asal Anda. Pada rapat pertama, beberapa rekan sesekali menggunakan istilah daerah yang belum Anda pahami. Sikap Anda adalah...',
      options: {
        A: 'Meminta izin dengan sopan untuk menanyakan arti istilah tersebut sebagai bentuk ketertarikan belajar budaya setempat dan beradaptasi dengan cepat',
        B: 'Diam saja sepanjang rapat meskipun tidak mengerti agar tidak terlihat kurang cakap',
        C: 'Mengusulkan secara tegas agar semua orang dilarang menggunakan bahasa daerah di lingkungan kantor',
        D: 'Hanya bergaul dengan rekan kerja yang berasal dari daerah yang sama dengan Anda',
        E: 'Menganggap mereka sengaja mengucilkan pegawai baru sehingga Anda menjaga jarak'
      },
      scores: { A: 5, B: 3, C: 2, D: 1, E: 1 },
      explanation: 'Kemampuan sosial budaya terlihat dari keterbukaan menghargai keberagaman lokal, mau belajar, dan mampu membangun relasi harmonis.'
    },
    {
      topic: 'Teknologi Informasi & Komunikasi',
      question: 'Instansi Anda baru saja meluncurkan sistem presensi dan pelaporan kinerja berbasis aplikasi baru. Beberapa rekan kerja senior tampak kesulitan mengoperasikannya dan cenderung ingin kembali ke cara manual. Langkah Anda adalah...',
      options: {
        A: 'Membuat panduan ringkas bergambar yang mudah dipahami serta meluangkan waktu untuk mendampingi rekan senior berlatih hingga terbiasa',
        B: 'Menjelaskan sekilas cara pakainya saat ditanya saja agar tidak mengganggu tugas utama Anda',
        C: 'Membantu mengisikan laporan mereka setiap hari agar cepat selesai',
        D: 'Meminta bagian IT untuk mengurus mereka karena itu bukan tugas Anda',
        E: 'Mendukung usulan kembali ke pencatatan manual karena lebih praktis'
      },
      scores: { A: 5, B: 4, C: 2, D: 3, E: 1 },
      explanation: 'Adaptasi TIK tidak hanya menguasai teknologi secara pribadi, tetapi juga mendorong dan memfasilitasi transformasi digital di lingkungan kerja secara berkelanjutan.'
    },
    {
      topic: 'Profesionalisme',
      question: 'Sepuluh menit sebelum jam pulang kerja, atasan menghubungi Anda karena ada revisi data mendesak untuk bahan rapat pimpinan keesokan paginya pukul 08.00 WIB. Padahal Anda sudah memiliki janji makan malam bersama keluarga. Sikap Anda adalah...',
      options: {
        A: 'Segera menyelesaikan revisi data tersebut dengan teliti hingga tuntas sambil mengabari keluarga bahwa Anda akan sedikit terlambat pulang',
        B: 'Mengerjakan sebisanya selama sepuluh menit lalu melanjutkannya besok pagi sebelum rapat dimulai',
        C: 'Menolak halus karena tugas tersebut diberikan di penghujung jam kerja',
        D: 'Meminta rekan yang masih di kantor untuk mengerjakannya dengan imbalan tertentu',
        E: 'Mengirimkan data lama dan berjanji akan memperbaikinya setelah rapat berlangsung'
      },
      scores: { A: 5, B: 4, C: 2, D: 3, E: 1 },
      explanation: 'Profesionalisme menuntut tanggung jawab, integritas, dan komitmen tinggi terhadap target organisasi terutama dalam situasi mendesak.'
    },
    {
      topic: 'Anti-Radikalisme',
      question: 'Dalam sebuah grup percakapan internal pegawai, seorang rekan membagikan artikel provokatif yang menyudutkan kelompok agama tertentu dan mengajak menolak kebijakan pemerintah yang sah. Sikap Anda yang paling tepat adalah...',
      options: {
        A: 'Mengingatkan secara santun dan objektif di grup bahwa ruang kerja ASN harus bebas dari ujaran kebencian serta menjunjung tinggi Pancasila dan netralitas, lalu melaporkan ke pengelola/atasan jika berlanjut',
        B: 'Segera keluar dari grup tanpa memberikan tanggapan apa pun agar tidak terlibat',
        C: 'Membalas dengan komentar emosional yang menyerang balik pengirim pesan',
        D: 'Membiarkan saja karena menganggap hal tersebut bagian dari kebebasan berpendapat pribadi',
        E: 'Ikut meneruskan pesan tersebut ke grup lain untuk melihat reaksi orang banyak'
      },
      scores: { A: 5, B: 3, C: 2, D: 2, E: 1 },
      explanation: 'ASN wajib menjaga persatuan bangsa, bersikap tegas namun santun dalam menangkal paham intoleran/radikal, serta menggunakan mekanisme pelaporan yang tepat.'
    },
    {
      topic: 'Pelayanan Publik',
      question: 'Seorang pemohon layanan datang dengan nada suara tinggi dan marah karena merasa berkasnya terlalu lama diproses, padahal keterlambatan terjadi akibat gangguan jaringan pusat secara nasional. Respons Anda adalah...',
      options: {
        A: 'Tetap tenang, mendengarkan keluhannya dengan empati, menyampaikan permohonan maaf atas ketidaknyamanan, menjelaskan penyebab gangguan secara transparan, dan memberikan kepastian estimasi waktu penyelesaian atau kanal informasi lanjutan',
        B: 'Menjelaskan singkat bahwa gangguan berasal dari pusat sehingga bukan kesalahan petugas loket',
        C: 'Memintanya menurunkan nada suara terlebih dahulu sebelum Anda bersedia melayaninya',
        D: 'Memanggil petugas keamanan untuk segera menenangkan dan membawanya keluar ruangan',
        E: 'Ikut berbicara dengan nada tegas agar ia memahami bahwa pekerjaan petugas juga berat'
      },
      scores: { A: 5, B: 4, C: 3, D: 2, E: 1 },
      explanation: 'Pengendalian emosi, empati, transparansi informasi, dan kepastian layanan adalah inti profesionalitas pelayanan publik saat menghadapi komplain.'
    },
    {
      topic: 'Jejaring Kerja',
      question: 'Dalam rapat penyusunan program kerja, ide unggulan yang sudah Anda persiapkan matang-matang ditolak oleh mayoritas peserta rapat karena dianggap kurang sesuai dengan anggaran tahun ini. Sikap Anda adalah...',
      options: {
        A: 'Menerima keputusan rapat dengan lapang dada, mencatat masukan yang ada untuk penyempurnaan konsep di masa mendatang, dan tetap berkomitmen menyukseskan program yang disepakati bersama',
        B: 'Menerima hasil rapat namun memilih bersikap pasif dalam pelaksanaan program terpilih',
        C: 'Terus mendesak pimpinan rapat agar melakukan pemungutan suara ulang',
        D: 'Meninggalkan ruang rapat lebih awal sebagai bentuk kekecewaan',
        E: 'Mengkritik ide rekan lain di luar rapat agar kelemahannya terlihat'
      },
      scores: { A: 5, B: 3, C: 2, D: 1, E: 1 },
      explanation: 'Kedewasaan dalam berorganisasi dan jejaring kerja ditunjukkan dengan menerima keputusan kolektif serta tetap berkontribusi positif.'
    },
    {
      topic: 'Profesionalisme',
      question: 'Saat melakukan audit mandiri terhadap laporan yang sudah Anda kirim ke atasan kemarin, Anda menemukan adanya kesalahan hitung kecil pada satu tabel lampiran yang tidak langsung disadari atasan. Tindakan Anda adalah...',
      options: {
        A: 'Segera mengakui kekeliruan tersebut secara terbuka kepada atasan dan mengirimkan versi revisi yang sudah diverifikasi ulang secepatnya',
        B: 'Memperbaikinya diam-diam di file arsip komputer tanpa memberi tahu atasan karena nilainya kecil',
        C: 'Menunggu hingga atasan menanyakannya baru kemudian melakukan perbaikan',
        D: 'Menyalahkan perangkat lunak pengolah angka yang salah rumus',
        E: 'Membiarkannya saja agar kinerja Anda tetap terlihat sempurna'
      },
      scores: { A: 5, B: 3, C: 2, D: 1, E: 1 },
      explanation: 'Integritas dan akuntabilitas dalam profesionalisme menuntut keberanian mengakui kesalahan dan memperbaikinya secara proaktif.'
    }
  ];

  // Ragam variasi kasus TKP yang spesifik dan realistis untuk melengkapi 45 soal (No 66–110)
  var TKP_EXTRA = [
    {
      topic: 'Pelayanan Publik',
      question: 'Di meja layanan Anda, seorang penyandang disabilitas tunanetra datang untuk mengurus surat keterangan tanpa pendamping. Fasilitas huruf braille di kantor sedang rusak. Apa yang Anda lakukan?',
      options: {
        A: 'Menghampirinya dengan ramah, membacakan isi formulir secara jelas dan utuh, membantu menuliskan sesuai konfirmasinya, serta membacakan kembali sebelum ia menandatangani',
        B: 'Memintanya datang kembali esok hari bersama anggota keluarga yang bisa membaca',
        C: 'Menjelaskan bahwa formulir hanya tersedia dalam bentuk cetak standar',
        D: 'Meminta pengunjung lain yang kebetulan mengantre untuk membantunya',
        E: 'Mengarahkan petugas kebersihan untuk menemaninya mengisi berkas'
      },
      scores: { A: 5, B: 2, C: 1, D: 3, E: 2 },
      explanation: 'Layanan inklusif bagi penyandang disabilitas merupakan kewajiban ASN dalam mewujudkan keadilan akses pelayanan publik.'
    },
    {
      topic: 'Teknologi Informasi & Komunikasi',
      question: 'Anda menerima email berisikan tautan pembaruan kata sandi portal kepegawaian dengan alamat pengirim yang mencurigakan dan sedikit berbeda dari domain resmi instansi. Tindakan Anda adalah...',
      options: {
        A: 'Tidak mengeklik tautan tersebut, melakukan verifikasi langsung ke tim IT resmi instansi, dan memperingatkan rekan kerja lain agar waspada terhadap upaya phishing',
        B: 'Langsung menghapus email tersebut tanpa memberi tahu siapa pun',
        C: 'Meneruskan email tersebut ke beberapa rekan untuk menanyakan apakah mereka juga menerimanya',
        D: 'Membuka tautan tersebut melalui ponsel pribadi agar komputer kantor aman',
        E: 'Langsung memasukkan username dan kata sandi untuk memastikan akun masih aktif'
      },
      scores: { A: 5, B: 4, C: 2, D: 1, E: 1 },
      explanation: 'Kesadaran keamanan siber (cybersecurity awareness) mencakup verifikasi ke kanal resmi dan mitigasi risiko bersama bagi organisasi.'
    },
    {
      topic: 'Sosial Budaya',
      question: 'Kantor Anda mengadakan kegiatan bakti sosial di wilayah terpencil saat akhir pekan. Sebagian warga setempat tampak canggung dan tertutup terhadap kedatangan tim instansi Anda. Sikap Anda adalah...',
      options: {
        A: 'Bersikap rendah hati, menyapa tokoh masyarakat setempat terlebih dahulu, menghormati tata krama lokal, dan mengajak warga berdialog santai agar terbangun kepercayaan',
        B: 'Tetap menjalankan pembagian bantuan secara cepat agar segera selesai dan bisa pulang',
        C: 'Menjaga jarak dan hanya berinteraksi dengan sesama anggota tim kantor',
        D: 'Meminta warga untuk langsung berbaris tertib sesuai aturan protokoler kantor',
        E: 'Menganggap warga kurang menghargai bantuan dan mengurangi interaksi'
      },
      scores: { A: 5, B: 3, C: 2, D: 3, E: 1 },
      explanation: 'Pendekatan kultural yang santun dan menghargai kearifan lokal membangun kepercayaan masyarakat terhadap pemerintah.'
    },
    {
      topic: 'Anti-Radikalisme',
      question: 'Anda mengetahui ada kegiatan diskusi tertutup yang mengatasnamakan kajian keagamaan di ruang rapat kantor setelah jam kerja, namun materinya diketahui mendiskreditkan dasar negara Pancasila. Sikap Anda adalah...',
      options: {
        A: 'Mengumpulkan informasi yang objektif dan melaporkannya kepada atasan berwenang atau unit kepatuhan internal agar ditangani sesuai aturan kedinasan yang berlaku',
        B: 'Mengikuti diskusi tersebut secara diam-diam tanpa melaporkan apa pun',
        C: 'Langsung membubarkan diskusi seorang diri dengan nada marah dan mengancam peserta',
        D: 'Menyebarkan rekaman atau isu tersebut ke media sosial pribadi agar viral',
        E: 'Bersikap acuh tak acuh karena kegiatan dilakukan di luar jam kerja'
      },
      scores: { A: 5, B: 2, C: 3, D: 1, E: 1 },
      explanation: 'Penanganan indikasi penyebaran ideologi bertentangan dengan Pancasila di lingkungan instansi harus dilakukan secara terukur, objektif, dan melalui jalur kewenangan resmi.'
    },
    {
      topic: 'Jejaring Kerja',
      question: 'Unit kerja Anda membutuhkan data statistik dari instansi vertikal lain untuk menyelesaikan kajian kebijakan minggu ini, namun prosedur surat-menyurat biasanya memakan waktu lama. Langkah Anda adalah...',
      options: {
        A: 'Tetap mengajukan surat permohonan resmi sesuai tata naskah dinas sambil membangun komunikasi koordinatif dengan narahubung teknis instansi tersebut untuk mempercepat proses verifikasi',
        B: 'Menunggu saja balasan surat resmi meskipun melewati tenggat waktu kajian',
        C: 'Meminta teman dekat di instansi tersebut mengirimkan data secara informal tanpa surat resmi',
        D: 'Menggunakan data perkiraan sendiri agar laporan tidak terlambat',
        E: 'Menyerahkan masalah ini sepenuhnya kepada atasan untuk menyelesaikannya'
      },
      scores: { A: 5, B: 3, C: 2, D: 1, E: 3 },
      explanation: 'Sinergi antarinstansi yang baik memadukan kepatuhan tata kelola administrasi resmi dengan komunikasi koordinatif yang proaktif.'
    },
    {
      topic: 'Profesionalisme',
      question: 'Anda mendapat tugas mengelola pengadaan alat tulis kantor. Salah satu vendor menawarkan potongan harga khusus untuk pembelian pribadi Anda jika Anda meloloskan penawarannya. Sikap Anda adalah...',
      options: {
        A: 'Menolak tegas tawaran tersebut dan tetap menilai seluruh vendor secara objektif berdasarkan spesifikasi, kualitas, dan transparansi harga sesuai prosedur',
        B: 'Menolak tawaran pribadi namun tetap memenangkan vendor tersebut karena harganya memang murah',
        C: 'Menerima potongan harga pribadi asalkan spesifikasi barang kantor tetap sesuai',
        D: 'Meminta vendor memberikan diskon lebih besar untuk seluruh staf kantor sebagai gantinya',
        E: 'Menunda proses pengadaan tanpa alasan agar terhindar dari dilema'
      },
      scores: { A: 5, B: 3, C: 1, D: 2, E: 2 },
      explanation: 'Menjaga integritas pengadaan publik berarti menolak segala bentuk benturan kepentingan dan menjamin proses seleksi objektif.'
    },
    {
      topic: 'Pelayanan Publik',
      question: 'Waktu istirahat makan siang dimulai tepat pukul 12.00 WIB, namun masih ada dua orang masyarakat yang sudah mengambil nomor antrean sejak pagi dan tampak kelelahan menunggu giliran. Sikap Anda adalah...',
      options: {
        A: 'Menyelesaikan pelayanan bagi kedua warga yang sudah mengantre tersebut dengan ramah sebelum beristirahat, atau berkoordinasi dengan rekan bergantian menjaga loket agar layanan tidak terhenti',
        B: 'Menutup loket tepat pukul 12.00 WIB dan meminta mereka menunggu hingga pukul 13.00 WIB',
        C: 'Melayani dengan tergesa-gesa sambil menunjukkan ekspresi lapar agar mereka cepat selesai',
        D: 'Meminta mereka datang lagi keesokan harinya dengan nomor antrean baru',
        E: 'Memarahi petugas pengatur antrean karena tidak membatasi jumlah pemohon'
      },
      scores: { A: 5, B: 3, C: 2, D: 1, E: 1 },
      explanation: 'Orientasi pada kepuasan dan empati kepada pengguna layanan merupakan ciri utama ASN berintegritas.'
    },
    {
      topic: 'Teknologi Informasi & Komunikasi',
      question: 'Saat mengolah data penting instansi menggunakan perangkat lunak spreadsheet, Anda menyadari ada cara mengotomatisasi rekapitulasi yang biasanya dikerjakan manual selama 3 hari menjadi hanya 15 menit. Sikap Anda adalah...',
      options: {
        A: 'Menerapkan metode otomatisasi tersebut setelah menguji akurasinya, lalu mendokumentasikan dan membagikannya kepada tim agar kinerja unit meningkat bersama',
        B: 'Menggunakannya untuk pekerjaan Anda sendiri saja agar Anda terlihat paling cepat bekerja',
        C: 'Tetap mengerjakan secara manual sesuai kebiasaan lama agar tidak menyalahi tradisi',
        D: 'Menunggu perintah tertulis dari kepala dinas sebelum mencoba efisiensi baru',
        E: 'Menggunakan waktu luang hasil efisiensi untuk bersantai di ruang kerja'
      },
      scores: { A: 5, B: 3, C: 1, D: 3, E: 2 },
      explanation: 'Inovasi pemanfaatan TIK yang teruji dan dibagikan ke tim mendorong peningkatan produktivitas organisasi secara luas.'
    },
    {
      topic: 'Sosial Budaya',
      question: 'Di tim kerja Anda terdapat rekan yang berbeda keyakinan dan sedang menjalankan ibadah khusus pada jam-jam tertentu sehingga meminta penyesuaian jadwal istirahat sementara. Sikap Anda adalah...',
      options: {
        A: 'Mendukung penuh dan bersedia menyesuaikan pembagian tugas sementara secara adil agar rekan tersebut dapat beribadah dengan tenang tanpa mengganggu target tim',
        B: 'Menyetujui dengan syarat ia harus mengganti jam kerja di hari libur',
        C: 'Bersikap netral namun enggan membantu apabila ada tugasnya yang belum selesai saat jam ibadah',
        D: 'Menolak karena menganggap aturan jam istirahat kantor harus kaku untuk semua orang',
        E: 'Menjadikan hal tersebut bahan candaan ringan di ruang kerja'
      },
      scores: { A: 5, B: 3, C: 3, D: 2, E: 1 },
      explanation: 'Toleransi beragama dan dukungan saling menghargai di lingkungan kerja memperkuat harmoni dan produktivitas tim.'
    },
    {
      topic: 'Anti-Radikalisme',
      question: 'Seorang kenalan dekat mengajak Anda menghadiri pertemuan komunitas yang menjanjikan perubahan sistem pemerintahan secara cepat melalui cara-cara di luar konstitusi dan menyalahkan ideologi negara. Sikap Anda adalah...',
      options: {
        A: 'Menolak ajakan tersebut dengan tegas, menjelaskan pentingnya menjaga keutuhan NKRI dan konstitusi yang sah, serta menjaga jarak dari gerakan yang bertentangan dengan hukum',
        B: 'Menolak ajakan tersebut dengan alasan sedang sibuk tanpa menjelaskan sikap Anda',
        C: 'Ikut hadir sekali saja karena merasa tidak enak menolak ajakan kenalan dekat',
        D: 'Mendukung gagasan tersebut secara diam-diam sepanjang tidak merugikan pekerjaan',
        E: 'Mengajak rekan kantor lain untuk ikut mendengarkan agar lebih ramai'
      },
      scores: { A: 5, B: 4, C: 2, D: 1, E: 1 },
      explanation: 'ASN harus memiliki ketegasan sikap dalam menolak ajakan gerakan anti-konstitusi dan setia pada Pancasila serta UUD 1945.'
    },
    {
      topic: 'Profesionalisme',
      question: 'Anda menerima tugas baru yang bidang ilmunya belum pernah Anda tangani sebelumnya dan harus dipresentasikan minggu depan. Sikap Anda adalah...',
      options: {
        A: 'Mempelajari referensi dan regulasi terkait secara intensif, berdiskusi dengan pihak yang berpengalaman, dan menyusun bahan presentasi yang terstruktur tepat waktu',
        B: 'Meminta atasan memindahkan tugas tersebut kepada pegawai lain yang lebih senior',
        C: 'Menyalin materi presentasi dari internet seadanya untuk menghemat waktu',
        D: 'Mengerjakan seadanya dengan alasan ini adalah bidang baru bagi Anda',
        E: 'Mengajukan cuti agar tugas dialihkan ke orang lain'
      },
      scores: { A: 5, B: 2, C: 2, D: 3, E: 1 },
      explanation: 'Kemauan belajar berkelanjutan (continuous learning) dan daya juang menyelesaikan tugas baru adalah ciri profesionalisme ASN.'
    },
    {
      topic: 'Jejaring Kerja',
      question: 'Dua orang rekan satu tim Anda berselisih paham mengenai metode kerja terbaik sehingga komunikasi tim menjadi kaku dan menghambat proyek bersama. Sebagai anggota tim, sikap Anda adalah...',
      options: {
        A: 'Berinisiatif memfasilitasi dialog santai antara keduanya dengan fokus mencari titik temu terbaik demi keberhasilan target tim bersama',
        B: 'Memihak kepada rekan yang menurut Anda memiliki argumen paling logis saja',
        C: 'Menjauhi keduanya agar Anda tidak ikut terbawa suasana konflik',
        D: 'Langsung meminta pimpinan mengganti salah satu dari mereka',
        E: 'Menceritakan perselisihan mereka kepada anggota divisi lain'
      },
      scores: { A: 5, B: 3, C: 2, D: 3, E: 1 },
      explanation: 'Peran aktif sebagai penengah yang objektif menjaga keharmonisan jejaring kerja internal.'
    }
  ];

  // Bangun tepat 45 soal TKP (Nomor 66–110) dengan variasi konteks yang lengkap
  var TKP_QUESTIONS = [];
  var allTkpPool = TKP_SCENARIOS.concat(TKP_EXTRA);

  var CONTEXT_PREFIXES = [
    '',
    'Dalam pelaksanaan tugas pelayanan terpadu di instansi daerah, ',
    'Sebagai bagian dari tim kerja reformasi birokrasi di unit Anda, '
  ];

  for (var idx = 0; idx < 45; idx++) {
    var src = allTkpPool[idx % allTkpPool.length];
    var cycle = Math.floor(idx / allTkpPool.length);
    var qNum = 66 + idx;

    // Putar posisi opsi secara deterministik untuk siklus ke-2 dan ke-3 agar posisi kunci 5 tidak selalu di A
    var keys = ['A', 'B', 'C', 'D', 'E'];
    var shift = (idx * 2 + cycle) % 5;
    var rotatedOptions = {};
    var rotatedScores = {};
    for (var k = 0; k < 5; k++) {
      var targetKey = keys[k];
      var sourceKey = keys[(k + shift) % 5];
      rotatedOptions[targetKey] = src.options[sourceKey];
      rotatedScores[targetKey] = src.scores[sourceKey];
    }

    var prefix = cycle > 0 ? CONTEXT_PREFIXES[cycle] : '';
    var questionBody = prefix
      ? prefix + src.question.charAt(0).toLowerCase() + src.question.slice(1)
      : src.question;

    TKP_QUESTIONS.push({
      id: qNum,
      category: 'TKP',
      topic: src.topic,
      question: questionBody,
      options: rotatedOptions,
      scores: rotatedScores,
      explanation: src.explanation
    });
  }

  var DEFAULT_BANK = TWK_QUESTIONS.concat(TIU_QUESTIONS, TKP_QUESTIONS);

  global.CatDefaultQuestions = {
    getBank: function () {
      return JSON.parse(JSON.stringify(DEFAULT_BANK));
    }
  };
})(window);
