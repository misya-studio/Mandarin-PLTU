import { PltuChapter } from '../types/curriculum';

export const PDF_URL = `${import.meta.env.BASE_URL}assets/aistudio/Mandarin_Power_Plant_b03231ab.pdf`;
export const PDF_TITLE = '电厂汉语 — Bahasa Mandarin untuk Power Plant (PLTU)';

export interface MethodPrinciple {
  title: string;
  meaning: string;
  inBook: string;
}

export interface StudyStageInfo {
  step: number;
  key: 'pahami' | 'shadowing' | 'cloze' | 'keywords' | 'id2zh' | 'record';
  title: string;
  action: string;
  duration: string;
  result: string;
}

export interface SpacedScheduleRow {
  day: 'H1' | 'H2' | 'H4' | 'H7' | 'H14' | 'H30';
  label: string;
  stage: string;
  note: string;
}

export interface LearningPhase {
  phase: string;
  texts: string;
  focus: string;
}

export interface WeeklyPlanRow {
  week: number;
  focus: string;
  target: string;
}

export interface RubricAspect {
  id: string;
  label: string;
  question: string;
}

export const METHOD_PRINCIPLES: MethodPrinciple[] = [
  {
    title: 'Belajar dalam konteks',
    meaning: 'Kata diingat bersama situasi, alur, dan kalimat sekitarnya.',
    inBook: 'Setiap teks adalah laporan nyata: status, masalah, tindakan, rencana.',
  },
  {
    title: 'Blok kalimat (词块 cíkuài)',
    meaning: 'Otak menyimpan frasa utuh lebih cepat daripada kata terpisah.',
    inBook: 'Kata kunci ditandai tebal berwarna di dalam kalimat.',
  },
  {
    title: 'Pengulangan berjarak',
    meaning: 'Mengulang pada hari 1, 2, 4, 7, 14, 30 lebih awet daripada mengulang 10 kali sehari.',
    inBook: 'Pelacak pengulangan H1–H30 di akhir setiap teks.',
  },
  {
    title: 'Produksi aktif',
    meaning: 'Mengucapkan dari ingatan memperkuat daya ingat lebih kuat daripada hanya membaca ulang.',
    inBook: 'Mode Cloze, Kata Kunci, dan Indonesia ke Mandarin menyembunyikan bagian teks.',
  },
];

export const STUDY_STAGES: StudyStageInfo[] = [
  {
    step: 1,
    key: 'pahami',
    title: 'Pahami',
    action: 'Baca teks lengkap, cek arti Indonesia dan nada pinyin, bayangkan situasinya.',
    duration: '5 menit',
    result: 'Anda tahu isi dan alurnya',
  },
  {
    step: 2,
    key: 'shadowing',
    title: 'Shadowing (跟读)',
    action: 'Ucapkan keras kalimat demi kalimat sambil mendengar audio, ulangi 5 kali per kalimat lalu seluruh teks 3 kali.',
    duration: '8 menit',
    result: 'Mulut dan telinga terbiasa',
  },
  {
    step: 3,
    key: 'cloze',
    title: 'Cloze',
    action: 'Lihat kalimat Hanzi dengan bagian kunci kosong dan ucapkan teks lengkap, isi bagian kosong dari ingatan.',
    duration: '5 menit',
    result: 'Kata kunci mulai keluar sendiri',
  },
  {
    step: 4,
    key: 'keywords',
    title: 'Kata kunci',
    action: 'Tutup teks; hanya lihat kata kunci dan bawakan laporan dari kerangka.',
    duration: '5 menit',
    result: 'Anda dapat membawakan teks dari kerangka',
  },
  {
    step: 5,
    key: 'id2zh',
    title: 'ID → Mandarin',
    action: 'Lihat kolom bahasa Indonesia saja dan ucapkan versi Mandarinnya secara spontan.',
    duration: '5 menit',
    result: 'Siap menerjemahkan spontan',
  },
  {
    step: 6,
    key: 'record',
    title: 'Rekam & variasi',
    action: 'Rekam dari ingatan, ganti angka dan nama alat dengan kondisi pabrik Anda, bandingkan dengan teks asli.',
    duration: '10 menit',
    result: 'Teks menjadi kemampuan bicara milik Anda',
  },
];

export const SPACED_SCHEDULE: SpacedScheduleRow[] = [
  { day: 'H1', label: 'Hari 1', stage: 'Tahap 1 dan 2', note: 'Pahami dan shadowing; jangan buru-buru' },
  { day: 'H2', label: 'Hari 2', stage: 'Tahap 2 dan 3', note: 'Ulang shadowing, lanjut cloze' },
  { day: 'H4', label: 'Hari 4', stage: 'Tahap 4', note: 'Ucapkan dari kata kunci' },
  { day: 'H7', label: 'Hari 7', stage: 'Tahap 5', note: 'Indonesia ke Mandarin' },
  { day: 'H14', label: 'Hari 14', stage: 'Tahap 6', note: 'Rekam dari ingatan dan variasikan' },
  { day: 'H30', label: 'Hari 30', stage: 'Ulang cepat 1x', note: 'Cukup 3 menit; mengunci ingatan jangka panjang' },
];

export const LEARNING_PHASES: LearningPhase[] = [
  { phase: 'Fase 1 (Minggu 1–2)', texts: 'Teks 2.1, 2.2, 3.1, 3.2', focus: 'Kerangka laporan dasar dan angka' },
  { phase: 'Fase 2 (Minggu 3–10)', texts: 'Teks umum tiap sistem (4.1 sampai 10.2)', focus: 'Gambaran tiap sistem besar' },
  { phase: 'Fase 3 (Minggu 11–30)', texts: 'Teks subsistem (4A–9F), Lab (Bab 11), Pengadaan & Keuangan (Bab 12)', focus: 'Kedalaman per subsistem (1 teks per 2–3 hari)' },
  { phase: 'Fase 4 (Minggu 31–36)', texts: 'Teks Master 14.1–14.3 dan campuran', focus: 'Laporan harian lengkap & rekaman evaluasi' },
];

export const DAILY_ROUTINE_40: { minutes: string; activity: string; how: string }[] = [
  { minutes: '10 mnt', activity: 'Review kosakata', how: 'Flashcard: Hanzi di depan, pinyin dan arti di belakang. Ucapkan keras.' },
  { minutes: '10 mnt', activity: 'Shadowing', how: 'Ambil satu dialog dari modul, tirukan 5 kali dengan nada dan ritme.' },
  { minutes: '10 mnt', activity: 'Monolog', how: 'Laporkan kondisi pabrik hari ini 1 menit (templat Bab 10.3), rekam.' },
  { minutes: '10 mnt', activity: 'Input nyata', how: 'Baca satu laporan harian, papan nama alat, atau pesan grup kerja Mandarin; catat 3 kata baru.' },
];

export const WEEKLY_PLAN_12: WeeklyPlanRow[] = [
  { week: 1, focus: 'Bab 1: Nada dan pelafalan', target: 'Membaca 50 kosakata dengan nada benar' },
  { week: 2, focus: 'Bab 2: Pola kalimat rapat', target: 'Memakai 10 pola kalimat dalam 10 situasi' },
  { week: 3, focus: 'Bab 3: Gambaran PLTU dan angka', target: 'Menjelaskan alur PLTU 30 detik tanpa teks, membaca 20 angka teknis' },
  { week: 4, focus: 'Bab 4: Coal handling', target: 'Melaporkan kondisi coal handling 1 menit' },
  { week: 5, focus: 'Bab 5: Water treatment', target: 'Menjelaskan RO dan demin; laporan kualitas air' },
  { week: 6, focus: 'Bab 6: Boiler', target: 'Laporan gangguan boiler: apa, di mana, kapan, dampak, tindakan, rencana' },
  { week: 7, focus: 'Bab 7: Turbine', target: 'Menjelaskan vakum, oli, getaran' },
  { week: 8, focus: 'Bab 8: Generator dan listrik', target: 'Menjelaskan proteksi dan prosedur LOTO' },
  { week: 9, focus: 'Bab 9: Alat berat', target: 'Koordinasi alat dan penugasan' },
  { week: 10, focus: 'Bab 10: Rapat harian', target: 'Laporan 60 detik penuh tiap hari' },
  { week: 11, focus: 'Simulasi rapat', target: 'Berlatih dengan teman atau rekaman, 15 menit per sesi' },
  { week: 12, focus: 'Evaluasi', target: 'Rekam monolog 3 menit, bandingkan dengan rekaman minggu 1' },
];

export const RUBRIC_WEEKS = [2, 4, 6, 8, 10, 12];

export const RUBRIC_ASPECTS: RubricAspect[] = [
  { id: 'nada', label: 'Nada', question: 'Apakah lawan bicara mudah memahami nada saya?' },
  { id: 'kelancaran', label: 'Kelancaran', question: 'Berapa kali saya berhenti lebih dari 3 detik dalam 1 menit?' },
  { id: 'kosakata', label: 'Kosakata teknis', question: 'Apakah saya menyebut peralatan tanpa membuka catatan?' },
  { id: 'tatabahasa', label: 'Tata bahasa', question: 'Apakah susunan kalimat saya benar (waktu, tempat, kata kerja)?' },
  { id: 'klarifikasi', label: 'Klarifikasi', question: 'Apakah saya berani meminta pengulangan dengan sopan?' },
  { id: 'terjemahan', label: 'Penerjemahan', question: 'Apakah angka dan satuan saya akurat?' },
];

export const PLTU_CHAPTERS: PltuChapter[] = [
  {
    number: 0,
    code: 'Metode',
    title: 'Panduan Metode: Belajar dari Teks, Bukan dari Kata',
    titleZh: '语境学习法',
    titlePy: 'yǔjìng xuéxí fǎ',
    summaryShort: '4 prinsip, siklus 6 tahap, dan jadwal pengulangan berjarak H1–H30.',
    whyImportant:
      'Menghafal kata satu per satu cepat terlupa dan jarang terpakai saat bicara. Satu teks laporan yang diulang berkali-kali menanamkan puluhan kata sekaligus lengkap dengan tata bahasa, nada, dan alur berpikir laporan.',
    objectives: [
      'Memahami alasan belajar dengan teks utuh lebih efektif daripada kata lepas.',
      'Menjalankan siklus 6 tahap pada setiap teks.',
      'Menjadwalkan pengulangan berjarak (H1, H2, H4, H7, H14, H30).',
      'Memakai mode latihan (Cloze, Kata Kunci, Indonesia → Mandarin) dan pelacak kemajuan.',
    ],
    keyTerms: [
      { hanzi: '语境学习法', pinyin: 'yǔjìng xuéxí fǎ', indo: 'Metode belajar dalam konteks' },
      { hanzi: '词块', pinyin: 'cíkuài', indo: 'Blok kalimat' },
      { hanzi: '跟读', pinyin: 'gēndú', indo: 'Shadowing' },
    ],
    highlights: [
      'Rutinitas 30 menit/hari: 10 mnt teks baru (tahap 1–2), 10 mnt pengulangan jatuh tempo, 10 mnt rekam/latihan bersama rekan.',
      'Jalur cepat: jika waktu terbatas, kuasai teks umum (Fase 2) + 8–10 subsistem paling dekat dengan area kerja Anda, lalu Teks Master.',
      'Aturan praktis: jika macet di satu kalimat, lihat kata kuncinya saja, lanjutkan, lalu ulangi kalimat itu 3 kali.',
    ],
    conceptChecks: [
      {
        id: 'M.1',
        question: 'Mengapa teks utuh lebih efektif daripada daftar kata?',
        answer: 'Karena kata diingat bersama konteks, tata bahasa, dan alur; jadi lebih mudah diambil kembali saat bicara.',
      },
      {
        id: 'M.2',
        question: 'Pada hari ke berapa Anda melakukan tahap 4 (kata kunci)?',
        answer: 'Hari 4 (H4).',
      },
    ],
    reviewQuestions: [
      { q: 'Sebutkan enam tahap siklus belajar teks.', a: 'Pahami, shadowing, cloze, kata kunci, Indonesia ke Mandarin, rekam dan variasi.' },
      { q: 'Apa tujuan tahap 6?', a: 'Menjadikan teks kemampuan bicara milik sendiri lewat variasi angka dan nama alat.' },
      { q: 'Mengapa pengulangan berjarak lebih efektif?', a: 'Karena mengulang tepat sebelum lupa memperkuat ingatan jangka panjang.' },
    ],
    speakingTasks: [
      'Pilih Teks 2.1 dan jalankan tahap 1 dan 2 hari ini.',
      'Atur pengingat harian untuk pengulangan hari 2, 4, 7, 14, dan 30.',
      'Rekam suara Anda pada tahap 6 dan simpan untuk perbandingan.',
    ],
    textIds: [],
    pdfPage: 9,
  },
  {
    number: 1,
    code: 'Bab 1',
    title: 'Pelafalan, Nada, dan Kelancaran Speaking',
    titleZh: '发音与流利表达',
    titlePy: 'fāyīn yǔ liúlì biǎodá',
    summaryShort: '4 nada, tone sandhi 不/一/nada 3, bunyi sulit, dan teknik kelancaran.',
    whyImportant:
      'Di rapat harian, satu nada yang keliru dapat mengubah arti sebuah laporan: 锅炉 guōlú (boiler) dan 过滤 guòlǜ (menyaring) hanya dibedakan oleh nada dan satu vokal. Bab ini membangun fondasi suara dan ritme agar semua kosakata teknis terdengar jelas.',
    objectives: [
      'Mengucapkan empat nada dan nada netral dengan benar pada kosakata teknis.',
      'Menerapkan aturan perubahan nada untuk 不 bù, 一 yī, dan dua nada 3 berurutan.',
      'Membedakan bunyi sulit untuk penutur Indonesia: zh/ch/sh/r, z/c/s, j/q/x, ü, dan e.',
      'Memakai kata pengisi dan blok kalimat untuk mengurangi jeda saat berbicara.',
      'Menjelaskan istilah yang terlupa dengan teknik circumlocution.',
    ],
    keyTerms: [
      { hanzi: '声调', pinyin: 'shēngdiào', indo: 'Nada' },
      { hanzi: '轻声', pinyin: 'qīngshēng', indo: 'Nada netral' },
      { hanzi: '变调', pinyin: 'biàndiào', indo: 'Perubahan nada' },
      { hanzi: '卷舌', pinyin: 'juǎnshé', indo: 'Retrofleks' },
      { hanzi: '词块', pinyin: 'cíkuài', indo: 'Blok kalimat' },
      { hanzi: '跟读', pinyin: 'gēndú', indo: 'Shadowing' },
    ],
    highlights: [
      'Dua nada 3 berurutan: nada pertama dibaca nada 2 (管理 guǎnlǐ → guánlǐ; 保养 bǎoyǎng → báoyǎng).',
      '不 sebelum nada 4 menjadi bú (不是 bú shì, 不对 bú duì); sebelum nada lain tetap bù (不行 bù xíng).',
      '一 sebelum nada 4 menjadi yí (一样 yíyàng); sebelum nada 1,2,3 menjadi yì (一台 yì tái); nomor unit tetap yī (1号机).',
      'Tiga karakter qi: 汽 (uap), 气 (gas/udara), 器 (alat). Selalu cek konteks.',
    ],
    conceptChecks: [
      { id: '1.1', question: 'Tuliskan pinyin 锅炉 dan 过滤 lengkap dengan nada.', answer: 'guōlú dan guòlǜ.' },
      { id: '1.2', question: 'Mengapa 汽轮机 dan 变压器 sama-sama memuat bunyi qì?', answer: 'Karena 汽 (uap) dan 器 (alat) berbunyi sama: qì. Yang membedakan hanya karakternya.' },
      { id: '1.3', question: 'Bagaimana 不 dibaca pada 不够, 不行, dan 不是?', answer: 'bú gòu, bù xíng, bú shì.' },
      { id: '1.4', question: 'Bagaimana 一 dibaca pada 一台, 一样, dan 1 号机?', answer: 'yì tái, yíyàng; nomor unit tetap yī hào jī.' },
    ],
    reviewQuestions: [
      { q: 'Baca dan tulis pinyin: 锅炉, 过滤, 蒸汽, 增加, 检修, 温度, 压力, 变压器.', a: 'guōlú, guòlǜ, zhēngqì, zēngjiā, jiǎnxiū, wēndù, yālì, biànyāqì.' },
      { q: 'Tulis pinyin dengan perubahan nada benar: 不对, 不行, 一样, 一台, 你好, 保养.', a: 'bú duì, bù xíng, yíyàng, yì tái, ní hǎo, báoyǎng.' },
      { q: 'Sebutkan tiga bunyi retrofleks (lidah melengkung).', a: 'zh, ch, sh (dan r).' },
      { q: 'Mengapa 1 号机 dibaca yī hào jī dan bukan yí hào jī?', a: 'Dalam nomor urut atau nomor unit, 一 tetap yī.' },
      { q: 'Apa fungsi kata pengisi seperti 嗯, 对, 好的 dalam rapat?', a: 'Mengisi jeda, menandakan Anda menyimak, dan memberi waktu berpikir tanpa hening.' },
      { q: 'Sebutkan dua teknik harian untuk meningkatkan kelancaran.', a: 'Shadowing dan merekam diri lalu membandingkan.' },
      { q: 'Apa yang dilakukan jika lupa istilah Mandarin saat bicara?', a: 'Gunakan circumlocution: jelaskan fungsinya, mis. 那个就是用来……的设备。' },
    ],
    speakingTasks: [
      'Buat tiga kalimat sendiri yang memuat 嗯, 对, dan 好的 lalu rekam.',
      'Rekam bacaan 20 kosakata teknis dari Bab 3–5 dan periksa nada satu per satu.',
      'Shadowing satu dialog dari Bab 2 selama 10 menit setiap hari selama seminggu.',
    ],
    textIds: [],
    pdfPage: 16,
    noteBox: {
      kind: 'nada',
      title: 'Perhatian Nada: 汽 / 气 / 器',
      body: 'Saat chat kerja tanpa nada, 汽 / 气 / 器 tampak sama. Jika ragu, konfirmasi: 是蒸汽的汽吗？(Shì zhēngqì de qì ma?)',
    },
  },
  {
    number: 2,
    code: 'Bab 2',
    title: 'Pola Kalimat Rapat dan Tata Bahasa Laporan',
    titleZh: '会议句型与报告语法',
    titlePy: 'huìyì jùxíng yǔ bàogào yǔfǎ',
    summaryShort: 'Kerangka laporan status & masalah 6-bagian, klarifikasi sopan, dan 15 pola tata bahasa.',
    whyImportant:
      'Setiap laporan di rapat harian memakai kerangka kalimat yang sama. Setelah menguasai kerangka ini, Anda tinggal mengganti nama peralatan dan angka. Bab ini adalah "mesin kalimat" yang dipakai di semua bab berikutnya.',
    objectives: [
      'Membuka, menjalankan, dan menutup rapat dengan kalimat standar.',
      'Melaporkan status dan masalah dengan struktur apa–di mana–sejak kapan–dampak–tindakan–rencana.',
      'Meminta, menugaskan, dan mengonfirmasi dengan sopan kepada atasan.',
      'Mengklarifikasi saat tidak paham dan menunda jawaban secara profesional.',
      'Memakai 15 pola tata bahasa inti untuk laporan teknis.',
    ],
    keyTerms: [
      { hanzi: '汇报', pinyin: 'huìbào', indo: 'Melapor' },
      { hanzi: '状态', pinyin: 'zhuàngtài', indo: 'Status' },
      { hanzi: '故障', pinyin: 'gùzhàng', indo: 'Gangguan' },
      { hanzi: '确认', pinyin: 'quèrèn', indo: 'Konfirmasi' },
      { hanzi: '翻译', pinyin: 'fānyì', indo: 'Menerjemahkan' },
      { hanzi: '句型', pinyin: 'jùxíng', indo: 'Pola kalimat' },
    ],
    highlights: [
      'Struktur laporan masalah: Apa → di mana → sejak kapan → dampak → tindakan → rencana.',
      'Pola status inti: 目前……正常, 正在……, 已经……了, 还没(有)……, 计划……',
      'Klarifikasi profesional: 不好意思，能再说一遍吗？dan 您的意思是……对吗？',
      'Pola 把 (bǎ) sangat sering dalam instruksi kerja: 把阀门关上 (tutup katupnya).',
    ],
    conceptChecks: [
      { id: '2.1', question: 'Susun urutan benar: 已经安排检修 / 二号泵振动偏大 / 对负荷没有影响。', answer: '二号泵振动偏大，对负荷没有影响，已经安排检修。' },
      { id: '2.2', question: 'Apa bedanya 正在 dan 已经……了?', answer: '正在 = sedang berlangsung; 已经……了 = sudah selesai atau sudah terjadi.' },
    ],
    reviewQuestions: [
      { q: 'Terjemahkan: "Saat ini Unit 2 sedang dalam perawatan."', a: '目前二号机正在检修。(Mùqián èr hào jī zhèngzài jiǎnxiū.)' },
      { q: 'Terjemahkan: "Suku cadang belum tiba, diperkirakan besok sore."', a: '备件还没到，预计明天下午到。(Bèijiàn hái méi dào, yùjì míngtiān xiàwǔ dào.)' },
      { q: 'Terjemahkan: "Maaf, bisa diulang sekali lagi?"', a: '不好意思，能再说一遍吗？(Bù hǎoyìsi, néng zài shuō yí biàn ma?)' },
      { q: 'Terjemahkan: "Karena tekanan terlalu rendah, unit trip."', a: '因为压力太低，所以机组跳机了。(Yīnwèi yālì tài dī, suǒyǐ jīzǔ tiàojī le.)' },
      { q: 'Terjemahkan: "Tolong segera tutup katupnya."', a: '请尽快把阀门关上。(Qǐng jǐnkuài bǎ fámén guānshàng.)' },
      { q: 'Apa perbedaan 不 dan 没 dalam melaporkan sesuatu yang sudah terjadi?', a: '没 untuk perbuatan yang belum/tidak terjadi di masa lampau (没启动); 不 untuk kebiasaan atau kehendak.' },
    ],
    speakingTasks: [
      'Laporkan satu masalah fiktif (mis. getaran pompa) dengan struktur apa–di mana–sejak kapan–dampak–tindakan–rencana (30 detik).',
      'Latih lima kalimat klarifikasi bersama rekan yang bicara cepat.',
      'Shadowing Dialog 2.9 sebanyak tiga kali dengan kecepatan natural.',
    ],
    refresher: [
      { q: 'Ucapkan nada yang benar: 不对, 一样, 你好.', a: 'bú duì, yíyàng, ní hǎo.' },
      { q: 'Tulis pinyin 锅炉 dan 过滤 dan perbedaannya.', a: 'guōlú (boiler) dan guòlǜ (menyaring); beda nada dan vokal ü.' },
    ],
    textIds: ['2.1', '2.2'],
    pdfPage: 21,
  },
  {
    number: 3,
    code: 'Bab 3',
    title: 'Gambaran Umum PLTU, Angka, dan Satuan',
    titleZh: '电厂概述、数字与单位',
    titlePy: 'diànchǎng gàishù, shùzì yǔ dānwèi',
    summaryShort: 'Alur PLTU 30 detik, organisasi shift, angka/desimal/persen, 二 vs 两, dan satuan teknis.',
    whyImportant:
      'Sebelum membahas tiap sistem, Anda perlu peta besar dari batubara menjadi listrik. Bab ini juga melatih titik rawan penerjemah: angka dan satuan. Satu angka salah dapat berarti keputusan operasi yang salah.',
    objectives: [
      'Menjelaskan alur PLTU dari batubara sampai listrik dalam 30 detik tanpa teks.',
      'Menyebut departemen, jabatan, dan istilah shift di pembangkit.',
      'Membaca angka, desimal, persen, tekanan, suhu, daya, dan satuan teknis dengan tepat.',
      'Menyebut jam, tanggal, dan perubahan angka dalam laporan.',
    ],
    keyTerms: [
      { hanzi: '机组', pinyin: 'jīzǔ', indo: 'Unit pembangkit' },
      { hanzi: '负荷', pinyin: 'fùhè', indo: 'Beban' },
      { hanzi: '并网', pinyin: 'bìngwǎng', indo: 'Sinkron ke jaringan' },
      { hanzi: '跳机', pinyin: 'tiàojī', indo: 'Unit trip' },
      { hanzi: '检修', pinyin: 'jiǎnxiū', indo: 'Perawatan, perbaikan' },
      { hanzi: '交接班', pinyin: 'jiāojiēbān', indo: 'Serah terima shift' },
      { hanzi: '兆瓦', pinyin: 'zhàowǎ', indo: 'Megawatt (MW)' },
    ],
    highlights: [
      'Dua siklus PLTU: jalur batubara–uap–listrik dan jalur air–uap yang bertemu di boiler & turbin.',
      'Aturan 二 vs 两: pakai 两 untuk jumlah di depan satuan/kata bantu bilangan (两台, 两万); pakai 二 untuk urutan, nomor unit, desimal (二号机, 二点五).',
      'Saat menerjemahkan angka penting, tulis segera dan ulangi ke pembicara untuk konfirmasi.',
    ],
    conceptChecks: [
      { id: '3.1', question: 'Sebutkan urutan lima peralatan utama dari batubara sampai listrik.', answer: 'Coal handling (输煤系统), coal feeder (给煤机), boiler (锅炉), turbin (汽轮机), generator (发电机).' },
      { id: '3.2', question: 'Apa fungsi 凝汽器 dalam siklus air-uap?', answer: 'Mengembunkan uap bekas turbin menjadi air kondensat agar dipakai kembali.' },
      { id: '3.3', question: 'Bagaimana membaca 16,7 MPa dan 85%?', answer: '十六点七兆帕 (shíliù diǎn qī zhàopà) dan 百分之八十五 (bǎi fēn zhī bāshíwǔ).' },
      { id: '3.4', question: 'Kapan memakai 两 dan kapan memakai 二?', answer: '两 untuk jumlah di depan kata bantu bilangan (两台); 二 untuk urutan, nomor unit, desimal (二号机, 二点五).' },
    ],
    reviewQuestions: [
      { q: 'Ucapkan: 16,7 MPa, 540°C, 660 MW, 85%, 3.000 rpm, 2.500 ton, 125 m³.', a: '十六点七兆帕；五百四十摄氏度；六百六十兆瓦；百分之八十五；每分钟三千转；两千五百吨；一百二十五立方米。' },
      { q: 'Terjemahkan: "Beban Unit 2 turun dari 330 MW ke 280 MW karena kualitas batubara menurun."', a: '因为煤质下降，二号机负荷从三百三十兆瓦降到二百八十兆瓦。' },
      { q: 'Terjemahkan: 非计划停运的原因还在调查，预计后天恢复并网。', a: 'Penyebab forced outage masih diselidiki, diperkirakan lusa unit kembali sinkron ke jaringan.' },
      { q: 'Apa arti 值长, 巡检, dan 交接班?', a: 'Shift supervisor, patroli inspeksi, serah terima shift.' },
      { q: 'Bagaimana mengatakan "pukul 08.55"?', a: '差五分九点 (chà wǔ fēn jiǔ diǎn).' },
      { q: 'Sebutkan tiga kata perubahan angka.', a: '上升 (naik), 下降 (turun), 波动 (berfluktuasi).' },
    ],
    speakingTasks: [
      'Ucapkan 20 angka teknis acak lalu periksa bersama rekan.',
      'Rekam penjelasan 30 detik tentang alur PLTU tanpa melihat teks.',
      'Praktikkan dialog serah terima shift bergantian sebagai shift pagi dan sore.',
    ],
    refresher: [
      { q: 'Terjemahkan: "Bisa diulang sekali lagi?"', a: '能再说一遍吗？' },
      { q: 'Bagaimana 不 dibaca pada 不是?', a: 'bú shì.' },
    ],
    textIds: ['3.1', '3.2'],
    pdfPage: 30,
  },
  {
    number: 4,
    code: 'Bab 4',
    title: 'Coal Handling System',
    titleZh: '输煤系统',
    titlePy: 'shūméi xìtǒng',
    summaryShort: '3 teks inti + 7 subsistem (4A–4G): jetty, belt, crusher, coal yard, sampling, bunker, debu.',
    whyImportant:
      'Coal handling adalah "urat nadi" PLTU: jika batubara tidak sampai ke bunker, unit tidak dapat beroperasi. Laporan fuel selalu menjadi topik pertama rapat pagi.',
    objectives: [
      'Menyebut peralatan utama coal handling dari unloading sampai bunker.',
      'Membahas kualitas batubara: nilai kalori, kadar air, abu, dan sulfur.',
      'Melaporkan masalah belt, crusher, dan chute dengan pola 结果补语 (V + 好/完/住).',
      'Berkoordinasi dengan bagian fuel dan perawatan tentang suplai batubara.',
    ],
    keyTerms: [
      { hanzi: '输煤系统', pinyin: 'shūméi xìtǒng', indo: 'Sistem coal handling' },
      { hanzi: '皮带输送机', pinyin: 'pídài shūsòngjī', indo: 'Belt conveyor' },
      { hanzi: '碎煤机', pinyin: 'suìméijī', indo: 'Crusher' },
      { hanzi: '煤质', pinyin: 'méizhì', indo: 'Kualitas batubara' },
      { hanzi: '跑偏', pinyin: 'pǎopiān', indo: 'Belt mistracking' },
      { hanzi: '堵煤', pinyin: 'dǔméi', indo: 'Chute tersumbat' },
      { hanzi: '原煤仓', pinyin: 'yuánméicāng', indo: 'Coal bunker' },
    ],
    highlights: [
      '7 subsistem: 4A Unloading & Jetty, 4B Belt Conveyor, 4C Crusher & Screen, 4D Stockyard, 4E Magnetic Separator/Sampling/Weighing, 4F Bunker & Distribusi, 4G Dust Suppression & Fire Protection.',
      'Pelengkap hasil: 换好了 (sudah selesai diganti), 修完了 (selesai diperbaiki), 查清楚了 (sudah dicek tuntas), 吸住 (tertarik tertahan).',
      'Selalu laporkan dampak ke suplai bunker dan perkiraan waktu selesai.',
    ],
    conceptChecks: [
      { id: '4.1', question: 'Sebutkan urutan peralatan dari unloading sampai bunker.', answer: 'Unloading, belt conveyor, screen, crusher, magnetic separator, belt scale, coal yard, belt ke bunker, bunker.' },
      { id: '4.2', question: 'Apa arti 入厂煤 dan 入炉煤?', answer: '入厂煤 = batubara yang tiba di pabrik; 入炉煤 = batubara yang masuk boiler.' },
    ],
    reviewQuestions: [
      { q: 'Terjemahkan: "Belt 2 mistracking karena roller macet, sudah diganti."', a: '二号皮带因为托辊卡住跑偏了，已经换好了。' },
      { q: 'Terjemahkan: "Kadar air batubara tinggi sehingga chute sering tersumbat."', a: '因为煤的水分高，所以落煤管经常堵煤。' },
      { q: 'Terjemahkan: 煤仓料位低，请尽快联系燃料部上煤。', a: 'Level bunker rendah, tolong segera hubungi bagian fuel untuk suplai batubara.' },
      { q: 'Sebutkan tiga masalah umum belt conveyor.', a: '跑偏 (mistracking), 打滑 (slip), 撕裂 (robek), juga 堵煤 (chute tersumbat).' },
      { q: 'Bagaimana mengatakan "stok cukup untuk 10 hari"?', a: '库存够烧十天。(Kùcún gòu shāo shí tiān.)' },
    ],
    speakingTasks: [
      'Laporkan kondisi coal handling selama 1 menit: stok, kualitas, masalah, rencana.',
      'Role-play: manajer menanyakan kenapa suplai berkurang; jelaskan penyebab dan solusi.',
      'Substitution drill: ganti nama alat (皮带, 托辊, 碎煤机, 落煤管) pada kalimat kunci 4.3 no. 3 & 4.',
    ],
    refresher: [
      { q: 'Ucapkan 16,7 MPa dan 85% dalam Mandarin.', a: '十六点七兆帕；百分之八十五。' },
      { q: 'Apa fungsi 把 dalam instruksi kerja?', a: 'Menaruh objek di depan kata kerja untuk menyatakan penanganan objek (mis. 把阀门关上).' },
    ],
    textIds: ['4.1', '4.2', '4.3', '4A', '4B', '4C', '4D', '4E', '4F', '4G'],
    subsystemCodes: ['4A', '4B', '4C', '4D', '4E', '4F', '4G'],
    pdfPage: 41,
  },
  {
    number: 5,
    code: 'Bab 5',
    title: 'Water Treatment Plant',
    titleZh: '水处理系统',
    titlePy: 'shuǐchǔlǐ xìtǒng',
    summaryShort: '3 teks inti + 9 subsistem (5A–5I): raw water, UF/RO, demin, polishing, cooling, dosing, limbah.',
    whyImportant:
      'Boiler hanya boleh diisi air demin yang sangat murni. Air yang kurang baik menyebabkan scaling dan korosi yang merusak tube dan turbin.',
    objectives: [
      'Menjelaskan alur pengolahan air dari raw water sampai air demin.',
      'Menyebut parameter kualitas air dan bahan kimia yang dipakai.',
      'Melaporkan masalah RO, resin, dan dosing dengan angka, satuan, dan batas standar.',
      'Memakai pola 用来, 通过, 符合/不符合, dan 防止.',
    ],
    keyTerms: [
      { hanzi: '原水', pinyin: 'yuánshuǐ', indo: 'Raw water' },
      { hanzi: '反渗透', pinyin: 'fǎnshèntòu', indo: 'Reverse osmosis (RO)' },
      { hanzi: '除盐水', pinyin: 'chúyánshuǐ', indo: 'Air demin' },
      { hanzi: '电导率', pinyin: 'diàndǎolǜ', indo: 'Konduktivitas' },
      { hanzi: '再生', pinyin: 'zàishēng', indo: 'Regenerasi' },
      { hanzi: '结垢', pinyin: 'jiégòu', indo: 'Scaling' },
      { hanzi: '混床', pinyin: 'hùnchuáng', indo: 'Mixed bed' },
    ],
    highlights: [
      '9 subsistem: 5A Raw Water, 5B Pre-Treatment, 5C UF & RO, 5D Demin Water, 5E Condensate Polishing, 5F Cooling Water, 5G Kimia Air-Uap & Dosing, 5H Wastewater Industri, 5I Limbah Batubara/Minyak/Domestik.',
      'Dalam laporan kimia, selalu sertakan tiga hal: angka, satuan, dan batas standar.',
    ],
    conceptChecks: [
      { id: '5.1', question: 'Sebutkan tiga bed pada ion exchange dan urutannya.', answer: '阳床 (kation), 阴床 (anion), 混床 (mixed bed).' },
      { id: '5.2', question: 'Mengapa air demin harus berkonduktivitas sangat rendah?', answer: 'Agar tidak menimbulkan scaling dan korosi pada boiler dan turbin.' },
    ],
    reviewQuestions: [
      { q: 'Terjemahkan: "Konduktivitas keluaran mixed bed 0,5 µS/cm, melebihi standar, perlu regenerasi."', a: '混床出水电导率是零点五微西门子每厘米，超标了，需要再生。' },
      { q: 'Terjemahkan: 加药泵故障，已经切换到备用泵。', a: 'Dosing pump bermasalah, sudah pindah ke pompa cadangan.' },
      { q: 'Apa arti 回收率 dan 脱盐率 pada RO?', a: 'Recovery rate (persentase air produk) dan rejection rate (persentase garam tertahan).' },
      { q: 'Bagaimana meminta tim kimia sampling tiap 2 jam?', a: '请化学部门每两个小时取一次样。' },
    ],
    speakingTasks: [
      'Jelaskan alur air demin dalam 45 detik tanpa melihat teks.',
      'Laporkan kondisi WTP hari ini dengan format angka, satuan, standar.',
    ],
    refresher: [
      { q: 'Terjemahkan: "Level bunker tinggal sepertiga."', a: '煤仓料位只有三分之一。' },
      { q: 'Bagaimana membaca 0,8 MPa?', a: '零点八兆帕 (líng diǎn bā zhàopà).' },
    ],
    textIds: ['5.1', '5.2', '5.3', '5A', '5B', '5C', '5D', '5E', '5F', '5G', '5H', '5I'],
    subsystemCodes: ['5A', '5B', '5C', '5D', '5E', '5F', '5G', '5H', '5I'],
    pdfPage: 63,
  },
  {
    number: 6,
    code: 'Bab 6',
    title: 'Boiler (CFB)',
    titleZh: '循环流化床锅炉',
    titlePy: 'xúnhuán liúhuàchuáng guōlú',
    summaryShort: '3 teks inti + 10 subsistem (6A–6J): prinsip CFB, feeder, limestone, BBM, fan, udara-gas, uap-air, FABA, start-up, lingkungan.',
    whyImportant:
      'Boiler adalah jantung PLTU dan sumber sebagian besar gangguan serius: tube leak, slagging, dan MFT. Pembangkit ini memakai boiler CFB dengan bed terfluidisasi.',
    objectives: [
      'Menjelaskan jalur air-uap dan jalur udara-gas di boiler.',
      'Menyebut komponen utama dan parameter operasi boiler.',
      'Melaporkan gangguan: slagging, tube leak, flame-out, dan MFT.',
      'Memakai pola 偏 + adj, 调大/调小, dan 控制在 untuk instruksi penyetelan.',
    ],
    keyTerms: [
      { hanzi: '锅炉', pinyin: 'guōlú', indo: 'Boiler' },
      { hanzi: '炉膛', pinyin: 'lútáng', indo: 'Furnace' },
      { hanzi: '水冷壁', pinyin: 'shuǐlěngbì', indo: 'Water wall' },
      { hanzi: '过热器', pinyin: 'guòrèqì', indo: 'Superheater' },
      { hanzi: '省煤器', pinyin: 'shěngméiqì', indo: 'Economizer' },
      { hanzi: '结焦', pinyin: 'jiéjiāo', indo: 'Slagging' },
      { hanzi: '爆管', pinyin: 'bàoguǎn', indo: 'Tube leak / pecah' },
      { hanzi: '主燃料跳闸', pinyin: 'zhǔ ránliào tiàozhá', indo: 'Master Fuel Trip (MFT)' },
    ],
    highlights: [
      '10 subsistem: 6A Prinsip CFB, 6B Coal Feeder, 6C Limestone, 6D Fuel Oil, 6E Fan, 6F Air & Flue Gas, 6G Steam & Water, 6H FABA, 6I Start-Up & Bed, 6J Lingkungan Boiler.',
      'Perhatian nada: 偏 (piān, nada 1) berbeda dari 便 (biàn). Latih 偏高, 偏低, 偏大.',
    ],
    conceptChecks: [
      { id: '6.1', question: 'Urutkan komponen air-uap: 汽包, 省煤器, 过热器, 水冷壁.', answer: '省煤器 → 汽包 → 水冷壁 → 过热器.' },
      { id: '6.2', question: 'Apa arti 四管泄漏?', answer: 'Kebocoran empat jenis tube boiler: water wall, superheater, reheater, economizer.' },
    ],
    reviewQuestions: [
      { q: 'Terjemahkan: "Suhu reheat steam 6 derajat di bawah desain, perlu disetel."', a: '再热蒸汽温度比设计值低六度，需要调整。' },
      { q: 'Terjemahkan: "Setelah purge selesai, boiler boleh dinyalakan."', a: '吹扫完成以后，锅炉可以点火。' },
      { q: 'Terjemahkan: 水冷壁泄漏，需要紧急停炉。', a: 'Water wall bocor, perlu menghentikan boiler secara darurat.' },
      { q: 'Apa arti MFT dan kapan terjadi?', a: 'Master Fuel Trip: menghentikan seluruh suplai bahan bakar saat kondisi berbahaya (mis. level drum sangat rendah atau flame-out).' },
      { q: 'Bagaimana mengatakan "O₂ terlalu rendah, tambah udara"?', a: '氧量太低了，把风量调大一点。' },
    ],
    speakingTasks: [
      'Rekam laporan boiler 1 menit: beban, tekanan, suhu, masalah, rencana.',
      'Latih 5 instruksi penyetelan memakai pola 把……调大/调小.',
    ],
    refresher: [
      { q: 'Terjemahkan: "Hasil sampling menunjukkan kualitas air lolos."', a: '取样结果显示水质合格。' },
      { q: 'Bagaimana mengucapkan 538°C?', a: '五百三十八摄氏度 (atau 五百三十八度).' },
    ],
    textIds: ['6.1', '6.2', '6.3', '6A', '6B', '6C', '6D', '6E', '6F', '6G', '6H', '6I', '6J'],
    subsystemCodes: ['6A', '6B', '6C', '6D', '6E', '6F', '6G', '6H', '6I', '6J'],
    pdfPage: 88,
  },
  {
    number: 7,
    code: 'Bab 7',
    title: 'Turbine',
    titleZh: '汽轮机',
    titlePy: 'qìlúnjī',
    summaryShort: '3 teks inti + 11 subsistem (7A–7K): main steam, body, lube/EH oil, kondensat, feedwater, deaerator, vakum, CWP, cooling, aux steam.',
    whyImportant:
      'Turbin berputar 3.000 rpm dan sangat sensitif terhadap tiga serangkai: 振动 (getaran), 瓦温 (suhu bearing), dan 真空 (vakum).',
    objectives: [
      'Menjelaskan aliran uap melalui silinder HP, IP, dan LP.',
      'Menyebut komponen turbin, sistem oli, kondensor, dan pemanas air umpan.',
      'Melaporkan getaran, suhu bearing, vakum, dan trip turbin.',
      'Memakai pola 当……时, 随着……越来越, 一旦……就, dan 越……越……',
    ],
    keyTerms: [
      { hanzi: '汽轮机', pinyin: 'qìlúnjī', indo: 'Turbin uap' },
      { hanzi: '凝汽器', pinyin: 'níngqìqì', indo: 'Kondensor' },
      { hanzi: '真空', pinyin: 'zhēnkōng', indo: 'Vakum' },
      { hanzi: '振动', pinyin: 'zhèndòng', indo: 'Getaran' },
      { hanzi: '轴承', pinyin: 'zhóuchéng', indo: 'Bearing' },
      { hanzi: '盘车', pinyin: 'pánchē', indo: 'Turning gear' },
      { hanzi: '冲转', pinyin: 'chōngzhuǎn', indo: 'Roll-off' },
    ],
    highlights: [
      '11 subsistem: 7A Main Steam & Bypass, 7B Turbine Body & Turning Gear, 7C Lube Oil, 7D EH Oil & DEH, 7E Condensate, 7F Feedwater & Heater, 7G Deaerator, 7H Vakum & Gland Steam, 7I CWP, 7J Closed/Open Cooling, 7K Aux Steam & Drain.',
      'Siapkan angka tiga serangkai turbin sebelum rapat: 振动, 瓦温, 真空.',
    ],
    conceptChecks: [
      { id: '7.1', question: 'Sebutkan tiga silinder turbin dalam urutan aliran uap.', answer: '高压缸 (HP), 中压缸 (IP), 低压缸 (LP).' },
      { id: '7.2', question: 'Apa fungsi 盘车 sebelum turbin dijalankan?', answer: 'Memutar rotor pelan agar rotor tidak melengkung akibat pemanasan atau pendinginan tidak merata.' },
    ],
    reviewQuestions: [
      { q: 'Terjemahkan: "Seiring naiknya suhu air pendingin, vakum makin turun sehingga beban harus dikurangi."', a: '随着循环水温度升高，真空越来越低，所以要减负荷。' },
      { q: 'Terjemahkan: "Pompa oli pelumas utama trip, pompa darurat langsung start."', a: '主润滑油泵跳了，事故油泵马上启动了。' },
      { q: 'Apa arti 惰走 dan mengapa waktunya dipantau?', a: 'Coast-down: waktu rotor berhenti setelah trip; lebih pendek dari normal menandakan gesekan atau masalah mekanik.' },
      { q: 'Apa fungsi 除氧器?', a: 'Menghilangkan oksigen terlarut dari air umpan agar tidak menimbulkan korosi.' },
    ],
    speakingTasks: [
      'Jelaskan siklus air-uap dari turbin ke kondensor sampai kembali ke boiler dalam 1 menit.',
      'Latih tiga kalimat memakai 随着……越来越……',
    ],
    refresher: [
      { q: 'Terjemahkan: "Level drum agak rendah, air umpan sudah ditambah."', a: '汽包水位偏低，已经加大给水。' },
      { q: 'Apa arti 跑偏?', a: 'Belt mistracking.' },
    ],
    textIds: ['7.1', '7.2', '7.3', '7A', '7B', '7C', '7D', '7E', '7F', '7G', '7H', '7I', '7J', '7K'],
    subsystemCodes: ['7A', '7B', '7C', '7D', '7E', '7F', '7G', '7H', '7I', '7J', '7K'],
    pdfPage: 115,
  },
  {
    number: 8,
    code: 'Bab 8',
    title: 'Generator dan Sistem Kelistrikan',
    titleZh: '发电机与电气',
    titlePy: 'fādiànjī yǔ diànqì',
    summaryShort: '3 teks inti + 7 subsistem (8A–8G): generator, eksitasi, trafo, switchyard, aux 6kV/400V, DC/UPS, proteksi & LOTO.',
    whyImportant:
      'Kesalahan di area kelistrikan dapat berakibat fatal. Karena itu istilah proteksi dan urutan keselamatan LOTO (停电 → 验电 → 挂接地线 → 上锁挂牌) wajib dikuasai dengan presisi.',
    objectives: [
      'Menjelaskan alur listrik dari generator sampai jaringan.',
      'Menyebut komponen generator, transformator, switchyard, dan proteksi.',
      'Melaporkan kondisi listrik dan gangguan proteksi.',
      'Menyampaikan prosedur keselamatan listrik (LOTO) tanpa boleh terbalik atau terlewat.',
    ],
    keyTerms: [
      { hanzi: '发电机', pinyin: 'fādiànjī', indo: 'Generator' },
      { hanzi: '励磁', pinyin: 'lìcí', indo: 'Eksitasi' },
      { hanzi: '变压器', pinyin: 'biànyāqì', indo: 'Transformator' },
      { hanzi: '断路器', pinyin: 'duànlùqì', indo: 'Circuit breaker' },
      { hanzi: '保护动作', pinyin: 'bǎohù dòngzuò', indo: 'Proteksi bekerja' },
      { hanzi: '验电', pinyin: 'yàndiàn', indo: 'Cek tegangan' },
      { hanzi: '上锁挂牌', pinyin: 'shàngsuǒ guàpái', indo: 'LOTO' },
    ],
    highlights: [
      '7 subsistem: 8A Generator & Pendinginan, 8B Excitation, 8C Main/Aux Trafo, 8D Switchyard, 8E Aux Power 6kV/400V, 8F Emergency/DC/UPS, 8G Proteksi & Sinkronisasi.',
      'Urutan LOTO wajib: 停电 → 验电 → 挂接地线 → 上锁挂牌.',
    ],
    conceptChecks: [
      { id: '8.1', question: 'Apa urutan listrik dari generator sampai jaringan?', answer: 'Generator, isolated phase bus, main transformer, switchyard, jaringan.' },
      { id: '8.2', question: 'Apa bedanya 断路器 dan 隔离开关?', answer: '断路器 memutus arus (termasuk arus gangguan); 隔离开关 hanya memisahkan secara visual tanpa beban.' },
    ],
    reviewQuestions: [
      { q: 'Terjemahkan: "Proteksi overcurrent bekerja, breaker pompa feed trip."', a: '过流保护动作了，给水泵开关跳闸。' },
      { q: 'Terjemahkan: 严禁在没有挂牌的设备上工作。', a: 'Dilarang keras bekerja pada peralatan yang tidak diberi tag.' },
      { q: 'Apa arti 有功功率 dan 无功功率?', a: 'Daya aktif (MW) dan daya reaktif (MVAr).' },
      { q: 'Bagaimana mengatakan "tanpa izin kerja dilarang bekerja"?', a: '没有工作票，不许工作。' },
    ],
    speakingTasks: [
      'Jelaskan prosedur LOTO dalam 4 kalimat memakai 先……再……最后……',
      'Rekam penjelasan alur listrik dari generator sampai jaringan dalam 45 detik.',
    ],
    refresher: [
      { q: 'Terjemahkan: "Tekanan oli turun, pompa cadangan auto start."', a: '润滑油压力低，备用油泵自动启动了。' },
      { q: 'Bagaimana mengucapkan 6 kV?', a: '六千伏 (liù qiān fú).' },
    ],
    textIds: ['8.1', '8.2', '8.3', '8A', '8B', '8C', '8D', '8E', '8F', '8G'],
    subsystemCodes: ['8A', '8B', '8C', '8D', '8E', '8F', '8G'],
    pdfPage: 143,
    noteBox: {
      kind: 'keselamatan',
      title: 'Peringatan Keselamatan LOTO',
      body: 'Urutan 停电 → 验电 → 挂接地线 → 上锁挂牌 tidak boleh dibalik atau dilewati. Terjemahkan lengkap tanpa meringkas.',
    },
  },
  {
    number: 9,
    code: 'Bab 9',
    title: 'Alat Berat dan Sistem Bantu',
    titleZh: '重型设备与辅助系统',
    titlePy: 'zhòngxíng shèbèi yǔ fǔzhù xìtǒng',
    summaryShort: '3 teks inti + 6 subsistem (9A–9F): alat berat coal/ash yard, crane, udara tekan, fire protection, DCS, CEMS & bahan kimia.',
    whyImportant:
      'Kerusakan satu excavator atau dump truck langsung berdampak pada suplai batubara dan pembuangan abu. Bab ini juga mencakup sistem bantu penting: udara tekan, pemadam, DCS, dan CEMS.',
    objectives: [
      'Menyebut jenis alat berat dan bagian utamanya.',
      'Membahas bahan bakar, pelumas, dan perawatan alat berat.',
      'Berkoordinasi mengenai penugasan alat dan perbaikan.',
      'Menyampaikan instruksi keselamatan lifting dan lalu lintas pabrik.',
    ],
    keyTerms: [
      { hanzi: '挖掘机', pinyin: 'wājuéjī', indo: 'Excavator' },
      { hanzi: '装载机', pinyin: 'zhuāngzàijī', indo: 'Wheel loader' },
      { hanzi: '自卸车', pinyin: 'zìxièchē', indo: 'Dump truck' },
      { hanzi: '吊车', pinyin: 'diàochē', indo: 'Crane' },
      { hanzi: '液压', pinyin: 'yèyā', indo: 'Hidrolik' },
      { hanzi: '保养', pinyin: 'bǎoyǎng', indo: 'Servis berkala' },
      { hanzi: '试吊', pinyin: 'shìdiào', indo: 'Uji angkat' },
    ],
    highlights: [
      '6 subsistem: 9A Coal/Ash Yard Equipment, 9B Crane/Hoist, 9C Compressed Air, 9D Fire Protection, 9E DCS & Instrumentasi, 9F CEMS & Bahan Kimia.',
      'Kata bantu bilangan wajib: 台 (mesin), 辆 (kendaraan), 套 (set), 条 (benda panjang), 个 (umum).',
    ],
    conceptChecks: [
      { id: '9.1', question: 'Sebutkan alat berat yang paling banyak dipakai di coal yard.', answer: '挖掘机 (excavator), 装载机 (loader), 推土机 (bulldozer), 自卸车 (dump truck).' },
      { id: '9.2', question: 'Apa arti 试吊 dan mengapa wajib sebelum lifting?', answer: 'Uji angkat sebentar untuk memastikan beban, tali, dan crane aman sebelum pengangkatan penuh.' },
    ],
    reviewQuestions: [
      { q: 'Terjemahkan: "Excavator 3 dalam perbaikan karena selang hidrolik bocor, perkiraan siap besok."', a: '三号挖掘机因为液压管漏油正在维修，预计明天可以用。' },
      { q: 'Terjemahkan: "Tolong kirim dua dump truck ke ash yard sekarang."', a: '请马上派两辆自卸车到灰场。' },
      { q: 'Apa arti 趟 dan bagaimana memakainya?', a: 'Rit (satu kali jalan); 拉了六十趟 = mengangkut 60 rit.' },
      { q: 'Apa arti 超载?', a: 'Overload (melebihi kapasitas angkat atau muat).' },
    ],
    speakingTasks: [
      'Laporkan kondisi alat berat hari ini: jumlah siap, rusak, perkiraan pulih.',
      'Jelaskan kepada operator crane aturan lifting dalam 5 kalimat.',
    ],
    refresher: [
      { q: 'Apa kata bantu bilangan untuk kendaraan?', a: '辆 (liàng).' },
      { q: 'Bagaimana mengucapkan 15 km/jam?', a: '每小时十五公里。' },
    ],
    textIds: ['9.1', '9.2', '9.3', '9A', '9B', '9C', '9D', '9E', '9F'],
    subsystemCodes: ['9A', '9B', '9C', '9D', '9E', '9F'],
    pdfPage: 164,
  },
  {
    number: 10,
    code: 'Bab 10',
    title: 'Meeting Harian, K3, dan Situasi Darurat',
    titleZh: '日常会议、安全与紧急情况',
    titlePy: 'rìcháng huìyì, ānquán yǔ jǐnjí qíngkuàng',
    summaryShort: 'Templat laporan 60 detik 7-bagian, etika rapat, APD, dan frasa darurat wajib.',
    whyImportant:
      'Bab ini menyatukan semua kosakata ke dalam situasi nyata: rapat harian, laporan 60 detik, diskusi dengan atasan, topik K3, dan reaksi saat darurat.',
    objectives: [
      'Menyusun dan menyampaikan laporan 60 detik dengan struktur tetap 7-bagian.',
      'Menggunakan bahasa sopan dan sapaan tepat kepada manajer Tiongkok.',
      'Menyampaikan keterlambatan, meminta keputusan, dan tidak setuju secara halus.',
      'Menyebut APD, istilah K3, dan frasa darurat dengan jelas.',
    ],
    keyTerms: [
      { hanzi: '汇报', pinyin: 'huìbào', indo: 'Melapor' },
      { hanzi: '进度', pinyin: 'jìndù', indo: 'Progres' },
      { hanzi: '责任人', pinyin: 'zérènrén', indo: 'PIC / penanggung jawab' },
      { hanzi: '跟进', pinyin: 'gēnjìn', indo: 'Menindaklanjuti' },
      { hanzi: '隐患', pinyin: 'yǐnhuàn', indo: 'Potensi bahaya' },
      { hanzi: '未遂事故', pinyin: 'wèisuì shìgù', indo: 'Near miss' },
      { hanzi: '疏散', pinyin: 'shūsàn', indo: 'Evakuasi' },
    ],
    highlights: [
      '7 bagian laporan 60 detik: Pembuka → Operasi → Masalah → Perawatan → Bantuan → Rencana → Penutup.',
      'Gunakan pelembut seperti 可能, 大概, 我觉得, 是不是 saat menyampaikan hal negatif.',
      'Saat darurat, kalimat harus pendek, keras, dan tegas (着火了！快停机！马上撤离！).',
    ],
    conceptChecks: [
      { id: '10.1', question: 'Sebutkan tujuh bagian laporan 60 detik.', answer: 'Pembuka, operasi, masalah, perawatan, bantuan, rencana, penutup.' },
      { id: '10.2', question: 'Apa fungsi kata pelembut seperti 可能 dan 是不是 dalam rapat?', answer: 'Menyampaikan hal negatif atau saran dengan sopan agar tidak terdengar menyalahkan.' },
    ],
    reviewQuestions: [
      { q: 'Terjemahkan: "Karena hujan deras, bongkar muat kapal tertunda dua hari, tetapi stok masih cukup 8 hari."', a: '因为下大雨，卸船推迟了两天，不过库存还够用八天。' },
      { q: 'Apa arti 未遂事故 dan mengapa penting dilaporkan?', a: 'Near miss: kejadian nyaris celaka; melaporkannya mencegah kecelakaan serupa.' },
      { q: 'Bagaimana menyampaikan ketidaksetujuan secara halus?', a: '我理解您的想法，不过现场可能有困难。' },
      { q: 'Sebutkan tiga jenis APD dalam Mandarin.', a: '安全帽 (helm), 安全鞋 (sepatu safety), 安全带 (harness), juga 护目镜, 耳塞, 口罩.' },
    ],
    speakingTasks: [
      'Susun dan rekam laporan 60 detik memakai templat 10.3 dengan kondisi pabrik hari ini.',
      'Simulasikan drill darurat: lapor, evakuasi, kumpul.',
    ],
    refresher: [
      { q: 'Jelaskan urutan LOTO.', a: '停电, 验电, 挂接地线, 上锁挂牌。' },
      { q: 'Terjemahkan: "Suhu bearing tinggi, aliran air oil cooler ditambah."', a: '瓦温偏高，已经加大冷油器冷却水。' },
    ],
    textIds: ['10.1', '10.2'],
    pdfPage: 184,
  },
  {
    number: 11,
    code: 'Bab 11',
    title: 'Laboratorium: Analisis Batubara, Air, dan Oli',
    titleZh: '化验室：煤、水、油分析',
    titlePy: 'huàyànshì: méi, shuǐ, yóu fēnxī',
    summaryShort: '3 teks inti + 5 subsistem (11A–11E): batubara, air, oli/BBM, abu/gas buang, kontrol mutu lab.',
    whyImportant:
      'Keputusan penting bergantung pada hasil lab: kualitas batubara menentukan penyetelan boiler dan harga kontrak, kimia air mencegah korosi, dan analisis oli mencegah kerusakan turbin dan trafo.',
    objectives: [
      'Menjelaskan alur kerja laboratorium dari sampling sampai laporan hasil.',
      'Membaca dan melaporkan hasil analisis batubara, air, dan oli dengan satuan tepat.',
      'Membandingkan hasil dengan standar atau batas kontrak dan melaporkan penyimpangan.',
      'Menjelaskan kontrol mutu laboratorium: duplikat, kalibrasi, dan catatan asli.',
    ],
    keyTerms: [
      { hanzi: '化验', pinyin: 'huàyàn', indo: 'Analisis lab' },
      { hanzi: '样品', pinyin: 'yàngpǐn', indo: 'Sampel' },
      { hanzi: '煤质分析', pinyin: 'méizhì fēnxī', indo: 'Analisis batubara' },
      { hanzi: '水质分析', pinyin: 'shuǐzhì fēnxī', indo: 'Analisis air' },
      { hanzi: '油质分析', pinyin: 'yóuzhì fēnxī', indo: 'Analisis oli' },
      { hanzi: '超标', pinyin: 'chāobiāo', indo: 'Melampaui batas' },
      { hanzi: '复测', pinyin: 'fùcè', indo: 'Pengujian ulang' },
    ],
    highlights: [
      '5 subsistem: 11A Analisis Batubara, 11B Analisis Air, 11C Analisis Oli & BBM, 11D Analisis Abu/Limestone/Gas Buang, 11E Kontrol Mutu & Manajemen Lab.',
      'Selalu sebut basis saat melaporkan batubara: 收到基 (AR), 空干基 (AD), 干燥基 (D), 干燥无灰基 (DAF).',
    ],
    conceptChecks: [
      { id: '11.1', question: 'Apa arti 超标 dan 复测?', answer: '超标 = melampaui standar; 复测 = pengujian ulang.' },
      { id: '11.2', question: 'Mengapa basis (收到基, 空干基) harus disebut saat melaporkan batubara?', answer: 'Karena nilai kalor dan kadar air berubah menurut basis perhitungannya.' },
    ],
    reviewQuestions: [
      { q: 'Terjemahkan: "Kadar air batubara 33%, dua poin di atas nilai kontrak."', a: '煤的水分是百分之三十三，比合同值高两个百分点。' },
      { q: 'Terjemahkan: "Konduktivitas air demin 0,12 µS/cm, silika 10 µg/L, lolos."', a: '除盐水电导率零点一二，二氧化硅十微克每升，合格。' },
      { q: 'Terjemahkan: 复测与初测结果一致。', a: 'Hasil uji ulang sama dengan hasil pertama.' },
      { q: 'Mengapa sampel duplikat (平行样) dibuat?', a: 'Untuk memeriksa keandalan hasil; selisih tidak boleh melewati batas.' },
    ],
    speakingTasks: [
      'Laporkan hasil lab hari ini selama 1 menit: jumlah sampel, hasil, penyimpangan, tindak lanjut.',
      'Latih membaca 10 angka dan satuan dari tabel 11.3.',
    ],
    refresher: [
      { q: 'Apa fungsi 主变油色谱?', a: 'Mendeteksi gas terlarut dalam oli trafo untuk mengetahui kondisi internal trafo.' },
      { q: 'Bagaimana membaca 0,2 µS/cm?', a: '零点二微西门子每厘米。' },
    ],
    textIds: ['11.1', '11.2', '11.3', '11A', '11B', '11C', '11D', '11E'],
    subsystemCodes: ['11A', '11B', '11C', '11D', '11E'],
    pdfPage: 195,
  },
  {
    number: 12,
    code: 'Bab 12',
    title: 'Pengadaan dan Keuangan',
    titleZh: '采购与财务',
    titlePy: 'cǎigòu yǔ cáiwù',
    summaryShort: '3 teks inti + 7 subsistem (12A–12G): PR, RFQ/tender, kontrak, impor, gudang, anggaran, biaya operasional.',
    whyImportant:
      'Pembangkit tidak dapat beroperasi tanpa suku cadang, bahan bakar, dan bahan kimia yang dibeli tepat waktu dan sesuai anggaran. Bab ini menyiapkan bahasa untuk rapat pengadaan dan keuangan.',
    objectives: [
      'Menjelaskan alur pengadaan 9-langkah dari PR sampai pembayaran.',
      'Membahas pemasok, penawaran, tender, kontrak, impor, bea cukai, dan stok gudang.',
      'Melaporkan anggaran, realisasi, kelebihan/penghematan, dan komponen biaya.',
      'Menggunakan pola persetujuan, perbandingan angka, dan persentase (同比/环比).',
    ],
    keyTerms: [
      { hanzi: '采购', pinyin: 'cǎigòu', indo: 'Pengadaan' },
      { hanzi: '请购单', pinyin: 'qǐnggòudān', indo: 'Purchase requisition (PR)' },
      { hanzi: '合同', pinyin: 'hétong', indo: 'Kontrak' },
      { hanzi: '预算', pinyin: 'yùsuàn', indo: 'Anggaran' },
      { hanzi: '超支', pinyin: 'chāozhī', indo: 'Melebihi anggaran' },
      { hanzi: '付款', pinyin: 'fùkuǎn', indo: 'Pembayaran' },
      { hanzi: '成本', pinyin: 'chéngběn', indo: 'Biaya' },
    ],
    highlights: [
      '7 subsistem: 12A PR & Spesifikasi, 12B RFQ/Tender/Evaluasi, 12C Kontrak & PO, 12D Logistik/Impor/Bea Cukai, 12E Gudang & Stok, 12F Anggaran, 12G Biaya & Keuangan.',
      'Tips budaya: selalu tanyakan 谁需要签字？(siapa tanda tangan?) dan 谁来盖章？(siapa memberi cap resmi?).',
    ],
    conceptChecks: [
      { id: '12.1', question: 'Apa arti 请购单 dan 比价表?', answer: '请购单 = formulir permintaan pembelian (PR); 比价表 = tabel perbandingan harga penawaran.' },
      { id: '12.2', question: 'Apa bedanya 同比 dan 环比?', answer: '同比 = dibanding periode sama tahun lalu; 环比 = dibanding periode sebelumnya (mis. bulan lalu).' },
    ],
    reviewQuestions: [
      { q: 'Terjemahkan: "Pembelian ini mendesak karena stok hanya satu set."', a: '这是紧急采购，因为库存只有一套。' },
      { q: 'Terjemahkan: "Biaya bulan ini 5% di atas anggaran."', a: '这个月成本比预算高百分之五。' },
      { q: 'Terjemahkan: "Pembayaran 30% di muka, 60% setelah barang diterima, 10% retensi."', a: '预付百分之三十，验收后付百分之六十，质保金百分之十。' },
      { q: 'Apa arti 超支 dan 节约?', a: 'Melebihi anggaran dan menghemat.' },
    ],
    speakingTasks: [
      'Laporkan PR mendesak selama 1 menit: barang, jumlah, alasan, anggaran, tanggal butuh.',
      'Laporkan selisih anggaran bulan ini: angka, persentase, penyebab, rencana pengendalian.',
    ],
    refresher: [
      { q: 'Terjemahkan: "Hasil uji ulang sama dengan hasil pertama."', a: '复测与初测结果一致。' },
      { q: 'Apa arti 超标?', a: 'Melampaui standar atau batas.' },
    ],
    textIds: ['12.1', '12.2', '12.3', '12A', '12B', '12C', '12D', '12E', '12F', '12G'],
    subsystemCodes: ['12A', '12B', '12C', '12D', '12E', '12F', '12G'],
    pdfPage: 212,
  },
  {
    number: 13,
    code: 'Bab 13',
    title: 'Program Latihan Speaking dan Teknik Penerjemahan',
    titleZh: '口语训练与翻译技巧',
    titlePy: 'kǒuyǔ xùnliàn yǔ fānyì jìqiǎo',
    summaryShort: 'Rutinitas 40 mnt, jadwal 12 minggu, 19 kosakata bahasa manajer, 12 jebakan terjemahan, & rubrik diri.',
    whyImportant:
      'Pengetahuan baru menjadi kemampuan bicara hanya lewat latihan terjadwal. Bab ini memberi rutinitas harian, teknik penerjemahan konsekutif (交替传译), daftar jebakan terjemahan, dan rubrik penilaian diri.',
    objectives: [
      'Menjalankan rutinitas latihan harian 40 menit dan jadwal 12 minggu.',
      'Memahami bahasa tersirat manajer (抓紧, 落实, 研究一下, dll.).',
      'Menerapkan 6 langkah penerjemahan konsekutif dengan akurat.',
      'Menilai kemajuan sendiri setiap 2 minggu dengan rubrik 1–5.',
    ],
    keyTerms: [
      { hanzi: '交替传译', pinyin: 'jiāotì chuányì', indo: 'Penerjemahan konsekutif' },
      { hanzi: '落实', pinyin: 'luòshí', indo: 'Merealisasikan, memastikan terlaksana' },
      { hanzi: '抓紧', pinyin: 'zhuājǐn', indo: 'Segera, jangan menunda' },
      { hanzi: '研究一下', pinyin: 'yánjiū yíxià', indo: 'Bahas / pertimbangkan dahulu' },
    ],
    highlights: [
      'Terjemahkan dalam orang pertama: jika manajer berkata 我要……, katakan "Saya ingin…", bukan "Beliau ingin…".',
      'Jika mendengar 尽快 atau 抓紧, tanyakan sopan: 请问最晚什么时候要？',
      'Buka tab Pustaka → Rubrik & 12 Minggu untuk mengisi skor penilaian diri Minggu 2–12.',
    ],
    conceptChecks: [
      { id: '13.1', question: 'Apa arti 研究一下 dalam rapat?', answer: 'Biasanya "kita bahas atau pertimbangkan dulu", bukan melakukan penelitian.' },
      { id: '13.2', question: 'Apa yang Anda tanyakan saat atasan berkata 尽快?', answer: '请问最晚什么时候要？' },
    ],
    reviewQuestions: [
      { q: 'Sebutkan empat aktivitas latihan harian 40 menit.', a: 'Review kosakata, shadowing, monolog, input nyata.' },
      { q: 'Apa arti 落实 dan 抓紧?', a: 'Memastikan terlaksana; segera, jangan menunda.' },
      { q: 'Mengapa penerjemah menerjemahkan dalam orang pertama?', a: 'Itu standar profesional; pembicara asli dianggap berbicara langsung kepada pendengar.' },
      { q: 'Apa arti 机组 dan mengapa sering salah terjemah?', a: 'Unit pembangkit lengkap, bukan sekadar "mesin".' },
      { q: 'Bagaimana meminta jeda saat menerjemahkan?', a: '不好意思，我先翻译一下。' },
    ],
    speakingTasks: [
      'Rekam monolog 3 menit dan bandingkan dengan rekaman minggu pertama.',
      'Lakukan simulasi rapat 15 menit bersama rekan: bergantian sebagai manajer dan penerjemah.',
    ],
    refresher: [
      { q: 'Jelaskan prosedur LOTO dalam Mandarin.', a: '先停电，再验电，最后挂接地线和挂牌。' },
      { q: 'Sebutkan struktur laporan masalah.', a: 'Apa, di mana, sejak kapan, dampak, tindakan, rencana.' },
    ],
    textIds: [],
    pdfPage: 233,
  },
  {
    number: 14,
    code: 'Bab 14',
    title: 'Teks Master: Laporan Harian Lengkap',
    titleZh: '综合报告范文',
    titlePy: 'zōnghé bàogào fànwén',
    summaryShort: '3 Teks Master (14.1–14.3): hari normal, hari bermasalah (trip+belt+RO), dan laporan mingguan.',
    whyImportant:
      'Teks Master adalah puncak latihan: laporan utuh yang menyatukan semua topik (operasi, batubara, air, boiler, turbin, listrik, alat berat, K3, rencana).',
    objectives: [
      'Membawakan laporan harian 60–90 detik dari ingatan tanpa membaca.',
      'Menyesuaikan teks dengan kondisi pabrik hari ini dengan mengganti angka dan nama alat.',
      'Berpindah lancar antara laporan normal, laporan bermasalah, dan laporan mingguan.',
    ],
    keyTerms: [
      { hanzi: '汇报', pinyin: 'huìbào', indo: 'Melapor' },
      { hanzi: '跟进', pinyin: 'gēnjìn', indo: 'Menindaklanjuti' },
      { hanzi: '批准', pinyin: 'pīzhǔn', indo: 'Menyetujui' },
      { hanzi: '非计划停运', pinyin: 'fēijìhuà tíngyùn', indo: 'Forced outage' },
      { hanzi: '完成率', pinyin: 'wánchénglǜ', indo: 'Persentase selesai' },
      { hanzi: '确保', pinyin: 'quèbǎo', indo: 'Memastikan' },
    ],
    highlights: [
      'Target waktu: Teks Master 1 & 2 = 60–90 detik; Teks Master 3 = 90–120 detik.',
      'Variasi wajib: ganti minimal 5 angka dan 3 nama alat sesuai kondisi pabrik nyata Anda.',
    ],
    conceptChecks: [],
    reviewQuestions: [
      { q: 'Sebutkan urutan isi laporan harian pada Teks Master 1.', a: 'Pembuka, kondisi unit, batubara, air, boiler & turbin, generator, alat berat, K3, rencana besok, penutup.' },
      { q: 'Pada Teks Master 2, bagaimana urutan penyampaian tiga masalah?', a: 'Jumlah masalah di awal, lalu satu per satu dengan penyebab, tindakan, perkiraan waktu; lalu koordinasi dan permintaan persetujuan.' },
      { q: 'Apa yang diganti saat melatih variasi?', a: 'Angka, nama unit atau alat, waktu perkiraan, dan penyebab.' },
    ],
    speakingTasks: [
      'Bawakan Teks Master 1 dari ingatan dan ukur waktunya (target 60–90 detik).',
      'Ganti 5 angka dan 3 nama alat pada Teks Master 2 sesuai kondisi pabrik.',
      'Latih Teks Master 3 di depan rekan Tiongkok dan minta satu koreksi.',
    ],
    textIds: ['14.1', '14.2', '14.3'],
    pdfPage: 240,
  },
];

export function getChapterByNumber(num: number): PltuChapter | undefined {
  return PLTU_CHAPTERS.find((c) => c.number === num);
}
