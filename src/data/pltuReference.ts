import {
  CommonMistakeItem,
  LampiranAItem,
  ManagerWordItem,
  PltuDialog,
  PltuFlow,
  PltuGrammarItem,
  PltuKeySentence,
  TranslationTrapItem,
} from '../types/curriculum';

// === BAB 1: Nada, Tone Sandhi, Pasangan Tertukar, Bunyi Sulit, Kata Pengisi ===
export const TONE_TABLE = [
  { tone: 'Nada 1 (¯)', contour: 'Tinggi dan datar', general: 'mā 妈', tech: '发电 fādiàn: fā = nada 1' },
  { tone: 'Nada 2 (ˊ)', contour: 'Naik, seperti bertanya "hah?"', general: 'má 麻', tech: '锅炉 guōlú: lú = nada 2' },
  { tone: 'Nada 3 (ˇ)', contour: 'Turun lalu sedikit naik', general: 'mǎ 马', tech: '水 shuǐ (air), 检修 jiǎnxiū' },
  { tone: 'Nada 4 (ˋ)', contour: 'Jatuh tegas', general: 'mà 骂', tech: '运行 yùnxíng (beroperasi)' },
  { tone: 'Netral', contour: 'Pendek dan ringan', general: 'ma 吗', tech: '师傅 shīfu, 东西 dōngxi' },
];

export const CONFUSED_PAIRS = [
  { aZh: '锅炉', aPy: 'guōlú', aId: 'boiler', bZh: '过滤', bPy: 'guòlǜ', bId: 'menyaring', note: 'Nada dan vokal ü berbeda; penting di bab boiler & WTP' },
  { aZh: '发电', aPy: 'fādiàn', aId: 'membangkitkan listrik', bZh: '法典', bPy: 'fǎdiǎn', bId: 'kitab hukum', note: 'Nada mengubah arti total' },
  { aZh: '温度', aPy: 'wēndù', aId: 'suhu', bZh: '问题', bPy: 'wèntí', bId: 'masalah', note: 'Awal mirip, nada dan akhiran berbeda' },
  { aZh: '压力', aPy: 'yālì', aId: 'tekanan', bZh: '动力', bPy: 'dònglì', bId: 'daya penggerak', note: 'Latih bunyi awal y- dan d-' },
  { aZh: '蒸汽', aPy: 'zhēngqì', aId: 'uap', bZh: '增加', bPy: 'zēngjiā', bId: 'menambah', note: 'zh- melawan z-' },
];

export const QI_TRIO = [
  { hanzi: '汽', pinyin: 'qì', indo: 'uap', example: '蒸汽 zhēngqì, 汽轮机 qìlúnjī' },
  { hanzi: '气', pinyin: 'qì', indo: 'gas atau udara', example: '空气 kōngqì, 烟气 yānqì' },
  { hanzi: '器', pinyin: 'qì', indo: 'alat', example: '变压器 biànyāqì, 凝汽器 níngqìqì' },
];

export const TONE_SANDHI_ITEMS = [
  { hanzi: '管理', rawPy: 'guǎnlǐ', spokenPy: 'guánlǐ', rule: 'Dua nada 3 → pertama naik ke nada 2', indo: 'Mengelola' },
  { hanzi: '保养', rawPy: 'bǎoyǎng', spokenPy: 'báoyǎng', rule: 'Dua nada 3 → pertama naik ke nada 2', indo: 'Perawatan berkala' },
  { hanzi: '总管', rawPy: 'zǒngguǎn', spokenPy: 'zóngguǎn', rule: 'Dua nada 3 → pertama naik ke nada 2', indo: 'Pipa induk / kepala' },
  { hanzi: '不对', rawPy: 'bù duì', spokenPy: 'bú duì', rule: '不 sebelum nada 4 → bú', indo: 'Tidak benar' },
  { hanzi: '不是', rawPy: 'bù shì', spokenPy: 'bú shì', rule: '不 sebelum nada 4 → bú', indo: 'Bukan' },
  { hanzi: '不够', rawPy: 'bù gòu', spokenPy: 'bú gòu', rule: '不 sebelum nada 4 → bú', indo: 'Tidak cukup' },
  { hanzi: '不行', rawPy: 'bù xíng', spokenPy: 'bù xíng', rule: '不 sebelum nada 1/2/3 tetap bù', indo: 'Tidak boleh / tidak bisa' },
  { hanzi: '一样', rawPy: 'yīyàng', spokenPy: 'yíyàng', rule: '一 sebelum nada 4 → yí', indo: 'Sama' },
  { hanzi: '一台', rawPy: 'yī tái', spokenPy: 'yì tái', rule: '一 sebelum nada 1/2/3 → yì', indo: 'Satu unit mesin' },
  { hanzi: '1号机', rawPy: 'yī hào jī', spokenPy: 'yī hào jī', rule: 'Nomor unit / tanggal / urutan tetap yī', indo: 'Unit 1' },
];

export const HARD_SOUNDS = [
  { sound: 'zh, ch, sh, r', tip: 'Ujung lidah naik & ke belakang (retrofleks), bukan "j, c, s" Indonesia.', example: '蒸汽 zhēngqì, 处理 chǔlǐ, 输送 shūsòng, 热 rè' },
  { sound: 'z, c, s', tip: 'Ujung lidah datar di belakang gigi depan.', example: '增加 zēngjiā, 磁 cí, 三 sān' },
  { sound: 'j, q, x', tip: 'Bagian depan lidah datar, bibir tersenyum, bunyi lembut.', example: '检修 jiǎnxiū, 汽 qì, 系统 xìtǒng' },
  { sound: 'ü', tip: 'Bibir bulat seperti "u" sambil lidah mengucapkan "i".', example: '过滤 guòlǜ, 去 qù, 需 xū' },
  { sound: 'e (tunggal)', tip: 'Seperti "ə" di tenggorokan, bibir tidak bulat.', example: '热 rè, 车 chē, 设备 shèbèi' },
  { sound: '-ian', tip: 'Dibaca "yen", bukan "yan".', example: '电 diàn, 检 jiǎn, 变 biàn' },
  { sound: '-ong, -eng', tip: 'Bunyi hidung belakang (ng).', example: '总 zǒng, 蒸 zhēng, 工 gōng' },
  { sound: '-iu, -ui', tip: 'Sebenarnya iou dan uei.', example: '流 liú, 水 shuǐ' },
];

export const FILLER_WORDS = [
  { hanzi: '嗯', pinyin: 'ń / èn', func: 'Ya, tanda mendengarkan' },
  { hanzi: '对', pinyin: 'duì', func: 'Benar, setuju' },
  { hanzi: '好的', pinyin: 'hǎo de', func: 'Baik, siap' },
  { hanzi: '明白了', pinyin: 'míngbai le', func: 'Mengerti' },
  { hanzi: '那个……', pinyin: 'nèige...', func: '"Anu..." (memberi waktu berpikir)' },
  { hanzi: '就是……', pinyin: 'jiùshì...', func: '"Maksudnya..."' },
  { hanzi: '我想一下', pinyin: 'wǒ xiǎng yíxià', func: 'Saya pikir sebentar' },
  { hanzi: '稍等一下', pinyin: 'shāo děng yíxià', func: 'Mohon tunggu sebentar' },
  { hanzi: '然后', pinyin: 'ránhòu', func: 'Lalu, kemudian' },
];

export const MINIMAL_PAIRS: { group: string; focus: string; items: string[] }[] = [
  { group: 'sì 四 / shí 十 / shì 是 / xì 系', focus: 'Bedakan s-, sh-, dan x-', items: ['sì 四 (empat)', 'shí 十 (sepuluh)', 'shì 是 (adalah)', 'xì 系 (sistem)'] },
  { group: 'zēng 增 / zhēng 蒸 / chéng 成', focus: 'Bedakan z-, zh-, ch-', items: ['zēng 增 (tambah)', 'zhēng 蒸 (uap)', 'chéng 成 (menjadi)'] },
  { group: 'cū 粗 / chū 出', focus: 'Bedakan c- dan ch-', items: ['cū 粗 (kasar)', 'chū 出 (keluar)'] },
  { group: 'jī 机 / qī 七 / xī 西', focus: 'Lidah datar depan, bibir tersenyum', items: ['jī 机 (mesin)', 'qī 七 (tujuh)', 'xī 西 (barat)'] },
];

export const CIRCUMLOCUTION_EXAMPLES = [
  {
    hanzi: '那个……就是用来输送煤的设备。',
    pinyin: 'Nèige... jiùshì yòng lái shūsòng méi de shèbèi.',
    indo: 'Anu... itu peralatan yang dipakai untuk mengangkut batubara.',
  },
  {
    hanzi: '我不记得这个词怎么说，意思是……',
    pinyin: 'Wǒ bú jìde zhège cí zěnme shuō, yìsi shì...',
    indo: 'Saya lupa kata ini, artinya ...',
  },
];

// === BAB 2.1–2.7: Pola Kalimat Rapat Terstruktur ===
export interface MeetingPhraseSection {
  code: string;
  title: string;
  subtitle?: string;
  phrases: { hanzi: string; pinyin: string; indo: string; label?: string }[];
}

export const MEETING_PHRASE_SECTIONS: MeetingPhraseSection[] = [
  {
    code: '2.1',
    title: 'Membuka dan Menutup Rapat (开会 kāihuì)',
    phrases: [
      { hanzi: '各位早上好。', pinyin: 'Gèwèi zǎoshang hǎo.', indo: 'Selamat pagi, bapak/ibu sekalian.' },
      { hanzi: '现在开始开会。', pinyin: 'Xiànzài kāishǐ kāihuì.', indo: 'Sekarang rapat dimulai.' },
      { hanzi: '今天的议题有三个。', pinyin: 'Jīntiān de yìtí yǒu sān ge.', indo: 'Agenda hari ini ada tiga.' },
      { hanzi: '先汇报一下昨天的情况。', pinyin: 'Xiān huìbào yíxià zuótiān de qíngkuàng.', indo: 'Pertama, laporan kondisi kemarin.' },
      { hanzi: '我来汇报一下。', pinyin: 'Wǒ lái huìbào yíxià.', indo: 'Saya yang akan melaporkan.' },
      { hanzi: '还有其他问题吗？', pinyin: 'Hái yǒu qítā wèntí ma?', indo: 'Masih ada masalah lain?' },
      { hanzi: '今天就到这里，散会。', pinyin: 'Jīntiān jiù dào zhèlǐ, sànhuì.', indo: 'Sampai di sini saja hari ini, rapat selesai.' },
    ],
  },
  {
    code: '2.2',
    title: 'Melaporkan Status',
    phrases: [
      { label: 'Normal', hanzi: '目前一号机运行正常。', pinyin: 'Mùqián yī hào jī yùnxíng zhèngcháng.', indo: 'Saat ini Unit 1 beroperasi normal.' },
      { label: 'Sedang berlangsung', hanzi: '二号炉正在检修。', pinyin: 'Èr hào lú zhèngzài jiǎnxiū.', indo: 'Boiler 2 sedang dalam perawatan.' },
      { label: 'Sudah selesai', hanzi: '皮带已经更换完了。', pinyin: 'Pídài yǐjīng gēnghuàn wán le.', indo: 'Belt sudah selesai diganti.' },
      { label: 'Belum', hanzi: '备件还没到。', pinyin: 'Bèijiàn hái méi dào.', indo: 'Suku cadang belum tiba.' },
      { label: 'Baru saja', hanzi: '刚启动。', pinyin: 'Gāng qǐdòng.', indo: 'Baru saja dijalankan.' },
      { label: 'Hampir', hanzi: '快完成了。', pinyin: 'Kuài wánchéng le.', indo: 'Hampir selesai.' },
      { label: 'Rencana', hanzi: '计划明天下午恢复运行。', pinyin: 'Jìhuà míngtiān xiàwǔ huīfù yùnxíng.', indo: 'Direncanakan beroperasi lagi besok sore.' },
    ],
  },
  {
    code: '2.3',
    title: 'Melaporkan Masalah (故障 gùzhàng)',
    subtitle: 'Urutan yang disukai manajer: Apa → di mana → sejak kapan → dampak → tindakan → rencana',
    phrases: [
      { hanzi: '出现了……问题。', pinyin: 'Chūxiàn le... wèntí.', indo: 'Muncul masalah ...' },
      { hanzi: '发现……有异常。', pinyin: 'Fāxiàn... yǒu yìcháng.', indo: 'Ditemukan kelainan pada ...' },
      { hanzi: '原因是……。', pinyin: 'Yuányīn shì...', indo: 'Penyebabnya adalah ...' },
      { hanzi: '初步判断是……。', pinyin: 'Chūbù pànduàn shì...', indo: 'Dugaan awal adalah ...' },
      { hanzi: '已经采取了措施。', pinyin: 'Yǐjīng cǎiqǔ le cuòshī.', indo: 'Sudah diambil tindakan.' },
      { hanzi: '目前还在查原因。', pinyin: 'Mùqián hái zài chá yuányīn.', indo: 'Saat ini masih mencari penyebab.' },
      { hanzi: '对运行没有影响。', pinyin: 'Duì yùnxíng méiyǒu yǐngxiǎng.', indo: 'Tidak berpengaruh pada operasi.' },
      { hanzi: '可能会影响负荷。', pinyin: 'Kěnéng huì yǐngxiǎng fùhè.', indo: 'Mungkin akan memengaruhi beban.' },
    ],
  },
  {
    code: '2.4',
    title: 'Meminta, Menugaskan, dan Mengonfirmasi',
    phrases: [
      { hanzi: '麻烦您……。', pinyin: 'Máfan nín...', indo: 'Mohon (Anda) ...' },
      { hanzi: '请尽快……。', pinyin: 'Qǐng jǐnkuài...', indo: 'Tolong segera ...' },
      { hanzi: '需要您的支持。', pinyin: 'Xūyào nín de zhīchí.', indo: 'Butuh dukungan Anda.' },
      { hanzi: '需要您批准。', pinyin: 'Xūyào nín pīzhǔn.', indo: 'Perlu persetujuan Anda.' },
      { hanzi: '请确认一下。', pinyin: 'Qǐng quèrèn yíxià.', indo: 'Mohon dikonfirmasi.' },
      { hanzi: '谁负责这个？', pinyin: 'Shéi fùzé zhège?', indo: 'Siapa yang bertanggung jawab?' },
      { hanzi: '什么时候能完成？', pinyin: 'Shénme shíhou néng wánchéng?', indo: 'Kapan bisa selesai?' },
      { hanzi: '最迟明天中午。', pinyin: 'Zuì chí míngtiān zhōngwǔ.', indo: 'Paling lambat besok siang.' },
    ],
  },
  {
    code: '2.5',
    title: 'Klarifikasi: Kunci Percaya Diri Saat Belum Paham',
    phrases: [
      { hanzi: '不好意思，我没听清楚。', pinyin: 'Bù hǎoyìsi, wǒ méi tīng qīngchu.', indo: 'Maaf, saya kurang jelas mendengar.' },
      { hanzi: '能再说一遍吗？', pinyin: 'Néng zài shuō yí biàn ma?', indo: 'Bisa diulang sekali lagi?' },
      { hanzi: '请说慢一点。', pinyin: 'Qǐng shuō màn yìdiǎn.', indo: 'Tolong bicara lebih pelan.' },
      { hanzi: '您的意思是……对吗？', pinyin: 'Nín de yìsi shì... duì ma?', indo: 'Maksud Anda ... benar?' },
      { hanzi: '我确认一下，您是说……。', pinyin: 'Wǒ quèrèn yíxià, nín shì shuō...', indo: 'Saya konfirmasi, Anda bilang ...' },
      { hanzi: '这个词是什么意思？', pinyin: 'Zhège cí shì shénme yìsi?', indo: 'Kata ini artinya apa?' },
      { hanzi: '能写一下吗？', pinyin: 'Néng xiě yíxià ma?', indo: 'Bisa ditulis?' },
      { hanzi: '我理解的是……。', pinyin: 'Wǒ lǐjiě de shì...', indo: 'Pemahaman saya adalah ...' },
    ],
  },
  {
    code: '2.6',
    title: 'Menunda Jawaban dengan Sopan',
    phrases: [
      { hanzi: '我需要跟现场确认一下。', pinyin: 'Wǒ xūyào gēn xiànchǎng quèrèn yíxià.', indo: 'Saya perlu konfirmasi ke lapangan.' },
      { hanzi: '稍后给您回复。', pinyin: 'Shāohòu gěi nín huífù.', indo: 'Nanti saya kabari.' },
      { hanzi: '这个我下来了解一下。', pinyin: 'Zhège wǒ xiàlái liǎojiě yíxià.', indo: 'Ini nanti saya cari tahu.' },
      { hanzi: '数据还在核实。', pinyin: 'Shùjù hái zài héshí.', indo: 'Datanya masih diverifikasi.' },
    ],
  },
  {
    code: '2.7',
    title: 'Frasa untuk Menerjemahkan',
    phrases: [
      { hanzi: '我来翻译一下。', pinyin: 'Wǒ lái fānyì yíxià.', indo: 'Saya terjemahkan sebentar.' },
      { hanzi: '他的意思是……', pinyin: 'Tā de yìsi shì...', indo: 'Maksud beliau adalah ...' },
      { hanzi: '我补充一下。', pinyin: 'Wǒ bǔchōng yíxià.', indo: 'Saya tambahkan.' },
      { hanzi: '这个词不太好翻译，大概是……', pinyin: 'Zhège cí bú tài hǎo fānyì, dàgài shì...', indo: 'Kata ini sulit diterjemahkan, kira-kira ...' },
      { hanzi: '翻译有误，我更正一下。', pinyin: 'Fānyì yǒu wù, wǒ gēngzhèng yíxià.', indo: 'Terjemahan saya keliru, saya koreksi.' },
    ],
  },
];

// === BAB 3–12: Alur Utama Sistem PLTU ===
export const MAIN_PLTU_FLOWS: PltuFlow[] = [
  {
    label: 'Jalur Batubara & Uap (PLTU)',
    hanzi: '煤场 → 输煤系统 → 原煤仓 → 给煤机 → 循环流化床锅炉 → 过热蒸汽 → 汽轮机 → 发电机 → 主变压器 → 升压站 → 电网',
    pinyin: 'Méichǎng → shūméi xìtǒng → yuánméicāng → gěiméijī → xúnhuán liúhuàchuáng guōlú → guòrè zhēngqì → qìlúnjī → fādiànjī → zhǔ biànyāqì → shēngyāzhàn → diànwǎng',
    indo: 'Coal yard → coal handling → bunker → feeder → boiler CFB → uap superheat → turbin → generator → main trafo → switchyard → jaringan',
  },
  {
    label: 'Jalur Air & Uap',
    hanzi: '汽轮机排汽 → 凝汽器 → 凝结水泵 → 低压加热器 → 除氧器 → 给水泵 → 高压加热器 → 省煤器 → 汽包 → 水冷壁 → 过热器 → 汽轮机',
    pinyin: 'Qìlúnjī páiqì → níngqìqì → níngjiéshuǐbèng → dīyā jiārèqì → chúyǎngqì → jǐshuǐbèng → gāoyā jiārèqì → shěngméiqì → qìbāo → shuǐlěngbì → guòrèqì → qìlúnjī',
    indo: 'Exhaust turbin → kondensor → pompa kondensat → LP heater → deaerator → feed pump → HP heater → economizer → drum → water wall → superheater → turbin',
  },
  {
    label: 'Bab 4.1: Alur Sistem Coal Handling',
    hanzi: '卸煤（卸船机/翻车机/汽车卸煤）→ 皮带输送机 → 筛煤机 → 碎煤机 → 除铁器 → 电子皮带秤 → 煤场（堆料机/取料机/斗轮机）→ 上煤皮带 → 原煤仓 → 给煤机 → 锅炉炉膛',
    pinyin: 'Xiè méi (xièchuánjī / fānchējī / qìchē xièméi) → pídài shūsòngjī → shāiméijī → suìméijī → chútiěqì → diànzǐ pídàichèng → méichǎng (duīliàojī / qǔliàojī / dǒulúnjī) → shàngméi pídài → yuánméicāng → gěiméijī → guōlú lútáng',
    indo: 'Bongkar (ship unloader / tippler / truk) → belt → screen → crusher → magnetic separator → belt scale → coal yard (stacker / reclaimer) → belt ke bunker → bunker → feeder → furnace',
  },
  {
    label: 'Bab 5.1: Alur Proses Water Treatment Plant',
    hanzi: '原水 → 预处理（混凝、澄清、过滤）→ 超滤 → 反渗透 → 离子交换（阳床、阴床、混床）→ 除盐水箱 → 补给水泵 → 凝汽器 / 除氧器',
    pinyin: 'Yuánshuǐ → yùchǔlǐ (hùnníng, chéngqīng, guòlǜ) → chāolǜ → fǎnshèntòu → lízǐ jiāohuàn (yángchuáng, yīnchuáng, hùnchuáng) → chúyánshuǐxiāng → bǔjǐ shuǐbèng → níngqìqì / chúyǎngqì',
    indo: 'Raw water → pre-treatment (koagulasi, clarifier, filter) → UF → RO → ion exchange (kation, anion, mixed bed) → tangki demin → pompa make-up → kondensor / deaerator',
  },
  {
    label: 'Bab 6.1: Udara & Gas Buang Boiler',
    hanzi: '一次风机/二次风机 → 空气预热器 → 布风板风室/二次风口 → 炉膛 → 旋风分离器 → 尾部烟道 → 空气预热器 → 除尘器 → 引风机 → 烟囱',
    pinyin: 'Yīcì/èrcì fēngjī → kōngqì yùrèqì → bùfēngbǎn fēngshì/èrcì fēngkǒu → lútáng → xuánfēng fēnlíqì → wěibù yāndào → kōngqì yùrèqì → chúchénqì → yǐnfēngjī → yāncōng',
    indo: 'PA/SA fan → air preheater → windbox/port udara sekunder → furnace → cyclone → tail flue → air preheater → ESP/bag filter → ID fan → cerobong',
  },
  {
    label: 'Bab 7.1: Gambaran Cepat Turbin (3.000 rpm)',
    hanzi: '高压缸（HP）→ 锅炉再热 → 中压缸（IP）→ 低压缸（LP）→ 凝汽器 → 凝结水泵回锅炉循环',
    pinyin: 'Gāoyāgāng (HP) → guōlú zàirè → zhōngyāgāng (IP) → dīyāgāng (LP) → níngqìqì → níngjiéshuǐbèng huí guōlú xúnhuán',
    indo: 'Uap bertekanan tinggi ke HP cylinder → reheater boiler → IP cylinder → LP cylinder → mengembun di kondensor → dipompa kembali ke boiler (putaran 3.000 rpm pada sistem 50 Hz)',
  },
  {
    label: 'Bab 8.1: Alur Listrik Generator ke Grid',
    hanzi: '发电机 → 封闭母线 → 主变压器 → 升压站（断路器、隔离开关）→ 电网',
    pinyin: 'Fādiànjī → fēngbì mǔxiàn → zhǔ biànyāqì → shēngyāzhàn (duànlùqì, gélí kāiguān) → diànwǎng',
    indo: 'Generator → isolated phase bus → main trafo → switchyard (CB, disconnector) → jaringan',
  },
  {
    label: 'Bab 11.1: Alur Kerja Laboratorium',
    hanzi: '取样 → 样品登记 → 制样/预处理 → 分析 → 数据审核 → 出具报告 → 反馈与跟踪',
    pinyin: 'Qǔyàng → yàngpǐn dēngjì → zhìyàng/yùchǔlǐ → fēnxī → shùjù shěnhé → chūjù bàogào → fǎnkuì yǔ gēnzōng',
    indo: 'Sampling → registrasi → preparasi → analisis → review data → laporan → umpan balik & tindak lanjut',
  },
  {
    label: 'Bab 12.1: Alur Pengadaan (9 Langkah)',
    hanzi: '提出需求 → 填写请购单 → 技术规格确认 → 预算检查 → 审批 → 询价/招标 → 比价评标 → 合同/订单 → 到货验收 → 入库 → 付款',
    pinyin: 'Tíchū xūqiú → tiánxiě qǐnggòudān → jìshù guīgé quèrèn → yùsuàn jiǎnchá → shěnpī → xúnjià/zhāobiāo → bǐjià píngbiāo → hétong/dìngdān → dàohuò yànshōu → rùkù → fùkuǎn',
    indo: 'Kebutuhan → isi PR → konfirmasi spesifikasi → cek anggaran → persetujuan → RFQ/tender → evaluasi → kontrak/PO → terima barang → masuk gudang → bayar',
  },
];

export const PLTU_30S_INTRO = {
  hanzi:
    '燃煤电厂的工作原理是：煤经过输煤系统送到煤仓，再经过破碎，由给煤机送进循环流化床锅炉燃烧。燃烧产生的热量把水加热成高温高压的蒸汽，蒸汽推动汽轮机旋转，汽轮机带动发电机发电。电经过变压器升压，送到电网。做完功的蒸汽在凝汽器里冷却成水，经过除氧和加热，再由给水泵送回锅炉，循环使用。',
  pinyin:
    'Ránméi diànchǎng de gōngzuò yuánlǐ shì: méi jīngguò shūméi xìtǒng sòng dào méicāng, zài jīngguò pòsuì, yóu gěiméijī sòng jìn xúnhuán liúhuàchuáng guōlú ránshāo. Ránshāo chǎnshēng de rèliàng bǎ shuǐ jiārè chéng gāowēn gāoyā de zhēngqì, zhēngqì tuīdòng qìlúnjī xuánzhuǎn, qìlúnjī dàidòng fādiànjī fādiàn. Diàn jīngguò biànyāqì shēngyā, sòng dào diànwǎng. Zuòwán gōng de zhēngqì zài níngqìqì lǐ lěngquè chéng shuǐ, jīngguò chúyǎng hé jiārè, zài yóu jǐshuǐbèng sòng huí guōlú, xúnhuán shǐyòng.',
  indo:
    'Batubara dikirim lewat sistem coal handling ke bunker, dihancurkan, lalu diumpankan feeder ke boiler CFB untuk dibakar. Panas pembakaran memanaskan air menjadi uap bertekanan dan bersuhu tinggi, uap memutar turbin, turbin menggerakkan generator. Listrik dinaikkan tegangannya oleh trafo dan dikirim ke jaringan. Uap bekas mengembun di kondensor, melewati deaerator dan pemanas, lalu dipompa kembali ke boiler untuk dipakai berulang.',
};

export const NUMBER_EXAMPLES = [
  { num: '105', hanzi: '一百零五', pinyin: 'yì bǎi líng wǔ' },
  { num: '1.050', hanzi: '一千零五十', pinyin: 'yì qiān líng wǔshí' },
  { num: '2,5', hanzi: '二点五', pinyin: 'èr diǎn wǔ' },
  { num: '16,7', hanzi: '十六点七', pinyin: 'shíliù diǎn qī' },
  { num: '85%', hanzi: '百分之八十五', pinyin: 'bǎi fēn zhī bāshíwǔ' },
  { num: '1/3', hanzi: '三分之一', pinyin: 'sān fēn zhī yī' },
  { num: '660', hanzi: '六百六十', pinyin: 'liù bǎi liùshí' },
  { num: '20.000', hanzi: '两万', pinyin: 'liǎng wàn' },
];

export const PARAMETER_EXAMPLES = [
  { value: '540°C', hanzi: '五百四十摄氏度', pinyin: 'wǔ bǎi sìshí shèshìdù' },
  { value: '16,7 MPa', hanzi: '十六点七兆帕', pinyin: 'shíliù diǎn qī zhàopà' },
  { value: '660 MW', hanzi: '六百六十兆瓦', pinyin: 'liù bǎi liùshí zhàowǎ' },
  { value: '6 kV', hanzi: '六千伏', pinyin: 'liù qiān fú' },
  { value: '3.000 rpm', hanzi: '每分钟三千转', pinyin: 'měi fēnzhōng sān qiān zhuàn' },
  { value: '400 t/h', hanzi: '每小时四百吨', pinyin: 'měi xiǎoshí sìbǎi dūn' },
  { value: '-95 kPa', hanzi: '负九十五千帕', pinyin: 'fù jiǔshíwǔ qiānpà' },
  { value: '0,15 µS/cm', hanzi: '零点一五微西门子每厘米', pinyin: 'líng diǎn yī wǔ wēixīménzi měi límǐ' },
];

export const PLTU_UNITS = [
  { hanzi: '吨', pinyin: 'dūn', indo: 'Ton (t)' },
  { hanzi: '公斤', pinyin: 'gōngjīn', indo: 'Kilogram (kg)' },
  { hanzi: '立方米', pinyin: 'lìfāngmǐ', indo: 'Meter kubik (m³)' },
  { hanzi: '千瓦', pinyin: 'qiānwǎ', indo: 'Kilowatt (kW)' },
  { hanzi: '兆瓦', pinyin: 'zhàowǎ', indo: 'Megawatt (MW)' },
  { hanzi: '千瓦时 / 度', pinyin: 'qiānwǎshí / dù', indo: 'Kilowatt-jam (kWh)' },
  { hanzi: '伏 / 千伏', pinyin: 'fú / qiānfú', indo: 'Volt / kilovolt (V/kV)' },
  { hanzi: '安培', pinyin: 'ānpéi', indo: 'Ampere (A)' },
  { hanzi: '兆帕 / 千帕', pinyin: 'zhàopà / qiānpà', indo: 'MPa / kPa' },
  { hanzi: '摄氏度', pinyin: 'shèshìdù', indo: 'Derajat Celsius (°C)' },
  { hanzi: '转/分钟', pinyin: 'zhuàn / fēnzhōng', indo: 'Putaran per menit (rpm)' },
  { hanzi: '毫米', pinyin: 'háomǐ', indo: 'Milimeter (mm)' },
  { hanzi: '微米', pinyin: 'wēimǐ', indo: 'Mikrometer (µm)' },
  { hanzi: '毫克/立方米', pinyin: 'háokè / lìfāngmǐ', indo: 'mg/m³ (emisi)' },
  { hanzi: '大卡', pinyin: 'dàkǎ', indo: 'kcal/kg (nilai kalori)' },
  { hanzi: '毫克每升', pinyin: 'háokè měi shēng', indo: 'mg/L' },
  { hanzi: '微克每升', pinyin: 'wēikè měi shēng', indo: 'µg/L' },
  { hanzi: '微西门子每厘米', pinyin: 'wēixīménzi měi límǐ', indo: 'µS/cm (konduktivitas)' },
  { hanzi: '百万分之一', pinyin: 'bǎiwàn fēn zhī yī', indo: 'ppm' },
  { hanzi: '兆焦每千克', pinyin: 'zhàojiāo měi qiānkè', indo: 'MJ/kg' },
];

export const CHANGE_WORDS = [
  { hanzi: '上升 / 下降', pinyin: 'shàngshēng / xiàjiàng', indo: 'Naik / turun' },
  { hanzi: '升高 / 降低', pinyin: 'shēnggāo / jiàngdī', indo: 'Meningkat / menurun' },
  { hanzi: '波动', pinyin: 'bōdòng', indo: 'Berfluktuasi' },
  { hanzi: '稳定', pinyin: 'wěndìng', indo: 'Stabil' },
  { hanzi: '超标', pinyin: 'chāobiāo', indo: 'Melebihi standar' },
  { hanzi: '正常范围', pinyin: 'zhèngcháng fànwéi', indo: 'Rentang normal' },
  { hanzi: '大约 / 左右', pinyin: 'dàyuē / zuǒyòu', indo: 'Kira-kira' },
  { hanzi: '从……到……', pinyin: 'cóng... dào...', indo: 'Dari ... sampai ...' },
];

export const TIME_EXPRESSIONS = [
  { hanzi: '八点半', pinyin: 'bā diǎn bàn', indo: 'Pukul 08.30' },
  { hanzi: '差五分九点', pinyin: 'chà wǔ fēn jiǔ diǎn', indo: 'Pukul 08.55' },
  { hanzi: '十二月七号', pinyin: 'shí’èr yuè qī hào', indo: '7 Desember' },
  { hanzi: '星期一', pinyin: 'xīngqīyī', indo: 'Senin' },
  { hanzi: '上午 / 下午 / 晚上', pinyin: 'shàngwǔ / xiàwǔ / wǎnshang', indo: 'Pagi / siang-sore / malam' },
  { hanzi: '明天 / 后天', pinyin: 'míngtiān / hòutiān', indo: 'Besok / lusa' },
  { hanzi: '昨天 / 前天', pinyin: 'zuótiān / qiántiān', indo: 'Kemarin / kemarin dulu' },
  { hanzi: '本周 / 下周', pinyin: 'běn zhōu / xià zhōu', indo: 'Minggu ini / depan' },
];

// === BAB 10: K3, APD, Frasa Darurat, & Templat 60 Detik ===
export const EMERGENCY_PHRASES = [
  { hanzi: '着火了！', pinyin: 'Zháohuǒ le!', indo: 'Kebakaran!' },
  { hanzi: '有人受伤了！', pinyin: 'Yǒu rén shòushāng le!', indo: 'Ada yang terluka!' },
  { hanzi: '快叫救护车！', pinyin: 'Kuài jiào jiùhùchē!', indo: 'Cepat panggil ambulans!' },
  { hanzi: '马上撤离！', pinyin: 'Mǎshàng chèlí!', indo: 'Segera evakuasi!' },
  { hanzi: '快停机！', pinyin: 'Kuài tíngjī!', indo: 'Cepat stop mesin!' },
  { hanzi: '漏气了！', pinyin: 'Lòuqì le!', indo: 'Ada kebocoran gas atau uap!' },
  { hanzi: '停电了！', pinyin: 'Tíngdiàn le!', indo: 'Listrik padam!' },
  { hanzi: '小心！', pinyin: 'Xiǎoxīn!', indo: 'Awas!' },
  { hanzi: '别动！', pinyin: 'Bié dòng!', indo: 'Jangan bergerak!' },
  { hanzi: '请到集合点集合。', pinyin: 'Qǐng dào jíhédiǎn jíhé.', indo: 'Silakan berkumpul di titik kumpul.' },
  { hanzi: '我来报警。', pinyin: 'Wǒ lái bàojǐng.', indo: 'Saya yang lapor.' },
];

export const LOTO_STEPS = [
  { step: 1, hanzi: '停电', pinyin: 'tíngdiàn', indo: 'Putus aliran listrik' },
  { step: 2, hanzi: '验电', pinyin: 'yàndiàn', indo: 'Cek tegangan (pastikan tidak ada listrik)' },
  { step: 3, hanzi: '挂接地线', pinyin: 'guà jiēdìxiàn', indo: 'Pasang grounding' },
  { step: 4, hanzi: '上锁挂牌', pinyin: 'shàngsuǒ guàpái', indo: 'Pasang kunci dan tag (LOTO)' },
];

export const REPORT_60_TEMPLATE = [
  {
    id: 'opening',
    label: '1. Pembuka',
    patternZh: '各位早上好，我汇报一下今天的情况。',
    patternPy: 'Gèwèi zǎoshang hǎo, wǒ huìbào yíxià jīntiān de qíngkuàng.',
    patternId: 'Selamat pagi semuanya, saya laporkan kondisi hari ini.',
    defaultZh: '各位早上好，我汇报一下今天的情况。',
    defaultPy: 'Gèwèi zǎoshang hǎo, wǒ huìbào yíxià jīntiān de qíngkuàng.',
    defaultId: 'Selamat pagi semuanya, saya laporkan kondisi hari ini.',
  },
  {
    id: 'operation',
    label: '2. Operasi',
    patternZh: '目前一号机负荷……兆瓦，二号机……，运行……。',
    patternPy: 'Mùqián yī hào jī fùhè... zhàowǎ, èr hào jī..., yùnxíng...',
    patternId: 'Saat ini Unit 1 beban ... MW, Unit 2 ..., operasi ...',
    defaultZh: '目前一号机负荷三百兆瓦，二号机停机检修，运行基本稳定。',
    defaultPy: 'Mùqián yī hào jī fùhè sānbǎi zhàowǎ, èr hào jī tíngjī jiǎnxiū, yùnxíng jīběn wěndìng.',
    defaultId: 'Unit 1 beban 300 MW, Unit 2 berhenti untuk perawatan, operasi relatif stabil.',
  },
  {
    id: 'issue',
    label: '3. Masalah',
    patternZh: '有一个问题需要说明：……出现了……，原因是……，目前……。',
    patternPy: 'Yǒu yí ge wèntí xūyào shuōmíng: ... chūxiàn le..., yuányīn shì..., mùqián...',
    patternId: 'Ada satu masalah: ... mengalami ..., penyebab ..., saat ini ...',
    defaultZh: '有一个问题需要说明：二号炉的一次风机振动偏大，初步判断是轴承问题，目前已经停运，对负荷没有影响。',
    defaultPy: 'Yǒu yí ge wèntí xūyào shuōmíng: èr hào lú de yīcì fēngjī zhèndòng piān dà, chūbù pànduàn shì zhóuchéng wèntí, mùqián yǐjīng tíngyùn, duì fùhè méiyǒu yǐngxiǎng.',
    defaultId: 'Ada satu masalah: getaran PA fan Boiler 2 agak tinggi, dugaan awal bearing, sudah dihentikan, tidak berdampak pada beban.',
  },
  {
    id: 'maintenance',
    label: '4. Perawatan',
    patternZh: '今天检修的工作有……，已经完成……，预计……完成。',
    patternPy: 'Jīntiān jiǎnxiū de gōngzuò yǒu..., yǐjīng wánchéng..., yùjì... wánchéng.',
    patternId: 'Pekerjaan perawatan hari ini ..., sudah selesai ..., perkiraan selesai ...',
    defaultZh: '今天检修的工作有两项：更换二号皮带托辊和检查除铁器，预计下午四点完成。',
    defaultPy: 'Jīntiān jiǎnxiū de gōngzuò yǒu liǎng xiàng: gēnghuàn èr hào pídài tuōgǔn hé jiǎnchá chútiěqì, yùjì xiàwǔ sì diǎn wánchéng.',
    defaultId: 'Pekerjaan perawatan hari ini dua item: ganti roller belt 2 dan cek magnetic separator, perkiraan selesai pukul 16.00.',
  },
  {
    id: 'support',
    label: '5. Bantuan',
    patternZh: '需要协调的事项是……，需要……的支持。',
    patternPy: 'Xūyào xiétiáo de shìxiàng shì..., xūyào... de zhīchí.',
    patternId: 'Hal yang perlu dikoordinasikan ..., butuh dukungan ...',
    defaultZh: '需要协调的事项是备件到货，需要采购部支持。',
    defaultPy: 'Xūyào xiétiáo de shìxiàng shì bèijiàn dàohuò, xūyào cǎigòubù zhīchí.',
    defaultId: 'Hal yang perlu dikoordinasikan adalah kedatangan suku cadang, butuh dukungan pengadaan.',
  },
  {
    id: 'plan',
    label: '6. Rencana',
    patternZh: '明天的计划是……。',
    patternPy: 'Míngtiān de jìhuà shì...',
    patternId: 'Rencana besok adalah ...',
    defaultZh: '明天的计划是启动二号炉点火。',
    defaultPy: 'Míngtiān de jìhuà shì qǐdòng èr hào lú diǎnhuǒ.',
    defaultId: 'Rencana besok adalah light-off Boiler 2.',
  },
  {
    id: 'closing',
    label: '7. Penutup',
    patternZh: '我的汇报完了，谢谢。',
    patternPy: 'Wǒ de huìbào wán le, xièxie.',
    patternId: 'Laporan saya selesai, terima kasih.',
    defaultZh: '我的汇报完了，谢谢。',
    defaultPy: 'Wǒ de huìbào wán le, xièxie.',
    defaultId: 'Laporan saya selesai, terima kasih.',
  },
];

// === BAB 13: Bahasa Manajer & Jebakan Terjemahan ===
export const MANAGER_WORDS: ManagerWordItem[] = [
  { hanzi: '抓紧', pinyin: 'zhuājǐn', indo: 'Segera, jangan menunda' },
  { hanzi: '尽快', pinyin: 'jǐnkuài', indo: 'Secepat mungkin (tanyakan batas waktunya!)' },
  { hanzi: '落实', pinyin: 'luòshí', indo: 'Merealisasikan, memastikan terlaksana' },
  { hanzi: '到位', pinyin: 'dàowèi', indo: 'Sudah di tempat, sesuai standar' },
  { hanzi: '盯 / 盯着', pinyin: 'dīng / dīngzhe', indo: 'Mengawasi ketat' },
  { hanzi: '对接', pinyin: 'duìjiē', indo: 'Menghubungkan, berkoordinasi langsung' },
  { hanzi: '汇总', pinyin: 'huìzǒng', indo: 'Merangkum, mengompilasi' },
  { hanzi: '梳理', pinyin: 'shūlǐ', indo: 'Menata dan memetakan masalah' },
  { hanzi: '确保', pinyin: 'quèbǎo', indo: 'Memastikan' },
  { hanzi: '务必', pinyin: 'wùbì', indo: 'Harus dan wajib' },
  { hanzi: '杜绝', pinyin: 'dùjué', indo: 'Menghilangkan sama sekali' },
  { hanzi: '严格', pinyin: 'yángé', indo: 'Ketat' },
  { hanzi: '重视', pinyin: 'zhòngshì', indo: 'Memberi perhatian serius' },
  { hanzi: '搞定', pinyin: 'gǎodìng', indo: 'Beres, selesai (lisan)' },
  { hanzi: '靠谱', pinyin: 'kàopǔ', indo: 'Bisa diandalkan (lisan)' },
  { hanzi: '麻烦', pinyin: 'máfan', indo: 'Merepotkan, bermasalah' },
  { hanzi: '没事', pinyin: 'méishì', indo: 'Tidak apa-apa' },
  { hanzi: '研究一下', pinyin: 'yánjiū yíxià', indo: 'Kita bahas atau pertimbangkan dahulu' },
  { hanzi: '再说', pinyin: 'zàishuō', indo: 'Nanti dulu, lihat nanti' },
];

export const TRANSLATION_TRAPS: TranslationTrapItem[] = [
  { hanzi: '机组', pinyin: 'jīzǔ', wrong: '"mesin"', correct: 'Unit pembangkit lengkap (turbin, generator, boiler)' },
  { hanzi: '检修', pinyin: 'jiǎnxiū', wrong: '"inspeksi"', correct: 'Perawatan dan perbaikan' },
  { hanzi: '处理', pinyin: 'chǔlǐ', wrong: '"mengolah"', correct: 'Menangani, menyelesaikan' },
  { hanzi: '研究', pinyin: 'yánjiū', wrong: '"riset"', correct: 'Membahas dan mempertimbangkan' },
  { hanzi: '差不多', pinyin: 'chàbuduō', wrong: '"berbeda sedikit"', correct: 'Hampir sama, hampir selesai' },
  { hanzi: '应该', pinyin: 'yīnggāi', wrong: '"sebaiknya"', correct: 'Seharusnya; sering berarti kemungkinan besar' },
  { hanzi: '可以', pinyin: 'kěyǐ', wrong: '"boleh" saja', correct: 'Bisa, mampu, diizinkan (tergantung konteks)' },
  { hanzi: '上煤', pinyin: 'shàngméi', wrong: '"naik batubara"', correct: 'Mengisi batubara ke bunker' },
  { hanzi: '跳', pinyin: 'tiào', wrong: '"melompat"', correct: 'Trip (peralatan berhenti otomatis)' },
  { hanzi: '带负荷', pinyin: 'dài fùhè', wrong: '"membawa beban"', correct: 'Menanggung beban listrik' },
  { hanzi: '打闸', pinyin: 'dǎzhá', wrong: '"memukul gerbang"', correct: 'Trip manual turbin' },
  { hanzi: '搞', pinyin: 'gǎo', wrong: '"melakukan sesuatu"', correct: 'Menangani, mengerjakan (kasual)' },
];

// === BAB 2: Tata Bahasa Inti untuk Laporan Teknis ===
export const CORE_GRAMMAR: PltuGrammarItem[] = [
  { pattern: '正在 + V', pinyin: 'zhèngzài', meaning: 'Sedang', exampleZh: '正在加煤。', examplePy: 'Zhèngzài jiā méi.', exampleId: 'Sedang menambah batubara.' },
  { pattern: '已经 + V + 了', pinyin: 'yǐjīng... le', meaning: 'Sudah', exampleZh: '已经启动了。', examplePy: 'Yǐjīng qǐdòng le.', exampleId: 'Sudah dijalankan.' },
  { pattern: '还没(有) + V', pinyin: 'hái méi(yǒu)', meaning: 'Belum', exampleZh: '还没修好。', examplePy: 'Hái méi xiūhǎo.', exampleId: 'Belum selesai diperbaiki.' },
  { pattern: '先……然后/再……', pinyin: 'xiān... ránhòu/zài...', meaning: 'Pertama ... lalu ...', exampleZh: '先停机，再检查。', examplePy: 'Xiān tíngjī, zài jiǎnchá.', exampleId: 'Stop dulu, lalu cek.' },
  { pattern: '一……就……', pinyin: 'yī... jiù...', meaning: 'Begitu ... langsung ...', exampleZh: '一报警就停机。', examplePy: 'Yī bàojǐng jiù tíngjī.', exampleId: 'Begitu alarm langsung stop.' },
  { pattern: '因为……所以……', pinyin: 'yīnwèi... suǒyǐ...', meaning: 'Karena ... maka ...', exampleZh: '因为压力低，所以跳机了。', examplePy: 'Yīnwèi yālì dī, suǒyǐ tiàojī le.', exampleId: 'Karena tekanan rendah, unit trip.' },
  { pattern: '由于……导致……', pinyin: 'yóuyú... dǎozhì...', meaning: 'Akibat ... menyebabkan ...', exampleZh: '由于水质不好，导致结垢。', examplePy: 'Yóuyú shuǐzhì bù hǎo, dǎozhì jiégòu.', exampleId: 'Akibat kualitas air buruk, terjadi scaling.' },
  { pattern: '如果……就……', pinyin: 'rúguǒ... jiù...', meaning: 'Jika ... maka ...', exampleZh: '如果温度超过限值，就报警。', examplePy: 'Rúguǒ wēndù chāoguò xiànzhí, jiù bàojǐng.', exampleId: 'Jika suhu lewat batas, alarm berbunyi.' },
  { pattern: '虽然……但是……', pinyin: 'suīrán... dànshì...', meaning: 'Walau ... tetapi ...', exampleZh: '虽然有振动，但是在范围内。', examplePy: 'Suīrán yǒu zhèndòng, dànshì zài fànwéi nèi.', exampleId: 'Walau bergetar, masih dalam rentang.' },
  { pattern: '把 + O + V', pinyin: 'bǎ', meaning: 'Mengenai objek (instruksi)', exampleZh: '把阀门关上。', examplePy: 'Bǎ fámén guānshàng.', exampleId: 'Tutup katupnya.' },
  { pattern: '被 + V', pinyin: 'bèi', meaning: 'Pasif', exampleZh: '滤网被堵住了。', examplePy: 'Lǜwǎng bèi dǔzhù le.', exampleId: 'Saringan tersumbat.' },
  { pattern: 'A 比 B + adj', pinyin: 'bǐ', meaning: 'Perbandingan', exampleZh: '今天负荷比昨天高。', examplePy: 'Jīntiān fùhè bǐ zuótiān gāo.', exampleId: 'Beban hari ini lebih tinggi dari kemarin.' },
  { pattern: '超过 / 低于 / 达到 / 保持', pinyin: 'chāoguò / dīyú / dádào / bǎochí', meaning: 'Melebihi / di bawah / mencapai / menjaga', exampleZh: '压力保持在十六兆帕。', examplePy: 'Yālì bǎochí zài shíliù zhàopà.', exampleId: 'Tekanan dijaga di 16 MPa.' },
  { pattern: '需要 / 必须 / 应该 / 可以', pinyin: 'xūyào / bìxū / yīnggāi / kěyǐ', meaning: 'Perlu / harus / seharusnya / boleh', exampleZh: '必须先挂牌。', examplePy: 'Bìxū xiān guàpái.', exampleId: 'Wajib pasang tag dahulu.' },
  { pattern: '偏高 / 偏低 / 调大 / 调小', pinyin: 'piān gāo / dī / tiáo dà / xiǎo', meaning: 'Agak tinggi/rendah; setel besar/kecil', exampleZh: '把风量调大一点。', examplePy: 'Bǎ fēngliàng tiáo dà yìdiǎn.', exampleId: 'Tambah sedikit aliran udara.' },
  { pattern: '随着……越来越……', pinyin: 'suízhe... yuèláiyuè...', meaning: 'Seiring ... semakin ...', exampleZh: '随着温度升高，振动越来越大。', examplePy: 'Suízhe wēndù shēnggāo, zhèndòng yuèláiyuè dà.', exampleId: 'Seiring suhu naik, getaran makin besar.' },
];

// === LAMPIRAN A: 30 Kalimat Paling Sering di Rapat Harian ===
export const LAMPIRAN_A: LampiranAItem[] = [
  { id: 'A.1', hanzi: '目前运行正常。', pinyin: 'Mùqián yùnxíng zhèngcháng.', indo: 'Saat ini operasi normal.' },
  { id: 'A.2', hanzi: '有一个问题需要说明。', pinyin: 'Yǒu yí ge wèntí xūyào shuōmíng.', indo: 'Ada satu masalah yang perlu dijelaskan.' },
  { id: 'A.3', hanzi: '原因还在查。', pinyin: 'Yuányīn hái zài chá.', indo: 'Penyebab masih diselidiki.' },
  { id: 'A.4', hanzi: '已经处理好了。', pinyin: 'Yǐjīng chǔlǐ hǎo le.', indo: 'Sudah ditangani.' },
  { id: 'A.5', hanzi: '对运行没有影响。', pinyin: 'Duì yùnxíng méiyǒu yǐngxiǎng.', indo: 'Tidak ada dampak pada operasi.' },
  { id: 'A.6', hanzi: '预计今天下午完成。', pinyin: 'Yùjì jīntiān xiàwǔ wánchéng.', indo: 'Perkiraan selesai sore ini.' },
  { id: 'A.7', hanzi: '备件还没到。', pinyin: 'Bèijiàn hái méi dào.', indo: 'Suku cadang belum tiba.' },
  { id: 'A.8', hanzi: '需要您的支持。', pinyin: 'Xūyào nín de zhīchí.', indo: 'Butuh dukungan Anda.' },
  { id: 'A.9', hanzi: '我马上安排。', pinyin: 'Wǒ mǎshàng ānpái.', indo: 'Saya atur segera.' },
  { id: 'A.10', hanzi: '我来跟进。', pinyin: 'Wǒ lái gēnjìn.', indo: 'Saya yang menindaklanjuti.' },
  { id: 'A.11', hanzi: '稍后给您回复。', pinyin: 'Shāohòu gěi nín huífù.', indo: 'Nanti saya kabari.' },
  { id: 'A.12', hanzi: '请再说一遍。', pinyin: 'Qǐng zài shuō yí biàn.', indo: 'Tolong ulangi.' },
  { id: 'A.13', hanzi: '您的意思是……对吗？', pinyin: 'Nín de yìsi shì... duì ma?', indo: 'Maksud Anda ... benar?' },
  { id: 'A.14', hanzi: '我确认一下。', pinyin: 'Wǒ quèrèn yíxià.', indo: 'Saya konfirmasi sebentar.' },
  { id: 'A.15', hanzi: '数据是……，没有错。', pinyin: 'Shùjù shì..., méiyǒu cuò.', indo: 'Datanya ..., tidak salah.' },
  { id: 'A.16', hanzi: '比昨天高一些。', pinyin: 'Bǐ zuótiān gāo yìxiē.', indo: 'Sedikit lebih tinggi dari kemarin.' },
  { id: 'A.17', hanzi: '在正常范围内。', pinyin: 'Zài zhèngcháng fànwéi nèi.', indo: 'Dalam rentang normal.' },
  { id: 'A.18', hanzi: '超过了报警值。', pinyin: 'Chāoguò le bàojǐngzhí.', indo: 'Melewati nilai alarm.' },
  { id: 'A.19', hanzi: '已经通知检修了。', pinyin: 'Yǐjīng tōngzhī jiǎnxiū le.', indo: 'Sudah memberi tahu perawatan.' },
  { id: 'A.20', hanzi: '需要停机处理。', pinyin: 'Xūyào tíngjī chǔlǐ.', indo: 'Perlu dihentikan untuk ditangani.' },
  { id: 'A.21', hanzi: '风险比较大。', pinyin: 'Fēngxiǎn bǐjiào dà.', indo: 'Risikonya cukup besar.' },
  { id: 'A.22', hanzi: '我们有两个方案。', pinyin: 'Wǒmen yǒu liǎng ge fāng’àn.', indo: 'Kami punya dua opsi.' },
  { id: 'A.23', hanzi: '我建议……。', pinyin: 'Wǒ jiànyì...', indo: 'Saya sarankan ...' },
  { id: 'A.24', hanzi: '这个需要您批准。', pinyin: 'Zhège xūyào nín pīzhǔn.', indo: 'Ini perlu persetujuan Anda.' },
  { id: 'A.25', hanzi: '谁来负责？', pinyin: 'Shéi lái fùzé?', indo: 'Siapa yang bertanggung jawab?' },
  { id: 'A.26', hanzi: '最晚什么时候要？', pinyin: 'Zuì wǎn shénme shíhou yào?', indo: 'Paling lambat kapan?' },
  { id: 'A.27', hanzi: '明天上午给您结果。', pinyin: 'Míngtiān shàngwǔ gěi nín jiéguǒ.', indo: 'Besok pagi saya beri hasilnya.' },
  { id: 'A.28', hanzi: '我理解了，谢谢。', pinyin: 'Wǒ lǐjiě le, xièxie.', indo: 'Saya paham, terima kasih.' },
  { id: 'A.29', hanzi: '辛苦了。', pinyin: 'Xīnkǔ le.', indo: 'Terima kasih atas kerja kerasnya.' },
  { id: 'A.30', hanzi: '注意安全。', pinyin: 'Zhùyì ānquán.', indo: 'Hati-hati dan utamakan keselamatan.' },
];

// === LAMPIRAN B: 12 Kesalahan Umum Pembelajar Indonesia ===
export const LAMPIRAN_B: CommonMistakeItem[] = [
  { wrong: '我检查明天。', correct: '我明天检查。', correctPinyin: 'Wǒ míngtiān jiǎnchá.', note: 'Keterangan waktu sebelum kata kerja.' },
  { wrong: '我检查在现场。', correct: '我在现场检查。', correctPinyin: 'Wǒ zài xiànchǎng jiǎnchá.', note: 'Keterangan tempat sebelum kata kerja.' },
  { wrong: '昨天我不启动。', correct: '昨天我没启动。', correctPinyin: 'Zuótiān wǒ méi qǐdòng.', note: 'Masa lampau memakai 没, bukan 不.' },
  { wrong: '压力很高。(selalu)', correct: '压力偏高 / 压力有点高。', correctPinyin: 'Yālì piān gāo / yǒudiǎn gāo.', note: '很 hanya penguat ringan; untuk deviasi pakai 偏 atau 有点.' },
  { wrong: '他们是在修理。', correct: '他们正在修理。', correctPinyin: 'Tāmen zhèngzài xiūlǐ.', note: 'Aksi sedang berlangsung pakai 正在.' },
  { wrong: '我已经没有看。', correct: '我还没看。', correctPinyin: 'Wǒ hái méi kàn.', note: '"Belum" adalah 还没(有).' },
  { wrong: '机器跳又了。', correct: '机器又跳了。', correctPinyin: 'Jīqì yòu tiào le.', note: '又 sebelum kata kerja untuk pengulangan yang sudah terjadi.' },
  { wrong: '请你再启动了。', correct: '请你再启动一次。', correctPinyin: 'Qǐng nǐ zài qǐdòng yí cì.', note: '再 untuk pengulangan di masa depan.' },
  { wrong: '两号机', correct: '二号机', correctPinyin: 'èr hào jī', note: 'Nomor urut memakai 二, bukan 两.' },
  { wrong: '我们有设备三。', correct: '我们有三台设备。', correctPinyin: 'Wǒmen yǒu sān tái shèbèi.', note: 'Perlu kata bantu bilangan 台.' },
  { wrong: '我会去检查。(izin)', correct: '我可以去检查吗？', correctPinyin: 'Wǒ kěyǐ qù jiǎnchá ma?', note: '会 = akan/bisa karena belajar; 可以 = diizinkan.' },
  { wrong: '不好意思，我不明白，再。', correct: '不好意思，能再说一遍吗？', correctPinyin: 'Bù hǎoyìsi, néng zài shuō yí biàn ma?', note: 'Klarifikasi harus lengkap dan sopan.' },
];

// === LAMPIRAN C: 13 Ringkasan Pola Kalimat Paling Berguna ===
export const LAMPIRAN_C: { func: string; pattern: string }[] = [
  { func: 'Kondisi saat ini', pattern: '目前 + objek + 状态' },
  { func: 'Sedang berlangsung', pattern: '正在 + V' },
  { func: 'Sudah / belum', pattern: '已经 + V + 了 / 还没(有) + V' },
  { func: 'Rencana', pattern: '预计 / 计划 + waktu + V' },
  { func: 'Penyebab', pattern: '原因是…… / 因为……所以…… / 由于……导致……' },
  { func: 'Akibat', pattern: '……对……有影响 / 没有影响' },
  { func: 'Tindakan', pattern: '已经采取 / 已经安排 / 正在处理' },
  { func: 'Perbandingan', pattern: 'A 比 B + adj + 数' },
  { func: 'Permintaan', pattern: '麻烦您 / 请 / 需要……' },
  { func: 'Urutan', pattern: '先……，再……，最后……' },
  { func: 'Kondisi', pattern: '如果……，就…… / 一旦……就……' },
  { func: 'Larangan', pattern: '严禁 / 不许 / 别' },
  { func: 'Klarifikasi', pattern: '您的意思是……对吗？' },
];

// === DIALOG UTAMA (13 Dialog Lengkap: Bab 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12) ===
export const PLTU_DIALOGS: PltuDialog[] = [
  {
    id: 'd2',
    chapter: 2,
    title: '2.9 Pembukaan Rapat Harian',
    turns: [
      { speaker: '经理', hanzi: '各位早上好，我们开始开会。先说一下昨天的运行情况。', pinyin: 'Gèwèi zǎoshang hǎo, wǒmen kāishǐ kāihuì. Xiān shuō yíxià zuótiān de yùnxíng qíngkuàng.', indo: 'Selamat pagi semuanya, kita mulai rapat. Pertama kondisi operasi kemarin.' },
      { speaker: '运行', hanzi: '昨天两台机组负荷平均在三百兆瓦，运行基本稳定。', pinyin: 'Zuótiān liǎng tái jīzǔ fùhè píngjūn zài sānbǎi zhàowǎ, yùnxíng jīběn wěndìng.', indo: 'Kemarin dua unit beban rata-rata 300 MW, operasi relatif stabil.' },
      { speaker: '经理', hanzi: '有没有异常？', pinyin: 'Yǒu méiyǒu yìcháng?', indo: 'Ada kelainan?' },
      { speaker: '运行', hanzi: '二号机的给水泵有一次振动报警，已经处理，现在正常。', pinyin: 'Èr hào jī de jǐshuǐbèng yǒu yí cì zhèndòng bàojǐng, yǐjīng chǔlǐ, xiànzài zhèngcháng.', indo: 'Pompa air umpan Unit 2 pernah alarm getaran, sudah ditangani, sekarang normal.' },
      { speaker: '经理', hanzi: '原因查清楚了吗？', pinyin: 'Yuányīn chá qīngchu le ma?', indo: 'Penyebabnya sudah jelas?' },
      { speaker: '运行', hanzi: '初步判断是轴承温度偏高，检修正在跟进。', pinyin: 'Chūbù pànduàn shì zhóuchéng wēndù piān gāo, jiǎnxiū zhèngzài gēnjìn.', indo: 'Dugaan awal suhu bearing agak tinggi, tim perawatan sedang menindaklanjuti.' },
      { speaker: '经理', hanzi: '好，下午前给我结果。', pinyin: 'Hǎo, xiàwǔ qián gěi wǒ jiéguǒ.', indo: 'Baik, berikan hasilnya sebelum sore.' },
      { speaker: '运行', hanzi: '好的，明白。', pinyin: 'Hǎo de, míngbai.', indo: 'Baik, mengerti.' },
    ],
  },
  {
    id: 'd3',
    chapter: 3,
    title: '3.7 Serah Terima Shift (交接班)',
    turns: [
      { speaker: '早班', hanzi: '交接一下，目前两台机组都正常运行，一号机负荷三百兆瓦，二号机三百一十兆瓦。', pinyin: 'Jiāojiē yíxià, mùqián liǎng tái jīzǔ dōu zhèngcháng yùnxíng, yī hào jī fùhè sānbǎi zhàowǎ, èr hào jī sānbǎi yīshí zhàowǎ.', indo: 'Serah terima: saat ini dua unit normal, Unit 1 beban 300 MW, Unit 2 310 MW.' },
      { speaker: '中班', hanzi: '有什么需要注意的吗？', pinyin: 'Yǒu shénme xūyào zhùyì de ma?', indo: 'Ada yang perlu diperhatikan?' },
      { speaker: '早班', hanzi: '二号炉的一台引风机电流偏高，已经通知检修了。', pinyin: 'Èr hào lú de yì tái yǐnfēngjī diànliú piān gāo, yǐjīng tōngzhī jiǎnxiū le.', indo: 'Satu ID fan Boiler 2 arusnya agak tinggi, sudah memberi tahu perawatan.' },
      { speaker: '中班', hanzi: '还有别的吗？', pinyin: 'Hái yǒu bié de ma?', indo: 'Ada lagi?' },
      { speaker: '早班', hanzi: '输煤系统下午四点要停机检修，煤仓的煤够用十二个小时。', pinyin: 'Shūméi xìtǒng xiàwǔ sì diǎn yào tíngjī jiǎnxiū, méicāng de méi gòu yòng shí’èr ge xiǎoshí.', indo: 'Coal handling berhenti untuk perawatan pukul 16.00, batubara di bunker cukup 12 jam.' },
      { speaker: '中班', hanzi: '明白了，我会重点盯着。', pinyin: 'Míngbai le, wǒ huì zhòngdiǎn dīngzhe.', indo: 'Mengerti, saya akan pantau dengan fokus.' },
    ],
  },
  {
    id: 'd4',
    chapter: 4,
    title: '4.4 Belt 3 Robek',
    turns: [
      { speaker: '经理', hanzi: '燃料这边今天情况怎么样？', pinyin: 'Ránliào zhèbiān jīntiān qíngkuàng zěnmeyàng?', indo: 'Bagaimana kondisi bagian fuel hari ini?' },
      { speaker: '燃料主管', hanzi: '昨天晚上三号皮带撕裂了一段，大概两米。', pinyin: 'Zuótiān wǎnshang sān hào pídài sīliè le yí duàn, dàgài liǎng mǐ.', indo: 'Semalam belt 3 robek sekitar 2 meter.' },
      { speaker: '经理', hanzi: '原因是什么？', pinyin: 'Yuányīn shì shénme?', indo: 'Penyebabnya apa?' },
      { speaker: '燃料主管', hanzi: '初步判断是煤里有异物，除铁器没有吸住。', pinyin: 'Chūbù pànduàn shì méi lǐ yǒu yìwù, chútiěqì méiyǒu xī zhù.', indo: 'Dugaan awal ada benda asing, magnetic separator tidak berhasil menarik.' },
      { speaker: '经理', hanzi: '现在能上煤吗？', pinyin: 'Xiànzài néng shàngméi ma?', indo: 'Sekarang bisa suplai batubara?' },
      { speaker: '燃料主管', hanzi: '可以，现在走的是二号皮带，不过上煤量比平时少一点。', pinyin: 'Kěyǐ, xiànzài zǒu de shì èr hào pídài, búguò shàngméi liàng bǐ píngshí shǎo yìdiǎn.', indo: 'Bisa, sekarang lewat belt 2, hanya volume sedikit lebih rendah dari biasanya.' },
      { speaker: '经理', hanzi: '修好需要多长时间？', pinyin: 'Xiūhǎo xūyào duō cháng shíjiān?', indo: 'Perbaikan butuh berapa lama?' },
      { speaker: '燃料主管', hanzi: '硫化接头大概六个小时，今天下午可以修好。', pinyin: 'Liúhuà jiētóu dàgài liù ge xiǎoshí, jīntiān xiàwǔ kěyǐ xiūhǎo.', indo: 'Sambungan vulkanisir sekitar 6 jam, sore ini beres.' },
      { speaker: '经理', hanzi: '好，修好以后要检查一下除铁器。', pinyin: 'Hǎo, xiūhǎo yǐhòu yào jiǎnchá yíxià chútiěqì.', indo: 'Baik, setelah selesai, magnetic separator juga dicek.' },
    ],
  },
  {
    id: 'd5',
    chapter: 5,
    title: '5.4 Status Air Demin dan Membran RO',
    turns: [
      { speaker: '经理', hanzi: '化学这边，除盐水够用吗？', pinyin: 'Huàxué zhèbiān, chúyánshuǐ gòu yòng ma?', indo: 'Dari sisi kimia, air demin cukup?' },
      { speaker: '化学主管', hanzi: '目前水箱液位百分之七十五，够用一天半。', pinyin: 'Mùqián shuǐxiāng yèwèi bǎi fēn zhī qīshíwǔ, gòu yòng yì tiān bàn.', indo: 'Saat ini level tangki 75%, cukup satu setengah hari.' },
      { speaker: '经理', hanzi: '反渗透有没有问题？', pinyin: 'Fǎnshèntòu yǒu méiyǒu wèntí?', indo: 'RO ada masalah?' },
      { speaker: '化学主管', hanzi: '一套反渗透压差从零点八兆帕升到一点二兆帕，膜可能脏了。', pinyin: 'Yí tào fǎnshèntòu yāchā cóng líng diǎn bā zhàopà shēng dào yī diǎn èr zhàopà, mó kěnéng zāng le.', indo: 'Delta P RO set 1 naik dari 0,8 ke 1,2 MPa, membran mungkin kotor.' },
      { speaker: '经理', hanzi: '需要清洗吗？', pinyin: 'Xūyào qīngxǐ ma?', indo: 'Perlu dibersihkan?' },
      { speaker: '化学主管', hanzi: '需要，计划明天上午做化学清洗，大概六个小时。', pinyin: 'Xūyào, jìhuà míngtiān shàngwǔ zuò huàxué qīngxǐ, dàgài liù ge xiǎoshí.', indo: 'Perlu, direncanakan besok pagi chemical cleaning, sekitar 6 jam.' },
      { speaker: '经理', hanzi: '清洗期间产水量够吗？', pinyin: 'Qīngxǐ qījiān chǎnshuǐliàng gòu ma?', indo: 'Selama cleaning, produksi cukup?' },
      { speaker: '化学主管', hanzi: '够，另外两套正常运行，不会影响机组补水。', pinyin: 'Gòu, lìngwài liǎng tào zhèngcháng yùnxíng, bú huì yǐngxiǎng jīzǔ bǔshuǐ.', indo: 'Cukup, dua set lain berjalan normal, tidak mengganggu make-up unit.' },
    ],
  },
  {
    id: 'd6',
    chapter: 6,
    title: '6.4 Boiler 1 Trip (MFT) Dini Hari',
    turns: [
      { speaker: '经理', hanzi: '一号炉凌晨为什么跳了？', pinyin: 'Yī hào lú língchén wèishénme tiào le?', indo: 'Kenapa Boiler 1 trip dini hari?' },
      { speaker: '值长', hanzi: '三点十分，汽包水位低低，主燃料跳闸动作。', pinyin: 'Sān diǎn shí fēn, qìbāo shuǐwèi dīdī, zhǔ ránliào tiàozhá dòngzuò.', indo: 'Pukul 03.10, level drum rendah-rendah, MFT aktif.' },
      { speaker: '经理', hanzi: '水位为什么会低？', pinyin: 'Shuǐwèi wèishénme huì dī?', indo: 'Kenapa level bisa rendah?' },
      { speaker: '值长', hanzi: '一台给水泵跳了，备用泵没有联起来。', pinyin: 'Yì tái jǐshuǐbèng tiào le, bèiyòngbèng méiyǒu lián qǐlái.', indo: 'Salah satu pompa air umpan trip, pompa cadangan tidak auto start.' },
      { speaker: '经理', hanzi: '现在什么状态？', pinyin: 'Xiànzài shénme zhuàngtài?', indo: 'Sekarang statusnya?' },
      { speaker: '值长', hanzi: '已经恢复，炉膛吹扫完成，正在重新点火。', pinyin: 'Yǐjīng huīfù, lútáng chuīsǎo wánchéng, zhèngzài chóngxīn diǎnhuǒ.', indo: 'Sudah pulih, purge selesai, sedang light-off ulang.' },
      { speaker: '经理', hanzi: '什么时候并网？', pinyin: 'Shénme shíhou bìngwǎng?', indo: 'Kapan sinkron?' },
      { speaker: '值长', hanzi: '预计两个小时后。', pinyin: 'Yùjì liǎng ge xiǎoshí hòu.', indo: 'Perkiraan 2 jam lagi.' },
      { speaker: '经理', hanzi: '备用泵联锁要查原因，今天给我报告。', pinyin: 'Bèiyòngbèng liánsuǒ yào chá yuányīn, jīntiān gěi wǒ bàogào.', indo: 'Interlock pompa cadangan harus dicari penyebabnya, laporan hari ini.' },
    ],
  },
  {
    id: 'd7',
    chapter: 7,
    title: '7.4 Vakum Kondensor Turun, Beban Turun',
    turns: [
      { speaker: '经理', hanzi: '二号机负荷为什么降到两百六十兆瓦？', pinyin: 'Èr hào jī fùhè wèishénme jiàng dào liǎng bǎi liùshí zhàowǎ?', indo: 'Kenapa beban Unit 2 turun ke 260 MW?' },
      { speaker: '值长', hanzi: '凝汽器真空下降了，从负九十五千帕降到负八十八千帕。', pinyin: 'Níngqìqì zhēnkōng xiàjiàng le, cóng fù jiǔshíwǔ qiānpà jiàng dào fù bāshíbā qiānpà.', indo: 'Vakum kondensor turun dari -95 ke -88 kPa.' },
      { speaker: '经理', hanzi: '原因找到了吗？', pinyin: 'Yuányīn zhǎodào le ma?', indo: 'Penyebabnya ketemu?' },
      { speaker: '值长', hanzi: '初步判断是循环水温度升高，加上一台真空泵出力不足。', pinyin: 'Chūbù pànduàn shì xúnhuánshuǐ wēndù shēnggāo, jiāshàng yì tái zhēnkōngbèng chūlì bùzú.', indo: 'Dugaan awal suhu air pendingin naik, ditambah satu pompa vakum kurang daya.' },
      { speaker: '经理', hanzi: '备用真空泵启动了吗？', pinyin: 'Bèiyòng zhēnkōngbèng qǐdòng le ma?', indo: 'Pompa vakum cadangan sudah jalan?' },
      { speaker: '值长', hanzi: '已经启动，真空开始回升。', pinyin: 'Yǐjīng qǐdòng, zhēnkōng kāishǐ huíshēng.', indo: 'Sudah, vakum mulai naik kembali.' },
      { speaker: '经理', hanzi: '检修要检查真空系统有没有漏点。', pinyin: 'Jiǎnxiū yào jiǎnchá zhēnkōng xìtǒng yǒu méiyǒu lòudiǎn.', indo: 'Tim perawatan cek apakah ada kebocoran di sistem vakum.' },
      { speaker: '值长', hanzi: '好的，我马上通知他们。', pinyin: 'Hǎo de, wǒ mǎshàng tōngzhī tāmen.', indo: 'Baik, saya segera beri tahu mereka.' },
    ],
  },
  {
    id: 'd8',
    chapter: 8,
    title: '8.4 Main Trafo Suhu Tinggi',
    turns: [
      { speaker: '经理', hanzi: '电气这边，今天有什么问题？', pinyin: 'Diànqì zhèbiān, jīntiān yǒu shénme wèntí?', indo: 'Dari kelistrikan, ada masalah hari ini?' },
      { speaker: '电气主管', hanzi: '一号主变油温有点高，已经到八十五度。', pinyin: 'Yī hào zhǔbiàn yóuwēn yǒudiǎn gāo, yǐjīng dào bāshíwǔ dù.', indo: 'Suhu oli main trafo 1 agak tinggi, sudah 85°C.' },
      { speaker: '经理', hanzi: '报警值是多少？', pinyin: 'Bàojǐngzhí shì duōshao?', indo: 'Alarm setting berapa?' },
      { speaker: '电气主管', hanzi: '报警值九十度，跳闸值一百度。', pinyin: 'Bàojǐngzhí jiǔshí dù, tiàozhá zhí yìbǎi dù.', indo: 'Alarm 90, trip 100.' },
      { speaker: '经理', hanzi: '冷却风扇运行正常吗？', pinyin: 'Lěngquè fēngshàn yùnxíng zhèngcháng ma?', indo: 'Kipas pendingin normal?' },
      { speaker: '电气主管', hanzi: '有两台风扇没有启动，正在检查控制回路。', pinyin: 'Yǒu liǎng tái fēngshàn méiyǒu qǐdòng, zhèngzài jiǎnchá kòngzhì huílù.', indo: 'Dua kipas tidak jalan, sedang cek rangkaian kontrol.' },
      { speaker: '经理', hanzi: '先手动启动，不要影响负荷。', pinyin: 'Xiān shǒudòng qǐdòng, búyào yǐngxiǎng fùhè.', indo: 'Start manual dulu, jangan sampai mengganggu beban.' },
      { speaker: '电气主管', hanzi: '明白，我现在安排。', pinyin: 'Míngbai, wǒ xiànzài ānpái.', indo: 'Mengerti, saya atur sekarang.' },
    ],
  },
  {
    id: 'd9',
    chapter: 9,
    title: '9.3 Koordinasi Alat di Coal Yard',
    turns: [
      { speaker: '燃料经理', hanzi: '今天煤场设备情况怎么样？', pinyin: 'Jīntiān méichǎng shèbèi qíngkuàng zěnmeyàng?', indo: 'Bagaimana kondisi alat di coal yard hari ini?' },
      { speaker: '设备主管', hanzi: '一共十二台设备，十台能用，两台在修。', pinyin: 'Yígòng shí’èr tái shèbèi, shí tái néng yòng, liǎng tái zài xiū.', indo: 'Total 12 unit, 10 siap, 2 dalam perbaikan.' },
      { speaker: '燃料经理', hanzi: '哪两台坏了？', pinyin: 'Nǎ liǎng tái huài le?', indo: 'Dua yang mana rusak?' },
      { speaker: '设备主管', hanzi: '三号装载机变速箱有问题，七号挖掘机液压泵漏油。', pinyin: 'Sān hào zhuāngzàijī biànsùxiāng yǒu wèntí, qī hào wājuéjī yèyābèng lòuyóu.', indo: 'Transmisi loader 3 bermasalah, pompa hidrolik excavator 7 bocor.' },
      { speaker: '燃料经理', hanzi: '备件什么时候到？', pinyin: 'Bèijiàn shénme shíhou dào?', indo: 'Suku cadang kapan tiba?' },
      { speaker: '设备主管', hanzi: '液压泵后天到，变速箱要等一周。', pinyin: 'Yèyābèng hòutiān dào, biànsùxiāng yào děng yì zhōu.', indo: 'Pompa hidrolik lusa, transmisi tunggu seminggu.' },
      { speaker: '燃料经理', hanzi: '一周太长了，能不能先租一台？', pinyin: 'Yì zhōu tài cháng le, néng bu néng xiān zū yì tái?', indo: 'Seminggu terlalu lama, bisa sewa satu dulu?' },
      { speaker: '设备主管', hanzi: '可以，我今天联系供应商，明天上午能到。', pinyin: 'Kěyǐ, wǒ jīntiān liánxì gōngyìngshāng, míngtiān shàngwǔ néng dào.', indo: 'Bisa, hari ini saya hubungi supplier, besok pagi tiba.' },
    ],
  },
  {
    id: 'd10_full',
    chapter: 10,
    title: '10.4 Rapat Pagi Lintas Departemen',
    turns: [
      { speaker: '总经理', hanzi: '好，开始吧。先说煤的情况。', pinyin: 'Hǎo, kāishǐ ba. Xiān shuō méi de qíngkuàng.', indo: 'Baik, mulai. Pertama soal batubara.' },
      { speaker: '燃料主管', hanzi: '目前煤场库存七万吨，够烧九天。明天有一船两万吨煤靠港。', pinyin: 'Mùqián méichǎng kùcún qī wàn dūn, gòu shāo jiǔ tiān. Míngtiān yǒu yì chuán liǎng wàn dūn méi kàogǎng.', indo: 'Stok 70.000 ton, cukup 9 hari. Besok satu kapal 20.000 ton sandar.' },
      { speaker: '总经理', hanzi: '煤质怎么样？', pinyin: 'Méizhì zěnmeyàng?', indo: 'Kualitas batubara bagaimana?' },
      { speaker: '燃料主管', hanzi: '热值大约四千一百大卡，水分百分之三十三，比上周低一点。', pinyin: 'Rèzhí dàyuē sì qiān yì bǎi dàkǎ, shuǐfèn bǎi fēn zhī sānshísān, bǐ shàng zhōu dī yìdiǎn.', indo: 'Nilai kalor sekitar 4.100 kcal, air 33%, sedikit lebih rendah dari minggu lalu.' },
      { speaker: '总经理', hanzi: '好。运行，机组呢？', pinyin: 'Hǎo. Yùnxíng, jīzǔ ne?', indo: 'Baik. Operasi, bagaimana unit?' },
      { speaker: '值长', hanzi: '一号机满负荷，二号机昨天夜里降到两百五十兆瓦，因为引风机电流高。', pinyin: 'Yī hào jī mǎn fùhè, èr hào jī zuótiān yèlǐ jiàng dào liǎng bǎi wǔshí zhàowǎ, yīnwèi yǐnfēngjī diànliú gāo.', indo: 'Unit 1 beban penuh, Unit 2 tadi malam turun ke 250 MW karena arus ID fan tinggi.' },
      { speaker: '总经理', hanzi: '现在恢复了吗？', pinyin: 'Xiànzài huīfù le ma?', indo: 'Sudah pulih?' },
      { speaker: '值长', hanzi: '还没有，检修已经在检查，大概中午有结果。', pinyin: 'Hái méiyǒu, jiǎnxiū yǐjīng zài jiǎnchá, dàgài zhōngwǔ yǒu jiéguǒ.', indo: 'Belum, perawatan sedang cek, hasil sekitar siang.' },
      { speaker: '总经理', hanzi: '好，中午前给我答复。化学呢？', pinyin: 'Hǎo, zhōngwǔ qián gěi wǒ dáfù. Huàxué ne?', indo: 'Baik, jawab sebelum siang. Kimia?' },
      { speaker: '化学主管', hanzi: '水质正常，反渗透清洗已经完成，压差恢复正常。', pinyin: 'Shuǐzhì zhèngcháng, fǎnshèntòu qīngxǐ yǐjīng wánchéng, yāchā huīfù zhèngcháng.', indo: 'Kualitas air normal, cleaning RO selesai, delta P normal.' },
      { speaker: '总经理', hanzi: '安全方面呢？', pinyin: 'Ānquán fāngmiàn ne?', indo: 'Bagaimana K3?' },
      { speaker: '安全主管', hanzi: '昨天发现一起未遂事故，一名工人没有系安全带，已经停工教育。', pinyin: 'Zuótiān fāxiàn yì qǐ wèisuì shìgù, yì míng gōngrén méiyǒu jì ānquándài, yǐjīng tínggōng jiàoyù.', indo: 'Kemarin ada near miss, satu pekerja tidak memakai harness, sudah dihentikan dan diberi pembinaan.' },
      { speaker: '总经理', hanzi: '一定要加强检查，高处作业不能马虎。', pinyin: 'Yídìng yào jiāqiáng jiǎnchá, gāochù zuòyè bù néng mǎhu.', indo: 'Pengecekan harus diperketat, kerja di ketinggian tidak boleh asal.' },
      { speaker: '安全主管', hanzi: '明白，我们今天做一次专项检查。', pinyin: 'Míngbai, wǒmen jīntiān zuò yí cì zhuānxiàng jiǎnchá.', indo: 'Mengerti, hari ini kami adakan inspeksi khusus.' },
    ],
  },
  {
    id: 'd10',
    chapter: 10,
    title: '10.6 Kejadian Darurat: Belt Terbakar',
    turns: [
      { speaker: '巡检员', hanzi: '报告值长，三号皮带头部着火了！', pinyin: 'Bàogào zhízhǎng, sān hào pídài tóubù zháohuǒ le!', indo: 'Lapor, bagian kepala belt 3 terbakar!' },
      { speaker: '值长', hanzi: '马上停皮带，通知消防队！', pinyin: 'Mǎshàng tíng pídài, tōngzhī xiāofángduì!', indo: 'Segera stop belt, hubungi pemadam!' },
      { speaker: '巡检员', hanzi: '已经按了紧急停止，我去拿灭火器。', pinyin: 'Yǐjīng àn le jǐnjí tíngzhǐ, wǒ qù ná mièhuǒqì.', indo: 'Sudah tekan emergency stop, saya ambil APAR.' },
      { speaker: '值长', hanzi: '注意安全，火大就不要靠近，先撤离。', pinyin: 'Zhùyì ānquán, huǒ dà jiù búyào kàojìn, xiān chèlí.', indo: 'Hati-hati, kalau api besar jangan dekati, evakuasi dahulu.' },
      { speaker: '巡检员', hanzi: '明白！其他人请到集合点集合！', pinyin: 'Míngbai! Qítā rén qǐng dào jíhédiǎn jíhé!', indo: 'Mengerti! Yang lain tolong berkumpul di titik kumpul!' },
    ],
  },
  {
    id: 'd11',
    chapter: 11,
    title: '11.4 Hasil Lab Melampaui Batas',
    turns: [
      { speaker: '经理', hanzi: '今天化验结果有没有超标的？', pinyin: 'Jīntiān huàyàn jiéguǒ yǒu méiyǒu chāobiāo de?', indo: 'Ada hasil lab hari ini yang melebihi batas?' },
      { speaker: '化验主管', hanzi: '有两项。入炉煤水分百分之三十五，比平时高两个点。', pinyin: 'Yǒu liǎng xiàng. Rùlúméi shuǐfèn bǎi fēn zhī sānshíwǔ, bǐ píngshí gāo liǎng ge diǎn.', indo: 'Ada dua. Kadar air batubara boiler 35%, dua poin di atas biasanya.' },
      { speaker: '经理', hanzi: '废水呢？', pinyin: 'Fèishuǐ ne?', indo: 'Air limbah?' },
      { speaker: '化验主管', hanzi: '氨氮零点八毫克每升，标准是小于零点五。', pinyin: 'Ān dàn líng diǎn bā háokè měi shēng, biāozhǔn shì xiǎoyú líng diǎn wǔ.', indo: 'Amonia nitrogen 0,8 mg/L, standar di bawah 0,5.' },
      { speaker: '经理', hanzi: '复测了吗？', pinyin: 'Fùcè le ma?', indo: 'Sudah diuji ulang?' },
      { speaker: '化验主管', hanzi: '复测了，结果一样，可能是处理系统出了问题。', pinyin: 'Fùcè le, jiéguǒ yíyàng, kěnéng shì chǔlǐ xìtǒng chū le wèntí.', indo: 'Sudah, hasilnya sama, kemungkinan ada masalah di sistem pengolahan.' },
      { speaker: '经理', hanzi: '请环保和化学一起查原因，下午给我报告。', pinyin: 'Qǐng huánbǎo hé huàxué yìqǐ chá yuányīn, xiàwǔ gěi wǒ bàogào.', indo: 'Tolong tim lingkungan dan kimia mencari penyebab bersama, laporan sore ini.' },
      { speaker: '化验主管', hanzi: '好的，我马上通知他们。', pinyin: 'Hǎo de, wǒ mǎshàng tōngzhī tāmen.', indo: 'Baik, saya segera beri tahu mereka.' },
    ],
  },
  {
    id: 'd12',
    chapter: 12,
    title: '12.3 Persetujuan Pembelian Bearing Darurat',
    turns: [
      { speaker: '经理', hanzi: '这个请购单为什么是紧急采购？', pinyin: 'Zhège qǐnggòudān wèishénme shì jǐnjí cǎigòu?', indo: 'Kenapa PR ini mendesak?' },
      { speaker: '采购主管', hanzi: '因为二号引风机轴承库存只有一套，下个月大修要用两套。', pinyin: 'Yīnwèi èr hào yǐnfēngjī zhóuchéng kùcún zhǐyǒu yí tào, xià ge yuè dàxiū yào yòng liǎng tào.', indo: 'Karena stok bearing ID fan 2 hanya satu set, overhaul bulan depan butuh dua set.' },
      { speaker: '经理', hanzi: '有几家供应商报价？', pinyin: 'Yǒu jǐ jiā gōngyìngshāng bàojià?', indo: 'Berapa pemasok yang memberi penawaran?' },
      { speaker: '采购主管', hanzi: '三家，最低价和最高价相差百分之十五。', pinyin: 'Sān jiā, zuìdī jià hé zuìgāo jià xiāngchà bǎi fēn zhī shíwǔ.', indo: 'Tiga, harga terendah dan tertinggi selisih 15%.' },
      { speaker: '经理', hanzi: '交货期呢？', pinyin: 'Jiāohuòqī ne?', indo: 'Waktu pengiriman?' },
      { speaker: '采购主管', hanzi: '最低价的要九十天，赶不上大修；推荐的这家六十天。', pinyin: 'Zuìdī jià de yào jiǔshí tiān, gǎn bu shàng dàxiū; tuījiàn de zhè jiā liùshí tiān.', indo: 'Yang termurah 90 hari, tidak sempat untuk overhaul; yang direkomendasikan 60 hari.' },
      { speaker: '经理', hanzi: '可以，按推荐方案报批，注意预算。', pinyin: 'Kěyǐ, àn tuījiàn fāng’àn bàopī, zhùyì yùsuàn.', indo: 'Boleh, ajukan persetujuan sesuai rekomendasi, perhatikan anggaran.' },
      { speaker: '采购主管', hanzi: '好的，预算科目有余额，我马上提交审批。', pinyin: 'Hǎo de, yùsuàn kēmù yǒu yú’é, wǒ mǎshàng tíjiāo shěnpī.', indo: 'Baik, pos anggaran masih ada sisa, saya segera ajukan persetujuan.' },
    ],
  },
  {
    id: 'd12_cost',
    chapter: 12,
    title: '12.4 Biaya Bulan Ini Melebihi Anggaran',
    turns: [
      { speaker: '总经理', hanzi: '这个月成本为什么超了？', pinyin: 'Zhège yuè chéngběn wèishénme chāo le?', indo: 'Kenapa biaya bulan ini melebihi?' },
      { speaker: '财务主管', hanzi: '主要是燃料成本，煤价环比上涨百分之二，还有一次临时抢修。', pinyin: 'Zhǔyào shì ránliào chéngběn, méijià huánbǐ shàngzhǎng bǎi fēn zhī èr, hái yǒu yí cì línshí qiǎngxiū.', indo: 'Terutama biaya bahan bakar; harga batubara naik 2% dari bulan lalu, dan ada satu perbaikan darurat.' },
      { speaker: '总经理', hanzi: '超了多少？', pinyin: 'Chāo le duōshao?', indo: 'Melebihi berapa?' },
      { speaker: '财务主管', hanzi: '比预算高百分之五，大约二十万美元。', pinyin: 'Bǐ yùsuàn gāo bǎi fēn zhī wǔ, dàyuē èrshí wàn měiyuán.', indo: '5% di atas anggaran, sekitar 200 ribu dolar.' },
      { speaker: '总经理', hanzi: '下个月怎么控制？', pinyin: 'Xià ge yuè zěnme kòngzhì?', indo: 'Bagaimana mengendalikan bulan depan?' },
      { speaker: '财务主管', hanzi: '我们会控制非必要支出，并优化备件库存。', pinyin: 'Wǒmen huì kòngzhì fēi bìyào zhīchū, bìng yōuhuà bèijiàn kùcún.', indo: 'Kami akan mengendalikan pengeluaran tidak penting dan mengoptimalkan stok suku cadang.' },
      { speaker: '总经理', hanzi: '好，月底给我一份分析报告。', pinyin: 'Hǎo, yuèdǐ gěi wǒ yí fèn fēnxī bàogào.', indo: 'Baik, akhir bulan berikan laporan analisis.' },
    ],
  },
];

// === CONTOH KALIMAT KUNCI BAB 4-9 ===
export const KEY_SENTENCES_SAMPLE: PltuKeySentence[] = [
  { id: '4.1', chapter: 4, hanzi: '今天计划卸煤两万吨。', pinyin: 'Jīntiān jìhuà xièméi liǎng wàn dūn.', indo: 'Hari ini direncanakan bongkar 20.000 ton.' },
  { id: '4.3', chapter: 4, hanzi: '三号皮带跑偏了，已经调整好了。', pinyin: 'Sān hào pídài pǎopiān le, yǐjīng tiáozhěng hǎo le.', indo: 'Belt 3 mistracking, sudah disetel.' },
  { id: '4.8', chapter: 4, hanzi: '煤堆温度偏高，要防止自燃。', pinyin: 'Méiduī wēndù piān gāo, yào fángzhǐ zìrán.', indo: 'Suhu timbunan tinggi, perlu mencegah self-combustion.' },
  { id: '5.1', chapter: 5, hanzi: '反渗透装置用来去除水中的盐分。', pinyin: 'Fǎnshèntòu zhuāngzhì yòng lái qùchú shuǐ zhōng de yánfèn.', indo: 'RO dipakai untuk menghilangkan garam dalam air.' },
  { id: '5.6', chapter: 5, hanzi: '除盐水的电导率要小于零点二微西门子每厘米。', pinyin: 'Chúyánshuǐ de diàndǎolǜ yào xiǎoyú líng diǎn èr wēixīménzi měi límǐ.', indo: 'Konduktivitas air demin harus di bawah 0,2 µS/cm.' },
  { id: '6.4', chapter: 6, hanzi: '炉膛结焦比较严重，需要加强吹灰。', pinyin: 'Lútáng jiéjiāo bǐjiào yánzhòng, xūyào jiāqiáng chuīhuī.', indo: 'Slagging cukup parah, soot blowing perlu ditingkatkan.' },
  { id: '6.8', chapter: 6, hanzi: '把风量调大一点，氧量太低了。', pinyin: 'Bǎ fēngliàng tiáo dà yìdiǎn, yǎngliàng tài dī le.', indo: 'Tambah sedikit aliran udara, O₂ terlalu rendah.' },
  { id: '7.4', chapter: 7, hanzi: '润滑油压力低，备用油泵自动启动了。', pinyin: 'Rùnhuáyóu yālì dī, bèiyòng yóubèng zìdòng qǐdòng le.', indo: 'Tekanan oli turun, pompa oli cadangan auto start.' },
  { id: '7.5', chapter: 7, hanzi: '汽轮机冲转前必须盘车四小时以上。', pinyin: 'Qìlúnjī chōngzhuǎn qián bìxū pánchē sì xiǎoshí yǐshàng.', indo: 'Sebelum roll-off wajib turning gear lebih dari 4 jam.' },
  { id: '8.8', chapter: 8, hanzi: '先停电，再验电，最后挂接地线。', pinyin: 'Xiān tíngdiàn, zài yàndiàn, zuìhòu guà jiēdìxiàn.', indo: 'Matikan dulu, cek tegangan, lalu pasang grounding.' },
  { id: '8.11', chapter: 8, hanzi: '没有工作票，不许工作。', pinyin: 'Méiyǒu gōngzuòpiào, bù xǔ gōngzuò.', indo: 'Tanpa izin kerja, dilarang bekerja.' },
  { id: '9.7', chapter: 9, hanzi: '吊装前必须先试吊，确认钢丝绳没问题。', pinyin: 'Diàozhuāng qián bìxū xiān shìdiào, quèrèn gāngsīshéng méi wèntí.', indo: 'Sebelum lifting wajib uji angkat, pastikan wire rope aman.' },
  { id: '9.8', chapter: 9, hanzi: '吊臂下面不许站人。', pinyin: 'Diàobì xiàmiàn bù xǔ zhàn rén.', indo: 'Dilarang berdiri di bawah boom.' },
];

export const QA_DRILLS = [
  { hanzi: '现在负荷多少？', pinyin: 'Xiànzài fùhè duōshao?', indo: 'Berapa beban sekarang?' },
  { hanzi: '今天有什么异常？', pinyin: 'Jīntiān yǒu shénme yìcháng?', indo: 'Ada kelainan apa hari ini?' },
  { hanzi: '原因是什么？', pinyin: 'Yuányīn shì shénme?', indo: 'Apa penyebabnya?' },
  { hanzi: '什么时候能修好？', pinyin: 'Shénme shíhou néng xiūhǎo?', indo: 'Kapan bisa selesai diperbaiki?' },
  { hanzi: '对运行有影响吗？', pinyin: 'Duì yùnxíng yǒu yǐngxiǎng ma?', indo: 'Ada dampak ke operasi?' },
  { hanzi: '谁负责？', pinyin: 'Shéi fùzé?', indo: 'Siapa yang bertanggung jawab?' },
  { hanzi: '备件到了吗？', pinyin: 'Bèijiàn dào le ma?', indo: 'Suku cadang sudah tiba?' },
  { hanzi: '需要我们做什么？', pinyin: 'Xūyào wǒmen zuò shénme?', indo: 'Apa yang perlu kami lakukan?' },
];

export const ROLEPLAY_SCENARIOS = [
  'Anda melapor bahwa belt conveyor robek dan memengaruhi suplai batubara.',
  'Manajer bertanya kenapa air demin hampir habis. Jelaskan dan beri solusi.',
  'Anda menerjemahkan penjelasan teknis boiler dari manajer ke tim operator.',
  'Anda meminta tambahan budget untuk membeli spare bearing.',
  'Anda memberi tahu manajer bahwa supplier terlambat dan mengusulkan alternatif.',
  'Anda melaporkan temuan K3 dan tindakan perbaikannya.',
  'Anda menjelaskan kepada tamu alur PLTU dalam 1 menit.',
  'Anda mengklarifikasi instruksi manajer yang tidak jelas.',
  'Anda melaporkan trip unit dan rencana restart.',
  'Anda mengoordinasikan alat berat untuk pembersihan coal yard setelah hujan.',
];

// === APD & K3 ===
export const APD_VOCAB = [
  { hanzi: '安全帽', pinyin: 'ānquánmào', indo: 'Helm' },
  { hanzi: '安全鞋', pinyin: 'ānquánxié', indo: 'Sepatu safety' },
  { hanzi: '安全带', pinyin: 'ānquándài', indo: 'Full body harness' },
  { hanzi: '护目镜', pinyin: 'hùmùjìng', indo: 'Kacamata pelindung' },
  { hanzi: '口罩', pinyin: 'kǒuzhào', indo: 'Masker' },
  { hanzi: '耳塞', pinyin: 'ěrsāi', indo: 'Earplug' },
  { hanzi: '反光衣', pinyin: 'fǎnguāngyī', indo: 'Rompi reflektif' },
  { hanzi: '灭火器', pinyin: 'mièhuǒqì', indo: 'APAR' },
  { hanzi: '集合点', pinyin: 'jíhédiǎn', indo: 'Titik kumpul' },
  { hanzi: '隐患', pinyin: 'yǐnhuàn', indo: 'Potensi bahaya' },
  { hanzi: '未遂事故', pinyin: 'wèisuì shìgù', indo: 'Near miss' },
  { hanzi: '高处作业', pinyin: 'gāochù zuòyè', indo: 'Kerja di ketinggian' },
  { hanzi: '有限空间', pinyin: 'yǒuxiàn kōngjiān', indo: 'Ruang terbatas' },
  { hanzi: '动火作业', pinyin: 'dònghuǒ zuòyè', indo: 'Hot work' },
];

// === BAB 10.1: Sapaan & Etika Berbahasa dengan Manajer Tiongkok ===
export const MANAGER_ETIQUETTE = [
  { hanzi: '王总 / 李经理', pinyin: 'Wáng zǒng / Lǐ jīnglǐ', indo: 'Marga + jabatan, cara umum menyapa atasan' },
  { hanzi: '张工', pinyin: 'Zhāng gōng', indo: 'Marga + 工 (gōngchéngshī) untuk insinyur' },
  { hanzi: '师傅', pinyin: 'shīfu', indo: 'Teknisi atau operator senior' },
  { hanzi: '您', pinyin: 'nín', indo: 'Kata ganti sopan untuk atasan' },
  { hanzi: '麻烦您……', pinyin: 'máfan nín...', indo: 'Merepotkan Anda (permintaan sopan)' },
  { hanzi: '辛苦了', pinyin: 'xīnkǔ le', indo: 'Terima kasih atas kerja kerasnya' },
  { hanzi: '请问……', pinyin: 'qǐngwèn...', indo: 'Permisi, saya ingin bertanya' },
  { hanzi: '是不是可以……', pinyin: 'shì bu shì kěyǐ...', indo: 'Bukankah bisa ... (saran halus)' },
  { hanzi: '我有一个想法', pinyin: 'wǒ yǒu yí ge xiǎngfǎ', indo: 'Saya punya ide (menyela dengan sopan)' },
  { hanzi: '有个情况需要说明一下', pinyin: 'yǒu ge qíngkuàng xūyào shuōmíng yíxià', indo: 'Ada situasi yang perlu dijelaskan' },
];

export const POLITE_SPEAKING_TIP = {
  title: 'Tips Speaking Sopan',
  body: 'Gunakan kata pelembut seperti 可能 (mungkin), 大概 (kira-kira), 我觉得 (menurut saya), dan 是不是 (bukankah) saat menyampaikan hal negatif.',
  exampleZh: '备件到货时间比计划晚了一点，是不是可以催一下？',
  examplePy: 'Bèijiàn dàohuò shíjiān bǐ jìhuà wǎn le yìdiǎn, shì bu shì kěyǐ cuī yíxià?',
  exampleId: 'Waktu tiba suku cadang sedikit mundur dari rencana, apakah bisa di-follow up?',
};

// === BAB 10.7: Situasi Rapat Lain ===
export const EXTRA_MEETING_SITUATIONS: {
  code: string;
  title: string;
  items: { hanzi: string; pinyin: string; indo: string }[];
}[] = [
  {
    code: 'A',
    title: 'Menjelaskan Keterlambatan',
    items: [
      { hanzi: '由于供应商延期，设备到货推迟了三天。', pinyin: 'Yóuyú gōngyìngshāng yánqī, shèbèi dàohuò tuīchí le sān tiān.', indo: 'Karena supplier terlambat, barang mundur 3 hari.' },
      { hanzi: '目前进度完成了百分之七十，预计下周三完成。', pinyin: 'Mùqián jìndù wánchéng le bǎi fēn zhī qīshí, yùjì xià zhōu sān wánchéng.', indo: 'Progres 70%, perkiraan selesai Rabu depan.' },
    ],
  },
  {
    code: 'B',
    title: 'Meminta Keputusan atau Persetujuan',
    items: [
      { hanzi: '这件事需要您决定。', pinyin: 'Zhè jiàn shì xūyào nín juédìng.', indo: 'Hal ini perlu Anda putuskan.' },
      { hanzi: '我们有两个方案，您看哪个更合适？', pinyin: 'Wǒmen yǒu liǎng ge fāng’àn, nín kàn nǎge gèng héshì?', indo: 'Kami ada dua opsi, menurut Anda mana yang lebih cocok?' },
      { hanzi: '如果现在不换，风险可能会更大。', pinyin: 'Rúguǒ xiànzài bú huàn, fēngxiǎn kěnéng huì gèng dà.', indo: 'Jika tidak diganti sekarang, risikonya mungkin lebih besar.' },
    ],
  },
  {
    code: 'C',
    title: 'Menyampaikan Kabar Baik',
    items: [
      { hanzi: '好消息是，问题已经解决了。', pinyin: 'Hǎo xiāoxi shì, wèntí yǐjīng jiějué le.', indo: 'Kabar baiknya, masalah sudah selesai.' },
      { hanzi: '比计划提前了两天完成。', pinyin: 'Bǐ jìhuà tíqián le liǎng tiān wánchéng.', indo: 'Selesai 2 hari lebih cepat dari rencana.' },
    ],
  },
  {
    code: 'D',
    title: 'Tidak Setuju Secara Halus',
    items: [
      { hanzi: '我理解您的想法，不过现场可能有困难。', pinyin: 'Wǒ lǐjiě nín de xiǎngfǎ, búguò xiànchǎng kěnéng yǒu kùnnan.', indo: 'Saya paham pemikiran Anda, tetapi di lapangan mungkin ada kendala.' },
      { hanzi: '我们再评估一下，好吗？', pinyin: 'Wǒmen zài pínggū yíxià, hǎo ma?', indo: 'Kita nilai ulang dulu, bagaimana?' },
    ],
  },
];

// === BAB 11.3: Satuan Hasil Analisis Laboratorium ===
export const LAB_UNITS = [
  { hanzi: '毫克每升', pinyin: 'háokè měi shēng', unit: 'mg/L', usage: 'Konsentrasi dalam air' },
  { hanzi: '微克每升', pinyin: 'wēikè měi shēng', unit: 'µg/L', usage: 'Silika, oksigen terlarut' },
  { hanzi: '微西门子每厘米', pinyin: 'wēixīménzi měi límǐ', unit: 'µS/cm', usage: 'Konduktivitas' },
  { hanzi: '百万分之一', pinyin: 'bǎiwàn fēn zhī yī', unit: 'ppm', usage: 'Konsentrasi kecil' },
  { hanzi: '百分之', pinyin: 'bǎi fēn zhī', unit: '%', usage: 'Persentase (air, abu, sulfur)' },
  { hanzi: '大卡每公斤', pinyin: 'dàkǎ měi gōngjīn', unit: 'kcal/kg', usage: 'Nilai kalor batubara' },
  { hanzi: '兆焦每千克', pinyin: 'zhàojiāo měi qiānkè', unit: 'MJ/kg', usage: 'Nilai kalor' },
  { hanzi: '毫米平方每秒 / 厘斯', pinyin: 'háomǐ píngfāng měi miǎo / lísī', unit: 'mm²/s / cSt', usage: 'Viskositas oli' },
  { hanzi: '毫克氢氧化钾每克', pinyin: 'háokè qīngyǎnghuàjiǎ měi kè', unit: 'mgKOH/g', usage: 'Angka asam oli' },
  { hanzi: '千伏', pinyin: 'qiānfú', unit: 'kV', usage: 'Tegangan tembus oli trafo' },
];

// === BAB 12.1: 9 Langkah & Dokumen Pengadaan ===
export const PROCUREMENT_STEPS = [
  { step: 1, stage: 'Permintaan', hanzi: '请购', pinyin: 'qǐnggòu', doc: 'Purchase Requisition (请购单)' },
  { step: 2, stage: 'Spesifikasi', hanzi: '技术规格确认', pinyin: 'jìshù guīgé quèrèn', doc: 'Technical specification (技术规格书)' },
  { step: 3, stage: 'Anggaran', hanzi: '预算检查', pinyin: 'yùsuàn jiǎnchá', doc: 'Budget check (预算科目)' },
  { step: 4, stage: 'Persetujuan', hanzi: '审批', pinyin: 'shěnpī', doc: 'Approval (审批单)' },
  { step: 5, stage: 'Penawaran', hanzi: '询价 / 招标', pinyin: 'xúnjià / zhāobiāo', doc: 'RFQ atau tender' },
  { step: 6, stage: 'Evaluasi', hanzi: '比价评标', pinyin: 'bǐjià píngbiāo', doc: 'Bid comparison (比价表)' },
  { step: 7, stage: 'Kontrak', hanzi: '合同 / 订单', pinyin: 'hétong / dìngdān', doc: 'Kontrak atau PO' },
  { step: 8, stage: 'Penerimaan', hanzi: '到货验收', pinyin: 'dàohuò yànshōu', doc: 'Berita acara penerimaan (验收单)' },
  { step: 9, stage: 'Pembayaran', hanzi: '付款', pinyin: 'fùkuǎn', doc: 'Permohonan pembayaran (付款申请)' },
];

// === BAB 13.4: Teknik Penerjemahan, Beda Struktur & Simbol Catatan Cepat ===
export const STRUCTURE_DIFFS = [
  { zh: 'Subjek sering dihilangkan', id: 'Subjek biasanya disebut; tanyakan bila ragu' },
  { zh: 'Keterangan waktu dan tempat sebelum kata kerja', id: 'Keterangan umumnya di belakang' },
  { zh: 'Kalimat panjang tanpa konjungsi; sebab-akibat tersirat', id: 'Perlu dijelaskan dengan "karena, sehingga, namun"' },
  { zh: 'Tidak ada penanda jamak', id: 'Perlu konteks untuk "beberapa, semua"' },
  { zh: 'Banyak istilah empat karakter (安全第一，预防为主)', id: 'Terjemahkan maknanya, bukan kata per kata' },
];

export const INTERPRETER_SYMBOLS = [
  { symbol: '↑', meaning: 'Naik / meningkat' },
  { symbol: '↓', meaning: 'Turun / berkurang' },
  { symbol: '→', meaning: 'Menuju / menyebabkan' },
  { symbol: '✓', meaning: 'Selesai / normal / lolos' },
  { symbol: '✗', meaning: 'Belum / rusak / gagal' },
];

export const INTERPRETER_STEPS = [
  'Dengar dan tangkap struktur: siapa, apa, di mana, berapa, kapan.',
  'Catat angka, satuan, nama alat, tanggal menggunakan simbol cepat (↑ ↓ → ✓ ✗).',
  'Ringkas dan susun ulang sesuai tata bahasa bahasa tujuan.',
  'Terjemahkan dalam orang pertama ("Saya ingin ...", bukan "Beliau ingin ...").',
  'Hentikan bila perlu: 不好意思，我先翻译一下。(Bù hǎoyìsi, wǒ xiān fānyì yíxià.)',
  'Verifikasi angka penting: 三百五十兆瓦，对吗？ (Sān bǎi wǔshí zhàowǎ, duì ma?)',
];

// === BAB 13.5A: Substitution Drill Interaktif ===
export interface SubstitutionSlotOption {
  label: string;
  zh: string;
  py: string;
  id: string;
}

export const SUBSTITUTION_DRILL = {
  intro: 'Ganti 4 slot pada kerangka kalimat laporan masalah berikut lalu ucapkan dengan keras!',
  slots: {
    unit: [
      { label: 'Unit 2', zh: '二号机', py: 'èr hào jī', id: 'Unit 2' },
      { label: 'Boiler 1', zh: '一号炉', py: 'yī hào lú', id: 'Boiler 1' },
      { label: 'Belt 3', zh: '三号皮带', py: 'sān hào pídài', id: 'Belt 3' },
      { label: 'Sistem RO', zh: '反渗透', py: 'fǎnshèntòu', id: 'RO' },
    ] as SubstitutionSlotOption[],
    part: [
      { label: 'ID fan', zh: '引风机', py: 'yǐnfēngjī', id: 'ID fan' },
      { label: 'Roller', zh: '托辊', py: 'tuōgǔn', id: 'roller' },
      { label: 'Soot blower', zh: '吹灰器', py: 'chuīhuīqì', id: 'soot blower' },
      { label: 'Delta P', zh: '压差', py: 'yāchā', id: 'delta P' },
    ] as SubstitutionSlotOption[],
    issue: [
      { label: 'Getaran agak tinggi', zh: '振动偏高', py: 'zhèndòng piān gāo', id: 'getarannya agak tinggi' },
      { label: 'Suara abnormal', zh: '有异响', py: 'yǒu yìxiǎng', id: 'bunyinya tidak normal' },
      { label: 'Macet / seret', zh: '卡涩', py: 'kǎsè', id: 'macet' },
      { label: 'Agak tinggi', zh: '偏高', py: 'piān gāo', id: 'agak tinggi' },
    ] as SubstitutionSlotOption[],
    team: [
      { label: 'Perawatan', zh: '检修', py: 'jiǎnxiū', id: 'tim perawatan' },
      { label: 'Fuel', zh: '燃料部', py: 'ránliàobù', id: 'bagian fuel' },
      { label: 'I&C / Rèkòng', zh: '热控', py: 'rèkòng', id: 'tim instrumen & kontrol' },
      { label: 'Kimia', zh: '化学', py: 'huàxué', id: 'tim kimia' },
    ] as SubstitutionSlotOption[],
  },
};

