// Jalankan query buatan sendiri; bila diberi nomor soal, hasilnya dibandingkan dengan solusi.
//   npm run coba -- 7.2 jawaban.sql      dataset dipilih otomatis sesuai soalnya
//   npm run coba -- bank jawaban.sql     dataset saja: kecil, toko, bank, atau besar (membuat data besar butuh ±30 detik)
// Semuanya berjalan di BEGIN ... ROLLBACK, jadi data lab tidak berubah.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { bandingkan } from '../src/banding.ts';
import { buatDbUntuk } from '../src/halaman.ts';
import { baca, cetak, jalankanBerkas, type Langkah } from '../src/konsep.ts';
import { daftarSoal } from '../src/runner.ts';

const DATASET: Record<string, string> = { kecil: 'kecil', toko: 'toko', bank: 'bank', besar: 'besar-p08' };
const [pilihan, berkas] = process.argv.slice(2);
const berhenti = (pesan: string): never => { console.error(pesan); process.exit(1); };
if (!pilihan || !berkas) berhenti('Pemakaian: npm run coba -- <nomor soal | kecil | toko | bank | besar> <berkas.sql>');

const semua = daftarSoal();
const soal = semua.find((e) => `${e.halaman}.${e.nomor}` === pilihan);
if (!soal && !DATASET[pilihan!]) berhenti(`"${pilihan}" bukan dataset atau nomor soal SQL (soal teori normalisasi tidak punya berkas SQL).`);
if (soal && (soal.copy || (soal.jenis && soal.jenis !== 'sql'))) berhenti(`Soal ${pilihan} tidak bisa dibandingkan otomatis; lihat ${soal.file}.`);

const jenis = soal ? (soal.db ?? 'kecil') : DATASET[pilihan!]!;
const jawaban = readFileSync(resolve(process.env.INIT_CWD ?? '.', berkas!), 'utf8');
const db = jenis === 'toko' ? new PGlite() : await buatDbUntuk(jenis);
if (jenis === 'toko') await db.exec(baca('data/toko.sql'));

const persiapan = soal?.setelah ? baca(semua.find((e) => e.id === soal.setelah)!.file) + ';\n' : '';
const jalan = async (sql: string) => {
  const awal = persiapan ? (await jalankanBerkas(db, persiapan, true)).length : 0;
  return (await jalankanBerkas(db, persiapan + sql, true)).slice(awal);
};
const tabel = (h: Langkah[]) => h.flatMap((x) => ('kolom' in x && x.kolom[0] !== 'QUERY PLAN' ? [x.baris] : []));

const hasil = await jalan(jawaban);
console.log(hasil.map((x) => cetak(x, 50)).join('\n\n') || '(tidak ada hasil)');

if (soal) {
  console.log(`\nSoal ${pilihan}: ${soal.soal}`);
  const solusi = tabel(await jalan(baca(soal.file)));
  const punyamu = tabel(hasil).at(-1);
  if (solusi.length === 0) console.log(`Soal ini menilai rencana eksekusi. Bandingkan sendiri dengan ${soal.file}.`);
  else if (!punyamu) console.log('Jawabanmu belum menghasilkan tabel.');
  else {
    // Sebagian solusi berisi beberapa versi query; cukup cocok dengan salah satunya.
    const beda = solusi.map((s) => bandingkan(punyamu, s)).toSorted((a, b) => a.kurang.length + a.lebih.length - b.kurang.length - b.lebih.length)[0]!;
    if (beda.sama) console.log(beda.urutanBeda ? 'COCOK, tetapi urutan barisnya berbeda dari solusi.' : 'COCOK dengan solusi.');
    else {
      console.log('BELUM COCOK.');
      for (const [judul, baris] of [['Seharusnya ada', beda.kurang], ['Seharusnya tidak ada', beda.lebih]] as const) {
        if (baris.length) console.log(`${judul} (${baris.length} baris):\n${baris.slice(0, 5).map((b) => `  ${b}`).join('\n')}`);
      }
      process.exitCode = 1;
    }
  }
}
await db.close();
