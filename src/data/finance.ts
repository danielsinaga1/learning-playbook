import type { Curriculum, Module, QAItem } from '../types';

const source = 'Basic_of_finance.pdf';
const banking = 'Neraca, uang, dan bank';
const markets = 'Pasar dan keuangan internasional';
const government = 'Keuangan publik';

export const financeChapters = [
  { id: 'neraca', start: 4 }, { id: 'uang', start: 7 }, { id: 'operasi', start: 33 },
  { id: 'risiko', start: 39 }, { id: 'pasar', start: 48 }, { id: 'bop', start: 62 },
  { id: 'kurs', start: 72 }, { id: 'pajak', start: 79 },
] as const;
export const financePageCount = 86;

// Sampul, halaman judul, dan daftar isi dapat dibaca dari modul pertama.
export function financeChapterAt(page: number) {
  return financeChapters.findLast((chapter) => page >= chapter.start) ?? financeChapters[0];
}

export function quiz(id: string, q: string, options: string[], answer: number, explanation: string, context?: string): QAItem {
  return {
    id: 'FIN-' + id, q, mcq: { options, answer },
    prompt: context ? [{ type: 'p', text: context }] : undefined,
    a: [{ type: 'p', text: explanation }],
  };
}

export function lesson(
  id: typeof financeChapters[number]['id'], track: string, title: string, summary: string,
  concept: string, head: string[], rows: string[][], example: string, items: QAItem[], language: 'id' | 'en' = 'id',
): Module {
  const en = language === 'en';
  const i = financeChapters.findIndex((chapter) => chapter.id === id);
  const pages = `${i === 0 ? 1 : financeChapters[i].start}–${(financeChapters[i + 1]?.start ?? financePageCount + 1) - 1}`;
  const reading = i === 0 ? (en ? 'Front matter & chapter 1' : 'Bagian awal & Bab 1') : (en ? 'Full chapter' : 'Bab lengkap');
  return {
    id, code: '', title, summary, track, source,
    blocks: [
      { type: 'p', text: concept },
      { type: 'table', head, rows },
      { type: 'callout', tone: 'tip', title: en ? 'Worked example' : 'Contoh hitungan', text: example },
      { type: 'h', text: en ? 'Check your understanding' : 'Uji pemahaman' },
      { type: 'qa', items },
      { type: 'h', text: reading + (en ? ' · pp. ' : ' · hlm. ') + pages },
    ],
  };
}

export const finance: Curriculum = {
  language: 'id',
  id: 'finance', title: 'Dasar Keuangan (Basics of Finance)', short: 'Dasar Keuangan',
  monogram: 'Fi', hue: 'green', sources: [source],
  description: 'Pelajari perjalanan uang dari neraca usaha hingga anggaran pemerintah. Baca 86 halaman dalam bahasa Indonesia dan Inggris, lalu uji pemahaman dengan contoh dan kuis.',
  tracks: [banking, markets, government].map(title => ({ title })),
  intro: [{ type: 'p', text: 'Setiap modul berisi ringkasan, contoh rupiah ilustratif, latihan, dan bacaan lengkap dari **Basics of Finance** (Corvinus University of Budapest, 2018). Contoh pasar, peraturan, dan perpajakan mengikuti konteks buku tahun 2018. Nama, simbol, dan rujukan asli dapat diperiksa di PDF.' }],
  modules: [
    lesson('neraca', banking, 'Membaca neraca dan mencatat transaksi',
      'Bedakan aset, utang, dan ekuitas dengan mengikuti pembelian barang secara kredit.',
      '**Neraca** menunjukkan posisi keuangan pada satu tanggal. Aset adalah sumber daya yang dikuasai usaha. Setelah dikurangi kewajiban, sisanya merupakan hak pemilik atau ekuitas. Setiap transaksi harus menjaga persamaan **aset = kewajiban + ekuitas**. Ikuti perubahan neraca sebuah toko dalam juta rupiah.',
      ['Peristiwa', 'Aset', 'Kewajiban', 'Ekuitas'], [
        ['Pemilik menyetor 10', 'Kas 10', '0', '10'],
        ['Beli stok 4 secara kredit', 'Kas 10 + stok 4', '4', '10'],
        ['Bayar pemasok 3', 'Kas 7 + stok 4', '1', '10'],
      ],
      'Toko menjual semua stok seharga Rp5 juta tunai. Kas menjadi Rp12 juta dan stok habis. Laba Rp1 juta menambah ekuitas menjadi Rp11 juta. Neraca tetap seimbang karena 12 = 1 + 11.',
      [
        quiz('01', 'Saat stok dibeli secara kredit, apa yang bertambah?', ['Kas dan laba usaha', 'Persediaan dan utang', 'Utang dan laba usaha', 'Kas dan modal pemilik'], 1, 'Barang sudah diterima dan tagihan masih harus dibayar. Belum ada penjualan.'),
        quiz('02', 'Setelah penjualan, toko melunasi sisa utang. Berapa ekuitasnya?', ['Rp10 juta', 'Rp12 juta', 'Rp11 juta', 'Rp9 juta'], 2, 'Kas dan utang sama-sama turun Rp1 juta. Aset bersih tetap Rp11 juta.', 'Toko memiliki kas Rp12 juta dan utang Rp1 juta, tanpa aset atau kewajiban lain.'),
      ]),
    lesson('uang', banking, 'Dari uang logam ke simpanan bank',
      'Telusuri bagaimana kredit menciptakan saldo rekening dan bagaimana pelunasan menguranginya.',
      'Uang berfungsi sebagai alat tukar, satuan hitung, dan penyimpan nilai. Dalam sistem **uang fiat**, pemegang uang tidak berhak menukarnya dengan emas pada rasio tetap. Untuk memahami uang modern, tanyakan siapa penerbitnya dan siapa yang memegang klaim.',
      ['Bentuk uang', 'Penerbit', 'Pemegang dalam contoh'], [
        ['Uang kertas', 'Bank sentral', 'Pembeli di toko'],
        ['Saldo giro', 'Bank komersial', 'Pemilik toko'],
        ['Saldo cadangan', 'Bank sentral', 'Bank yang menyelesaikan transfer antarbank'],
      ],
      'Bank mengkredit rekening toko Rp20 juta saat mencairkan pinjaman. Di neraca bank, tagihan kredit dan kewajiban simpanan masing-masing naik Rp20 juta. Jika toko membayar pemasok di bank lain, kedua bank perlu menyelesaikan transfer. Kebutuhan likuiditas dan modal membatasi penyaluran kredit.',
      [
        quiz('03', 'Saldo giro milik toko tercatat sebagai apa bagi bank?', ['Kewajiban', 'Pendapatan', 'Modal', 'Persediaan'], 0, 'Bank berkewajiban memenuhi instruksi pembayaran nasabah atas saldo tersebut.'),
        quiz('04', 'Toko membayar pokok Rp3 juta dari rekening itu tanpa transaksi lain. Berapa saldo tersisa?', ['Rp23 juta', 'Rp3 juta', 'Rp20 juta', 'Rp17 juta'], 3, 'Saldo giro dan pokok pinjaman sama-sama turun dari Rp20 juta menjadi Rp17 juta.', 'Saldo giro setelah pencairan pinjaman adalah Rp20 juta.'),
      ]),
    lesson('operasi', banking, 'Cara bank menghimpun dan menyalurkan dana',
      'Hitung selisih bunga kredit dan biaya dana.',
      'Dari sudut pandang bank, operasi **pasif** menghimpun dana dan operasi **aktif** menyalurkan kredit. Perhatikan siapa yang membayar bunga dan kapan dana harus tersedia kembali.',
      ['Produk', 'Posisi bank', 'Arus bunga'], [
        ['Deposito nasabah', 'Berutang kepada deposan', 'Membayar bunga'],
        ['Pinjaman antarbank yang diterima', 'Berutang kepada bank lain', 'Membayar bunga'],
        ['Kredit usaha', 'Memiliki tagihan kepada usaha', 'Menerima bunga'],
      ],
      'Selama setahun penuh bank menerima bunga 9% atas kredit Rp100 juta dan membayar 4% atas deposito Rp100 juta. Pendapatan bunga bersih Rp9 juta − Rp4 juta = Rp5 juta. Biaya pegawai dan kerugian kredit masih harus diperhitungkan untuk mengetahui laba.',
      [
        quiz('05', 'Mana yang termasuk operasi aktif bank?', ['Menerima deposito', 'Meminjam dari bank lain', 'Memberi kredit usaha', 'Menghimpun giro'], 2, 'Kredit usaha menimbulkan aset berupa tagihan kepada peminjam.'),
        quiz('06', 'Jika bunga deposito menjadi 6% sepanjang tahun, berapa pendapatan bunga bersihnya?', ['Rp5 juta', 'Rp3 juta', 'Rp6 juta', 'Rp9 juta'], 1, 'Bunga kredit Rp9 juta dikurangi beban deposito Rp6 juta menghasilkan Rp3 juta.', 'Bank menyalurkan kredit Rp100 juta dengan bunga 9% per tahun dan menghimpun deposito Rp100 juta.'),
      ]),
    lesson('risiko', banking, 'Risiko bank dan fungsi pengawasan',
      'Bedakan kekurangan kas, kerugian kredit, dan perubahan pendapatan bunga.',
      'Bank dapat mendanai kredit jangka panjang dengan simpanan yang bisa ditarik lebih cepat. Perbedaan jatuh tempo ini membuat bank membutuhkan aset likuid. Modal menyerap kerugian. Pengawasan perbankan menilai kedua kemampuan tersebut secara terpisah.',
      ['Risiko', 'Contoh', 'Cara mengurangi risiko'], [
        ['Kredit', 'Debitur gagal membayar', 'Menilai kemampuan bayar'],
        ['Likuiditas', 'Banyak penarikan serentak', 'Menjaga aset yang mudah dicairkan'],
        ['Suku bunga', 'Biaya dana naik lebih dulu', 'Menyelaraskan waktu penyesuaian bunga'],
        ['Operasional', 'Transfer terproses dua kali', 'Rekonsiliasi transaksi'],
      ],
      'Kredit berbunga tetap dibiayai deposito berbunga mengambang Rp200 juta. Kenaikan 100 basis poin berarti kenaikan 1 poin persentase. Bila berlaku setahun penuh, biaya tambahan mencapai 1% × Rp200 juta = Rp2 juta.',
      [
        quiz('07', 'Aset bank melebihi utangnya, tetapi kas hari ini kurang untuk penarikan. Risiko apa yang muncul?', ['Kredit', 'Nilai tukar', 'Operasional', 'Likuiditas'], 3, 'Tagihan yang baru jatuh tempo tahun depan belum tentu bisa segera dicairkan.'),
        quiz('08', 'Jika kenaikannya hanya 50 basis poin selama setahun, berapa biaya tambahan?', ['Rp1 juta', 'Rp2 juta', 'Rp10 juta', 'Rp100 ribu'], 0, '50 basis poin sama dengan 0,5 poin persentase. Kalikan 0,005 dengan Rp200 juta.', 'Bunga deposito mengambang senilai Rp200 juta naik dan saldo tetap sepanjang tahun.'),
      ]),
    lesson('pasar', markets, 'Obligasi, saham, dan derivatif',
      'Bandingkan hak pemegang instrumen dan bedakan kupon dari imbal hasil.',
      'Di pasar perdana, penerbit menawarkan efek baru. Di pasar sekunder, investor memperdagangkan efek yang sudah terbit. Di bursa, order beli dan jual dapat bertemu jika harga yang bersedia dibayar pembeli setidaknya sama dengan harga yang diminta penjual.',
      ['Instrumen', 'Hak atau kewajiban', 'Hal yang perlu diperiksa'], [
        ['Obligasi', 'Klaim atas pembayaran sesuai kontrak', 'Peringkat kredit menilai risiko gagal bayar tanpa menjamin pelunasan'],
        ['Saham biasa', 'Kepemilikan sebagian perusahaan', 'Dividen bergantung pada keputusan pembagian laba'],
        ['Forward', 'Kewajiban bertransaksi kelak pada harga yang disepakati', 'Nilainya berubah mengikuti harga aset acuan'],
        ['Opsi beli', 'Hak membeli pada harga pelaksanaan', 'Pembeli membayar premi untuk hak tersebut'],
      ],
      'Obligasi bernominal Rp1 juta membayar kupon 8% atau Rp80.000 per tahun. Jika dibeli Rp960.000, imbal hasil kupon berjalan adalah 80.000 ÷ 960.000 ≈ 8,33%. Perhitungan ini belum memasukkan selisih harga saat pelunasan.',
      [
        quiz('09', 'Jika harga naik ke Rp1,25 juta dan kupon tetap, berapa imbal hasil berjalan?', ['8%', '6,4%', '10%', '8,33%'], 1, 'Rp80.000 dibagi Rp1.250.000 menghasilkan 0,064. Harga yang lebih tinggi menurunkan imbal hasil berjalan.', 'Obligasi bernominal Rp1 juta membayar kupon tahunan 8%.'),
        quiz('10', 'Instrumen mana yang memberi pembeli hak untuk memilih apakah akan membeli aset acuan?', ['Forward', 'Obligasi', 'Opsi beli', 'Saham biasa'], 2, 'Pemegang opsi beli bisa membiarkan hak berakhir tanpa menggunakannya. Premi tetap menjadi biaya.'),
      ]),
    lesson('bop', markets, 'Mencatat neraca pembayaran',
      'Pisahkan nilai perdagangan dari cara pembayaran antarnegara.',
      '**Balance of payments (BoP)** mencatat transaksi penduduk suatu ekonomi dengan pihak nonresiden selama satu periode. Residensi mengikuti pusat kegiatan ekonomi. Untuk setiap transaksi, cari apa yang berpindah dan apa imbalannya.',
      ['Akun', 'Isi', 'Contoh'], [
        ['Transaksi berjalan', 'Barang, jasa, pendapatan primer dan sekunder', 'Ekspor jasa perangkat lunak'],
        ['Modal', 'Transfer modal dan aset nonfinansial nonproduksi', 'Penghapusan utang atas kesepakatan kedua pihak'],
        ['Finansial', 'Perubahan aset dan kewajiban finansial eksternal', 'Kenaikan saldo di bank luar negeri'],
      ],
      'Toko mengekspor barang USD 1.000 dan menerima pembayaran di rekening luar negeri. Ekspor dicatat sebagai kredit USD 1.000. Kenaikan aset simpanan luar negeri dicatat sebagai debit USD 1.000. Kedua catatan menjelaskan satu penjualan.',
      [
        quiz('11', 'Jika pembeli baru membayar bulan depan, apa pasangan pencatatan ekspor saat barang berpindah kepemilikan?', ['Impor barang dagang', 'Penerimaan bunga pinjaman', 'Transfer modal ke luar negeri', 'Kenaikan piutang dagang'], 3, 'Eksportir memiliki klaim kepada pembeli nonresiden sampai tagihan dibayar.'),
        quiz('12', 'Ekspor barang USD 1.000 dan impor barang USD 650. Berapa saldo perdagangan barang?', ['Surplus USD 350', 'Defisit USD 350', 'Surplus USD 1.650', 'Seimbang (USD 0)'], 0, 'Nilai ekspor dikurangi impor adalah USD 350. Saldo transaksi berjalan juga memperhitungkan jasa dan pendapatan.'),
      ]),
    lesson('kurs', markets, 'Membaca kurs valuta asing',
      'Hitung dampak perubahan kurs pada tagihan impor.',
      'Jika kurs dinyatakan dalam rupiah per dolar AS, angka yang naik berarti diperlukan lebih banyak rupiah untuk membeli satu dolar. Rupiah mengalami **depresiasi**. Importir yang membeli dolar menambah permintaan dolar, sedangkan eksportir yang menukar penerimaan dolar menambah penawarannya.',
      ['Sistem kurs', 'Cara kerja'], [
        ['Mengambang', 'Harga bergerak mengikuti permintaan dan penawaran pasar.'],
        ['Tetap', 'Otoritas mempertahankan nilai acuan, misalnya dengan transaksi cadangan devisa.'],
        ['Mengambang terkendali', 'Pasar membentuk kurs dan otoritas dapat melakukan intervensi.'],
      ],
      'Tagihan USD 500 pada kurs Rp15.000 per dolar bernilai Rp7,5 juta. Ketika kurs menjadi Rp16.000, biaya naik menjadi Rp8 juta. Jika toko sudah mengunci kurs Rp15.200 lewat forward, biaya kontraknya Rp7,6 juta meskipun kurs pasar berubah.',
      [
        quiz('13', 'Kurs turun dari Rp16.000 ke Rp15.500 per dolar. Apa yang terjadi pada rupiah?', ['Depresiasi', 'Apresiasi', 'Tidak berubah', 'Kehilangan separuh nilai'], 1, 'Satu dolar kini dapat dibeli dengan rupiah lebih sedikit.'),
        quiz('14', 'Jika kurs pasar saat jatuh tempo Rp15.000, berapa selisih biaya forward terhadap pasar?', ['Lebih murah Rp100.000', 'Tidak ada selisih', 'Lebih mahal Rp100.000', 'Lebih mahal Rp200.000'], 2, 'Selisih Rp200 dikalikan USD 500. Kontrak memberi kepastian biaya meskipun harga pasar bisa lebih murah.', 'Toko sepakat membeli USD 500 melalui forward dengan kurs Rp15.200 per dolar.'),
      ]),
    lesson('pajak', government, 'Fungsi pemerintah dan perpajakan',
      'Kenali tujuan belanja publik dan hitung pajak progresif bertingkat.',
      'Pemerintah mengalokasikan sumber daya untuk layanan publik, memengaruhi distribusi pendapatan melalui pajak dan transfer, serta membantu menstabilkan kegiatan ekonomi. Saat menilai pajak, bedakan asas manfaat yang diterima dari asas kemampuan membayar.',
      ['Konsep', 'Pertanyaan yang dijawab'], [
        ['Dasar pengenaan', 'Nilai apa yang dikenai pajak?'],
        ['Tarif marginal', 'Berapa tarif untuk satu rupiah tambahan pada lapisan ini?'],
        ['Tarif rata-rata', 'Berapa total pajak dibagi seluruh dasar pengenaan?'],
      ],
      'Dalam skema fiktif, Rp50 juta pertama dikenai 5% dan sisanya 10%. Untuk dasar Rp80 juta, pajak = Rp2,5 juta + Rp3 juta = Rp5,5 juta. Tarif rata-rata 6,875% dan tarif marginal 10%. Angka ini hanya untuk latihan.',
      [
        quiz('15', 'Jika dasar pengenaan naik dari Rp80 juta ke Rp90 juta, berapa tambahan pajak?', ['Rp1 juta', 'Rp500 ribu', 'Rp9 juta', 'Rp6,5 juta'], 0, 'Seluruh tambahan Rp10 juta berada pada lapisan 10%. Total pajak menjadi Rp6,5 juta.', 'Dalam skema latihan, tarifnya 5% untuk Rp50 juta pertama dan 10% untuk sisanya.'),
        quiz('16', 'Kebijakan apa yang paling langsung bertujuan meredistribusi pendapatan?', ['Menerbitkan obligasi pemerintah', 'Menetapkan jam perdagangan bursa', 'Mencetak uang kertas untuk bank', 'Memberi bantuan tunai bagi keluarga miskin'], 3, 'Transfer terarah menambah pendapatan yang dapat digunakan oleh kelompok penerima.'),
      ]),
  ],
};
