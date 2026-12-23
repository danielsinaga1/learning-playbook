import { callout, code, heading, paragraph, practice, references, table } from './lesson-kit';
import { details, hitung, kuis, list, type ModulSqp, soalHalaman, soalSql, soalTeori, sqlPracticeSource, TRACK_SQP } from './sql-practice-kit';

/* Track "SQL Master Practice: 180 Soal Teruji", halaman 11-19. */

const base = { track: TRACK_SQP, source: sqlPracticeSource };

const optimasi: ModulSqp = {
  ...base,
  id: 'sp-optimasi-query',
  title: 'Practice 11–12: Optimasi JOIN, Subquery, Filter, Sort & Agregasi (17 Soal)',
  summary: 'Nested loop, hash join, dan merge join; outer join reduction; subquery terkorelasi ke JOIN; IN vs EXISTS dan NOT IN; join elimination; SARGable; OR vs IN; ORDER BY dengan index; DISTINCT vs GROUP BY; index ekspresi; predicate pushdown; dan optimasi agregasi.',
  duration: '2,5 jam', level: 'Hard',
  blocks: [
    paragraph('Teorinya ada di [Optimasi JOIN & Query](#sql.sql-optimasi-join-query). Data besarnya sama dengan [Practice 8–10](#sql.sp-performa-index-plan). Beberapa rencana menunjukkan optimasi otomatis di PostgreSQL 18–19 yang membuat sebagian saran lama tidak lagi diperlukan; saran itu tetap penting untuk database lain dan versi lama.'),
    table(['Algoritma join', 'Cocok saat', 'Ciri di rencana'], [
      ['Nested Loop', 'Sisi luar sedikit baris, sisi dalam punya index pada kunci join', '`loops=N` di node dalam'],
      ['Hash Join', 'Banyak baris di kedua sisi, tanpa urutan', 'Node `Hash` di salah satu sisi'],
      ['Merge Join', 'Kedua sisi sudah terurut pada kunci join (index), atau hasil diminta terurut', '`Merge Cond`, tanpa Sort tambahan'],
    ]),
    callout('info', 'Optimasi otomatis yang terlihat di lab (PostgreSQL 19)', 'LEFT JOIN ke kolom unik yang tidak dipakai dihapus (11.8); LEFT JOIN dengan filter di tabel kanan diubah menjadi inner join (11.2); OR pada kolom yang sama diubah menjadi = ANY (12.2); NOT IN pada kolom NOT NULL diubah menjadi anti join (11.6); agregasi dilakukan sebagian sebelum join (11.3).'),
    callout('warn', 'Koreksi terhadap sumber: DISTINCT vs GROUP BY', 'Tabel di sumber menyebut DISTINCT lebih cepat untuk sekadar menghapus duplikat. Di PostgreSQL keduanya menghasilkan rencana yang identik (soal 12.5). Pilih berdasarkan maksud, bukan kecepatan.'),
    heading('Halaman 11: JOIN & Subquery Optimization'),
    ...soalHalaman(11),
    heading('Halaman 12: Filtering, Sorting & Aggregation Optimization'),
    ...soalHalaman(12),
    ...kuis(
      ['SQP-21', 'Mengapa `WHERE EXTRACT(YEAR FROM order_date) = 2024` tidak memakai index pada order_date?', 'Index menyimpan nilai order_date apa adanya, bukan hasil EXTRACT. Fungsi pada kolom membuat kondisi tidak SARGable. Tulis sebagai rentang `order_date >= DATE \'2024-01-01\' AND order_date < DATE \'2025-01-01\'`.'],
      ['SQP-22', 'Untuk mengambil nilai unik dept_id, mana yang lebih cepat di PostgreSQL: DISTINCT atau GROUP BY?', 'Keduanya menghasilkan rencana identik (HashAggregate dengan Group Key yang sama). Pilih DISTINCT untuk menghapus duplikat dan GROUP BY bila butuh agregat.'],
      ['SQP-23', 'Kapan PostgreSQL menghapus sebuah join dari rencana?', 'Saat LEFT JOIN menuju kolom unik dan tidak ada kolom tabel kanan yang dipakai, karena hasilnya pasti sama dengan tanpa join. INNER JOIN tidak dihapus karena ia bisa membuang baris yang tidak punya pasangan.'],
      ['SQP-24', 'Filter `amount > 9990` ditulis di luar subquery yang berisi ROW_NUMBER() OVER (PARTITION BY customer_id ...). Mengapa filter itu tidak didorong ke dalam?', 'Menyaring baris sebelum window dihitung akan mengubah nomor urut (rn). Hanya filter pada kolom PARTITION BY yang aman didorong, karena ia membuang partisi utuh.'],
    ),
    ...practice('sp-optimasi', [
      'Untuk soal 11.3, paksa hash join dengan `SET enable_nestloop = off` di PostgreSQL sungguhan dan bandingkan cost-nya.',
      'Tulis ulang soal 11.9 versi "sebelum" agar join ke order_items menghasilkan jumlah yang salah (dua item per pesanan).',
    ]),
    references(
      ['PostgreSQL: Planner/Optimizer', 'https://www.postgresql.org/docs/current/planner-optimizer.html'],
      ['PostgreSQL: Indexes on Expressions', 'https://www.postgresql.org/docs/current/indexes-expressional.html'],
    ),
  ],
};

const produksi: ModulSqp = {
  ...base,
  id: 'sp-database-besar-produksi',
  title: 'Practice 13–14: Database Besar & Optimasi Produksi (18 Soal)',
  summary: 'Range partition dan partition pruning, keyset pagination, materialized view, tabel ringkasan, batch update, sharding, COPY, deadlock dan urutan kunci, SKIP LOCKED, timeout transaksi, konfigurasi connection pool, N+1, round trip, dan alur debug query produksi.',
  duration: '3 jam', level: 'Hard',
  blocks: [
    paragraph('Teorinya ada di [Database Besar](#sql.sql-database-besar), [Transaksi & Konkurensi](#sql.transaksi-konkurensi), dan [Performa di Produksi](#sql.sql-performa-produksi).'),
    paragraph('Beberapa soal halaman 14 butuh dua koneksi sekaligus (deadlock, contention), sesuatu yang tidak bisa dijalankan PGlite. Di sini soalnya ditulis sebagai skenario. Rekaman aslinya dengan dua sesi PostgreSQL ada di [Transaksi & Konkurensi](#sql.transaksi-konkurensi), dan uji 100 transfer paralel dengan Java ada di [Konteks DANA](#interview.hr-dana-domain).'),
    callout('warn', 'Koreksi dan beda dialek', 'Contoh partisi di sumber (`PARTITION BY RANGE (YEAR(order_date)) (PARTITION p2024 VALUES LESS THAN (2025) ...)`) adalah sintaks MySQL; PostgreSQL memakai partisi deklaratif (soal 13.1). Query cache MySQL yang disebut sebagai contoh caching sudah dihapus sejak MySQL 8.0. Perintah refresh yang benar adalah REFRESH MATERIALIZED VIEW. SHOW ENGINE INNODB STATUS khusus MySQL; di PostgreSQL deadlock tercatat di log server dan bisa dipantau lewat pg_locks dan pg_stat_activity.'),
    table(['Masalah', 'Teknik', 'Soal'], [
      ['Tabel tumbuh terus berdasarkan waktu', 'Range partition + pruning', '13.1, 13.2'],
      ['Halaman dalam lambat', 'Keyset pagination', '13.3'],
      ['Laporan berat dibuka berkali-kali', 'Materialized view, tabel ringkasan, cache', '13.5, 13.6'],
      ['Ubah jutaan baris', 'Batch per potongan dengan COMMIT per batch', '13.7'],
      ['Satu server tidak cukup', 'Sharding dengan kunci shard', '13.8'],
      ['Impor besar', 'COPY ke staging, validasi, lalu pindahkan', '13.9'],
      ['Deadlock, contention, transaksi panjang', 'Urutan kunci, SKIP LOCKED, timeout', '14.1–14.3'],
      ['Terlalu banyak query kecil', 'Batch/JOIN, = ANY(array), JSON agregat', '14.5, 14.7'],
    ]),
    heading('Halaman 13: Large Database Optimization'),
    ...soalHalaman(13),
    heading('Halaman 14: Production-Level Optimization'),
    ...soalHalaman(14),
    details('Bukti N+1: jumlah round trip (labs/sql-practice/test/n-plus-1.test.ts)', [
      code('labs/sql-practice/test/n-plus-1.test.ts', `import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { PGlite } from '@electric-sql/pglite';
import { buatDb } from '../src/db.ts';

// Pembungkus yang menghitung round trip ke database, seperti yang terlihat di log ORM.
let db: PGlite;
let roundTrip = 0;
const query = async <T>(sql: string, params: unknown[] = []) => {
  roundTrip += 1;
  return (await db.query<T>(sql, params)).rows;
};

before(async () => { db = await buatDb(); });
after(async () => { await db.close(); });

type Nasabah = { customer_id: number; name: string };
type Pesanan = { customer_id: number; order_id: number };

async function versiLoop() {
  const nasabah = await query<Nasabah>('SELECT customer_id, name FROM customers ORDER BY customer_id');
  const hasil = new Map<number, number[]>();
  for (const n of nasabah) {                                         // 1 query per nasabah: N+1
    const pesanan = await query<Pesanan>('SELECT customer_id, order_id FROM orders WHERE customer_id = $1', [n.customer_id]);
    hasil.set(n.customer_id, pesanan.map((p) => p.order_id).sort());
  }
  return hasil;
}

async function versiBatch() {
  const nasabah = await query<Nasabah>('SELECT customer_id, name FROM customers ORDER BY customer_id');
  const pesanan = await query<Pesanan>('SELECT customer_id, order_id FROM orders WHERE customer_id = ANY($1)',
    [nasabah.map((n) => n.customer_id)]);                            // satu query untuk semua id
  const hasil = new Map<number, number[]>(nasabah.map((n) => [n.customer_id, []]));
  for (const p of pesanan) hasil.get(p.customer_id)!.push(p.order_id);
  for (const v of hasil.values()) v.sort();
  return hasil;
}

async function versiJoin() {
  const baris = await query<{ customer_id: number; order_id: number | null }>(
    \`SELECT c.customer_id, o.order_id
     FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id
     ORDER BY c.customer_id, o.order_id\`);
  const hasil = new Map<number, number[]>();
  for (const b of baris) {
    if (!hasil.has(b.customer_id)) hasil.set(b.customer_id, []);
    if (b.order_id !== null) hasil.get(b.customer_id)!.push(b.order_id);
  }
  return hasil;
}

test('loop menjalankan 1 + N query; batch 2 query; join 1 query; hasilnya sama', async () => {
  roundTrip = 0;
  const loop = await versiLoop();
  assert.equal(roundTrip, 1 + 5);                                    // 5 nasabah

  roundTrip = 0;
  const batch = await versiBatch();
  assert.equal(roundTrip, 2);

  roundTrip = 0;
  const join = await versiJoin();
  assert.equal(roundTrip, 1);

  assert.deepEqual(batch, loop);
  assert.deepEqual(join, loop);
  assert.deepEqual(loop.get(1), [1, 2]);
  assert.deepEqual(loop.get(5), []);                                // Euis belum pernah memesan
});`, 'ts'),
    ]),
    ...kuis(
      ['SQP-25', 'Mengapa `WHERE EXTRACT(MONTH FROM sale_date) = 3` pada tabel berpartisi bulanan membaca semua partisi?', 'Partition pruning hanya terjadi bila kondisi membandingkan kunci partisi secara langsung dengan nilai. Fungsi pada kolom menyembunyikan rentangnya; tulis `sale_date >= DATE \'2024-03-01\' AND sale_date < DATE \'2024-04-01\'`.'],
      ['SQP-26', 'Mengapa `LIMIT 20 OFFSET 40000` lambat dan apa penggantinya?', 'Database tetap membaca 40.020 baris lalu membuang 40.000. Keyset pagination (`WHERE id > id_terakhir ORDER BY id LIMIT 20`) melompat langsung lewat index sehingga hanya membaca 20 baris di halaman mana pun.'],
      ['SQP-27', 'Bagaimana mencegah deadlock pada transfer saldo antar dua akun?', 'Semua transaksi mengunci baris dalam urutan yang sama (misalnya id terkecil dulu, `SELECT ... ORDER BY id FOR UPDATE`), transaksi dibuat sependek mungkin, dan aplikasi siap mengulang transaksi yang gagal dengan SQLSTATE 40P01.'],
      ['SQP-28', 'Apa yang terjadi pada materialized view saat data baru masuk, dan bagaimana me-refresh tanpa memblokir pembaca?', 'Data baru tidak terlihat sampai REFRESH MATERIALIZED VIEW dijalankan. REFRESH ... CONCURRENTLY membiarkan pembaca tetap membaca versi lama selama refresh, dengan syarat view punya unique index.'],
    ),
    ...practice('sp-produksi', [
      'Tambahkan partisi Januari 2025 ke soal 13.1 dan buktikan sisipan tanggal 2025 tidak lagi masuk partisi default.',
      'Jalankan skenario deadlock soal 14.1 di dua sesi psql ke PostgreSQL sungguhan dan baca pesan errornya.',
    ]),
    references(
      ['PostgreSQL: Table Partitioning', 'https://www.postgresql.org/docs/current/ddl-partitioning.html'],
      ['PostgreSQL: Materialized Views', 'https://www.postgresql.org/docs/current/rules-materializedviews.html'],
      ['PostgreSQL: Explicit Locking (deadlocks)', 'https://www.postgresql.org/docs/current/explicit-locking.html'],
      ['HikariCP: About Pool Sizing', 'https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing'],
    ),
  ],
};

const desainFd: ModulSqp = {
  ...base,
  id: 'sp-desain-fd',
  title: 'Practice 15: Desain Database & Functional Dependency (10 Soal)',
  summary: 'Redundansi dan anomali insert/update/delete yang dibuktikan dengan SQL, menemukan FD, FD trivial, attribute closure, F+, aksioma Armstrong, kunci kandidat lewat closure, minimal cover, dan normalisasi ke 3NF/BCNF dengan library yang diuji.',
  duration: '90 menit', level: 'Med',
  blocks: [
    paragraph('Teorinya ada di [Desain Database & Normalisasi](#sql.desain-database-normalisasi) dan [Functional Dependency & Kunci Kandidat](#sql.sql-fd-kunci-kandidat). Soal teori (closure, kunci, minimal cover) dihitung dengan library kecil di `labs/sql-practice/src/normalisasi.ts`; setiap jawaban di bawah diperiksa oleh `test/normalisasi.test.ts`.'),
    table(['Istilah', 'Arti'], [
      ['FD X → Y', 'Nilai X menentukan nilai Y secara unik'],
      ['FD trivial', 'Y bagian dari X (A, B → A): selalu benar'],
      ['X+ (attribute closure)', 'Semua atribut yang ditentukan X'],
      ['F+ (closure FD)', 'Semua FD yang bisa diturunkan dari F'],
      ['Aksioma Armstrong', 'Refleksivitas, augmentasi, transitivitas'],
      ['Minimal cover', 'FD setara dengan sisi kanan tunggal, tanpa atribut dan FD berlebih'],
    ]),
    details('Library normalisasi (labs/sql-practice/src/normalisasi.ts)', [
      code('labs/sql-practice/src/normalisasi.ts', `/**
 * Alat bantu teori normalisasi untuk soal halaman 15-19. Atribut ditulis sebagai nama, dipisah koma:
 * fd('EmpID -> Name, DeptID'). Semua fungsi deterministik (hasil diurutkan) agar mudah diuji.
 */
export type FD = { kiri: string[]; kanan: string[] };

const urut = (xs: Iterable<string>) => [...new Set(xs)].sort();
const daftar = (s: string) => urut(s.split(',').map((x) => x.trim()).filter(Boolean));
export const fd = (s: string): FD => {
  const [kiri, kanan] = s.split('->');
  return { kiri: daftar(kiri!), kanan: daftar(kanan!) };
};
export const fds = (...s: string[]) => s.map(fd);
export const tampilFd = (f: FD) => \`\${f.kiri.join(', ')} -> \${f.kanan.join(', ')}\`;
const subset = (a: string[], b: Set<string>) => a.every((x) => b.has(x));

/** X+ : semua atribut yang ditentukan oleh X. */
export function closure(x: Iterable<string>, f: FD[]): string[] {
  const hasil = new Set(x);
  let berubah = true;
  while (berubah) {
    berubah = false;
    for (const d of f) {
      if (subset(d.kiri, hasil) && d.kanan.some((a) => !hasil.has(a))) {
        d.kanan.forEach((a) => hasil.add(a));
        berubah = true;
      }
    }
  }
  return urut(hasil);
}

/** Langkah demi langkah X+ (untuk penjelasan). */
export function jejakClosure(x: string[], f: FD[]): string[] {
  const hasil = new Set(x);
  const langkah = [\`awal: {\${urut(hasil).join(', ')}}\`];
  let berubah = true;
  while (berubah) {
    berubah = false;
    for (const d of f) {
      const baru = d.kanan.filter((a) => !hasil.has(a));
      if (subset(d.kiri, hasil) && baru.length) {
        baru.forEach((a) => hasil.add(a));
        langkah.push(\`\${tampilFd(d)} => {\${urut(hasil).join(', ')}}\`);
        berubah = true;
      }
    }
  }
  return langkah;
}

export const isTrivial = (d: FD) => d.kanan.every((a) => d.kiri.includes(a));
export const isSuperkey = (x: string[], r: string[], f: FD[]) => {
  const c = closure(x, f);
  return r.every((a) => c.includes(a));          // X+ memuat semua atribut r (boleh lebih)
};

/** Semua himpunan bagian tidak kosong, terurut berdasarkan ukuran lalu abjad. */
export function himpunanBagian(r: string[]): string[][] {
  const a = urut(r);
  const out: string[][] = [];
  for (let m = 1; m < 1 << a.length; m++) out.push(a.filter((_, i) => m & (1 << i)));
  return out.sort((p, q) => p.length - q.length || p.join().localeCompare(q.join()));
}

export function superkeys(r: string[], f: FD[]): string[][] {
  return himpunanBagian(r).filter((x) => isSuperkey(x, r, f));
}

/** Kunci kandidat = superkey minimal. */
export function candidateKeys(r: string[], f: FD[]): string[][] {
  const kunci: string[][] = [];
  for (const x of himpunanBagian(r)) {
    if (kunci.some((k) => k.every((a) => x.includes(a)))) continue;   // sudah memuat kunci lain
    if (isSuperkey(x, r, f)) kunci.push(x);
  }
  return kunci;
}

export const primeAttributes = (r: string[], f: FD[]) => urut(candidateKeys(r, f).flat());
export const nonPrimeAttributes = (r: string[], f: FD[]) => {
  const prime = new Set(primeAttributes(r, f));
  return urut(r).filter((a) => !prime.has(a));
};

/** Minimal cover: sisi kanan tunggal, tanpa atribut berlebih di kiri, tanpa FD yang redundan. */
export function minimalCover(f: FD[]): FD[] {
  let g: FD[] = f.flatMap((d) => d.kanan.map((a) => ({ kiri: [...d.kiri], kanan: [a] })));
  g = g.map((d) => {
    let kiri = [...d.kiri];
    for (const a of [...kiri]) {
      const tanpa = kiri.filter((x) => x !== a);
      if (tanpa.length && closure(tanpa, g).includes(d.kanan[0]!)) kiri = tanpa;
    }
    return { kiri, kanan: d.kanan };
  });
  const unik = new Map(g.map((d) => [tampilFd(d), d]));
  g = [...unik.values()];
  for (const d of [...g]) {
    const sisa = g.filter((x) => x !== d);
    if (closure(d.kiri, sisa).includes(d.kanan[0]!)) g = sisa;
  }
  return g.sort((p, q) => tampilFd(p).localeCompare(tampilFd(q)));
}

/** FD yang berlaku pada sub-relasi ri (diturunkan dari f), dalam bentuk minimal cover. */
export function proyeksiFd(ri: string[], f: FD[]): FD[] {
  const hasil: FD[] = [];
  for (const x of himpunanBagian(ri)) {
    const kanan = closure(x, f).filter((a) => ri.includes(a) && !x.includes(a));
    if (kanan.length) hasil.push({ kiri: x, kanan });
  }
  return minimalCover(hasil);
}

/** FD non-trivial X -> A (A tunggal) yang berlaku di r: dasar pemeriksaan bentuk normal. */
function fdTunggal(r: string[], f: FD[]): FD[] {
  return proyeksiFd(r, f).flatMap((d) => d.kanan.map((a) => ({ kiri: d.kiri, kanan: [a] })));
}

/** Pelanggaran 2NF: atribut non-prime bergantung pada sebagian kunci kandidat. */
export function partialDependencies(r: string[], f: FD[]): FD[] {
  const nonPrime = new Set(nonPrimeAttributes(r, f));
  const hasil = new Map<string, FD>();
  for (const k of candidateKeys(r, f)) {
    for (const bagian of himpunanBagian(k).filter((s) => s.length < k.length)) {
      const kanan = closure(bagian, f).filter((a) => nonPrime.has(a) && !bagian.includes(a) && r.includes(a));
      if (kanan.length) hasil.set(bagian.join(), { kiri: bagian, kanan });
    }
  }
  return [...hasil.values()];
}

/** Pelanggaran 3NF: X -> A dengan X bukan superkey dan A non-prime. */
export function pelanggaran3NF(r: string[], f: FD[]): FD[] {
  const prime = new Set(primeAttributes(r, f));
  return fdTunggal(r, f).filter((d) => !isSuperkey(d.kiri, r, f) && !prime.has(d.kanan[0]!));
}

/** Pelanggaran BCNF: X -> A non-trivial dengan X bukan superkey. */
export function pelanggaranBCNF(r: string[], f: FD[]): FD[] {
  return fdTunggal(r, f).filter((d) => !isSuperkey(d.kiri, r, f));
}

export function bentukNormal(r: string[], f: FD[]): '1NF' | '2NF' | '3NF' | 'BCNF' {
  if (pelanggaranBCNF(r, f).length === 0) return 'BCNF';
  if (pelanggaran3NF(r, f).length === 0) return '3NF';
  if (partialDependencies(r, f).length === 0) return '2NF';
  return '1NF';
}

/** Dekomposisi BCNF: pecah dengan FD pelanggar X -> X+ sampai semua sub-relasi BCNF. */
export function dekomposisiBCNF(r: string[], f: FD[]): string[][] {
  const r0 = urut(r);
  const fr = proyeksiFd(r0, f);
  const pelanggar = fr.find((d) => !isSuperkey(d.kiri, r0, fr));
  if (!pelanggar) return [r0];
  const xPlus = closure(pelanggar.kiri, fr).filter((a) => r0.includes(a));
  const sisa = urut([...pelanggar.kiri, ...r0.filter((a) => !xPlus.includes(a))]);
  return [...dekomposisiBCNF(xPlus, fr), ...dekomposisiBCNF(sisa, fr)]
    .sort((p, q) => p.join().localeCompare(q.join()));
}

/** Sintesis 3NF (lossless dan menjaga dependensi). */
export function sintesis3NF(r: string[], f: FD[]): string[][] {
  const g = minimalCover(f);
  const perKiri = new Map<string, Set<string>>();
  for (const d of g) {
    const k = d.kiri.join(',');
    if (!perKiri.has(k)) perKiri.set(k, new Set(d.kiri));
    d.kanan.forEach((a) => perKiri.get(k)!.add(a));
  }
  let rel = [...perKiri.values()].map((s) => urut(s));
  if (!rel.some((ri) => isSuperkey(ri, r, f))) rel.push(candidateKeys(r, f)[0]!);
  rel = rel.filter((ri, i) => !rel.some((rj, j) => j !== i && ri.every((a) => rj.includes(a)) && (rj.length > ri.length || j < i)));
  return rel.sort((p, q) => p.join().localeCompare(q.join()));
}

/** Uji chase: apakah dekomposisi lossless terhadap f. */
export function losslessChase(r: string[], dekomposisi: string[][], f: FD[]): boolean {
  const a = urut(r);
  const baris = dekomposisi.map((ri, i) => a.map((x) => (ri.includes(x) ? \`a_\${x}\` : \`b\${i}_\${x}\`)));
  const g = f.flatMap((d) => d.kanan.map((k) => ({ kiri: d.kiri, kanan: [k] })));
  let berubah = true;
  while (berubah) {
    berubah = false;
    for (const d of g) {
      const iKiri = d.kiri.map((x) => a.indexOf(x));
      const iKanan = a.indexOf(d.kanan[0]!);
      for (let p = 0; p < baris.length; p++) {
        for (let q = p + 1; q < baris.length; q++) {
          if (!iKiri.every((i) => baris[p]![i] === baris[q]![i])) continue;
          const [u, v] = [baris[p]![iKanan]!, baris[q]![iKanan]!];
          if (u === v) continue;
          const pakai = u.startsWith('a_') ? u : v.startsWith('a_') ? v : u < v ? u : v;
          const buang = pakai === u ? v : u;
          for (const b of baris) b.forEach((nilai, i) => { if (nilai === buang) b[i] = pakai; });
          berubah = true;
        }
      }
    }
  }
  return baris.some((b) => b.every((nilai) => nilai.startsWith('a_')));
}

/** Apakah setiap FD masih bisa ditegakkan di dalam satu sub-relasi (tanpa join)? */
export function menjagaDependensi(dekomposisi: string[][], f: FD[]): { terjaga: boolean; hilang: string[] } {
  const hilang: string[] = [];
  for (const d of f) {
    const hasil = new Set(d.kiri);
    let berubah = true;
    while (berubah) {
      berubah = false;
      for (const ri of dekomposisi) {
        const t = closure([...hasil].filter((x) => ri.includes(x)), f).filter((x) => ri.includes(x));
        for (const x of t) if (!hasil.has(x)) { hasil.add(x); berubah = true; }
      }
    }
    if (!d.kanan.every((x) => hasil.has(x))) hilang.push(tampilFd(d));
  }
  return { terjaga: hilang.length === 0, hilang };
}`, 'ts'),
    ]),
    heading('Halaman 15: Database Design & Functional Dependencies'),
    soalSql('p15-01'),
    soalSql('p15-02'),
    soalSql('p15-03'),
    soalTeori('15.4', 'Klasifikasikan FD berikut: trivial atau non-trivial.',
      list(['A, B → A: trivial (sisi kanan bagian dari sisi kiri).', 'A → B: non-trivial.', 'A, B → B, C: non-trivial; bagian B trivial, bagian C tidak, jadi secara keseluruhan non-trivial.']),
      'Hanya FD non-trivial yang membawa informasi tentang data; FD trivial selalu benar untuk relasi apa pun.'),
    soalTeori('15.5', 'Hitung attribute closure {A} untuk F = {A → B, B → C, A, C → D, D → E}.',
      hitung('awal: {A}\nA -> B => {A, B}\nB -> C => {A, B, C}\nA, C -> D => {A, B, C, D}\nD -> E => {A, B, C, D, E}'),
      'Ulangi: setiap FD yang sisi kirinya sudah ada di himpunan menambahkan sisi kanannya, sampai tidak ada yang berubah. {A}+ memuat semua atribut, jadi A adalah superkey.'),
    soalTeori('15.6', 'Hitung F+ untuk R(A, B, C) dengan F = {A → B, B → C}.',
      hitung('A+ = ABC   B+ = BC   C+ = C\nAB+ = ABC  AC+ = ABC  BC+ = BC  ABC+ = ABC'),
      'F+ berisi setiap X → Y dengan Y himpunan tak kosong di dalam X+. Jumlahnya 35 FD (termasuk yang trivial), misalnya A → C, AC → B, dan AB → C. Dalam praktik cukup hitung X+ yang dibutuhkan, bukan seluruh F+.'),
    soalTeori('15.7', 'Dengan aksioma Armstrong, buktikan A → C dari A → B dan B → C.',
      list(['1. A → B (diberikan)', '2. B → C (diberikan)', '3. A → C dari 1 dan 2 dengan aturan transitivitas.']),
      'Cara cepat memeriksanya: C ada di {A}+ = {A, B, C}.'),
    soalTeori('15.8', 'Identifikasi kunci kandidat R(A, B, C, D, E) dengan F = {A, B → C, C → D, D → A}.',
      hitung('kunci kandidat: {A, B, E}, {B, C, E}, {B, D, E}\n{B, E}+ = {B, E}'),
      'Atribut yang tidak pernah muncul di sisi kanan (B dan E) wajib ada di setiap kunci. {B, E} saja belum cukup, jadi tambahkan satu atribut lain dan uji closure-nya: A, C, atau D masing-masing melengkapi semua atribut.'),
    soalTeori('15.9', 'Periksa apakah F = {A → B, C, B → C, A → B, A, B → C} minimal, lalu hapus FD yang redundan.',
      hitung('minimal cover: {A -> B, B -> C}'),
      list(['Pecah sisi kanan: A → B, A → C, B → C, A → B, A, B → C.', 'Atribut berlebih di kiri: pada A, B → C, B tidak perlu karena C sudah ada di {A}+; menjadi A → C.', 'FD redundan: A → C bisa diturunkan dari A → B dan B → C; duplikat A → B dibuang.'])),
    soalTeori('15.10', 'Normalisasi Rekening(NoRek, NIK, Nama, KodeCabang, NamaCabang, Saldo) dengan F = {NoRek → NIK, KodeCabang, Saldo; NIK → Nama; KodeCabang → NamaCabang}.',
      hitung('bentuk normal sekarang: 2NF\nsintesis 3NF: (KodeCabang, NamaCabang), (KodeCabang, NIK, NoRek, Saldo), (NIK, Nama)'),
      'Kuncinya NoRek (tunggal), jadi tidak ada partial dependency. Nama dan NamaCabang bergantung transitif lewat NIK dan KodeCabang. Ketiga relasi hasil sintesis juga sudah BCNF.'),
    ...kuis(
      ['SQP-29', 'Anomali apa saja yang muncul bila nama departemen disimpan di setiap baris pegawai?', 'Insert: departemen baru tidak bisa disimpan tanpa pegawai. Update: nama departemen harus diubah di banyak baris dan bisa tidak konsisten. Delete: menghapus pegawai terakhir ikut menghapus fakta departemennya.'],
      ['SQP-30', 'Bisakah isi tabel membuktikan bahwa sebuah FD berlaku?', 'Tidak. Data hanya bisa membantah FD (dua baris dengan X sama tetapi Y berbeda). FD adalah aturan bisnis, jadi sumbernya pemilik proses; data yang konsisten hanya berarti belum ada pelanggaran.'],
      ['SQP-31', 'Bagaimana menemukan kunci kandidat dengan attribute closure secara efisien?', 'Mulai dari atribut yang tidak pernah muncul di sisi kanan FD (wajib ada di setiap kunci), hitung closure-nya, lalu tambahkan atribut satu per satu dan cari kombinasi minimal yang closure-nya memuat semua atribut.'],
      ['SQP-32', 'Apa itu minimal cover dan untuk apa dipakai?', 'Himpunan FD yang setara dengan F, dengan sisi kanan satu atribut, tanpa atribut berlebih di sisi kiri, dan tanpa FD yang bisa diturunkan dari yang lain. Ini titik awal algoritma sintesis 3NF.'],
    ),
    ...practice('sp-desain-fd', [
      'Hitung closure {C} untuk soal 15.8 dengan tangan, lalu cocokkan dengan library.',
      'Tambahkan FD baru di soal 15.10 (misalnya KodeCabang → Kota) dan perkirakan hasil sintesisnya.',
    ]),
  ],
};

const kunci1nf3nf: ModulSqp = {
  ...base,
  id: 'sp-kunci-1nf-3nf',
  title: 'Practice 16–17: Kunci Kandidat, 1NF, 2NF & 3NF (20 Soal)',
  summary: 'Kunci kandidat, superkey, atribut prime, kunci minimal (termasuk koreksi contoh sumber), konversi ke 1NF dengan SQL, partial dan transitive dependency, serta normalisasi Employee, Student, dan Sales sampai 3NF.',
  duration: '2 jam', level: 'Med',
  blocks: [
    paragraph('Teorinya ada di [Functional Dependency & Kunci Kandidat](#sql.sql-fd-kunci-kandidat) dan [Desain Database & Normalisasi](#sql.desain-database-normalisasi).'),
    callout('warn', 'Koreksi terhadap sumber', 'Contoh "Minimal Candidate Keys" di sumber menyebut kunci {A, C} untuk R(A, B, C, D) dengan A → B, B → C, AC → D dan menyatakan keduanya diperlukan. Perhitungan closure menunjukkan {A}+ = {A, B, C, D}, jadi A saja sudah kunci, sedangkan {A, C} hanya superkey. Selain itu, contoh prime attribute ditulis "R(A, C, D)" padahal kuncinya memuat B (seharusnya R(A, B, C, D)).'),
    table(['Bentuk', 'Syarat', 'Pelanggaran umum'], [
      ['1NF', 'Nilai atomik, tanpa repeating group', 'Kolom "SQL, Python"; phone1, phone2'],
      ['2NF', '1NF + tidak ada atribut non-prime yang bergantung pada sebagian kunci', 'CourseName bergantung pada CourseID saja di kunci (StudID, CourseID)'],
      ['3NF', '2NF + tidak ada atribut non-prime yang bergantung pada atribut non-kunci', 'EmpID → DeptID → DeptName'],
    ]),
    heading('Halaman 16: Candidate Keys & First Normal Form'),
    soalTeori('16.1', 'Temukan semua kunci kandidat R(A, B, C, D) dengan F = {A, B → C, D; C → A}.',
      hitung('kunci kandidat: {A, B}, {B, C}'),
      'B tidak pernah di sisi kanan, jadi ada di setiap kunci. {A, B}+ dan {B, C}+ (C → A, lalu A, B → C, D) sama-sama memuat semua atribut.'),
    soalTeori('16.2', 'Identifikasi semua superkey R(A, B, C) bila {A} adalah kunci.',
      hitung('superkey: {A}, {A, B}, {A, C}, {A, B, C}'),
      'Setiap himpunan yang memuat kunci adalah superkey; kunci kandidat adalah superkey yang minimal.'),
    soalTeori('16.3', 'Daftar atribut prime dan non-prime untuk R(A, B, C, D) dengan kunci {A, B} dan {B, C}.',
      hitung('prime: A, B, C\nnon-prime: D'),
      'Atribut prime adalah anggota salah satu kunci kandidat.'),
    soalTeori('16.4', 'Tentukan kunci kandidat minimal R(A, B, C, D, E) dengan F = {A, B → C, C → D, D → E, E → A}.',
      hitung('kunci kandidat: {A, B}, {B, C}, {B, D}, {B, E}'),
      'Keempatnya berukuran dua, jadi semuanya minimal; relasi bisa punya lebih dari satu kunci minimal.'),
    soalSql('p16-05'),
    soalSql('p16-06'),
    soalSql('p16-07'),
    soalSql('p16-08'),
    soalTeori('16.9', 'Dari F = {A → B, B, C → E, E, D → A} pada R(A, B, C, D, E), temukan kunci kandidat dan klasifikasikan atribut.',
      hitung('kunci kandidat: {A, C, D}, {B, C, D}, {C, D, E}\nnon-prime: (tidak ada)\nbentuk normal: 3NF (bukan BCNF)'),
      'C dan D tidak pernah di kanan. Semua atribut prime, sehingga relasi otomatis 3NF, tetapi A → B melanggar BCNF karena A bukan superkey (lihat halaman 18).'),
    soalSql('p16-10'),
    heading('Halaman 17: Second & Third Normal Forms'),
    soalTeori('17.1', 'Identifikasi partial dependency pada R(StudID, CourseID, CourseName) lalu bawa ke 2NF.',
      hitung('partial dependency: CourseID -> CourseName'),
      'Kuncinya (StudID, CourseID), tetapi CourseName hanya bergantung pada CourseID. Pisahkan Course(CourseID, CourseName) dan Enrollment(StudID, CourseID).'),
    soalTeori('17.2', 'Ubah R(StudID, CourseID, CourseName, Fee) dengan CourseID → CourseName, Fee ke 2NF.',
      hitung('Course(CourseID, CourseName, Fee) + Enrollment(CourseID, StudID)')),
    soalTeori('17.3', 'Identifikasi transitive dependency pada R(EmpID, DeptID, DeptName).',
      hitung('pelanggaran 3NF: DeptID -> DeptName'),
      'EmpID → DeptID dan DeptID → DeptName, sehingga DeptName bergantung pada kunci lewat DeptID (EmpID → DeptName transitif).'),
    soalTeori('17.4', 'Ubah relasi 2NF tersebut ke 3NF.',
      hitung('Department(DeptID, DeptName) + Employee(DeptID, EmpID)')),
    soalTeori('17.5', 'Periksa apakah relasi sudah 2NF.',
      hitung('R(OrderID, ProductID, Qty, ProductName), kunci (OrderID, ProductID): 1NF\nR(OrderID, CustID, CustName), kunci OrderID: 2NF'),
      'ProductName bergantung pada ProductID saja (partial), jadi relasi pertama belum 2NF. Relasi dengan kunci satu atribut tidak mungkin punya partial dependency.'),
    soalTeori('17.6', 'Periksa pelanggaran 3NF pada R(A, B, C, D) dengan F = {A → B, B → C, C → D}.',
      hitung('kunci: A\npelanggaran 3NF: B -> C, C -> D')),
    soalSql('p17-07'),
    soalTeori('17.8', 'Normalisasi Student(StudID, StudName, CourseID, CourseName, Credits) sampai 3NF.',
      hitung('kunci: (CourseID, StudID)\n3NF: Course(CourseID, CourseName, Credits), Enrollment(CourseID, StudID), Student(StudID, StudName)'),
      'Tabel Enrollment ditambahkan oleh algoritma sintesis karena tidak ada relasi lain yang memuat kunci (StudID, CourseID).'),
    soalTeori('17.9', 'Normalisasi Sales(SaleID, CustID, CustName, ProductID, ProductName, Price, Qty) dan hilangkan semua redundansi.',
      hitung('3NF: Customer(CustID, CustName), Sales(CustID, ProductID, Qty, SaleID), Product(Price, ProductID, ProductName)')),
    soalTeori('17.10', 'Klasifikasikan relasi dengan beberapa FD ke 1NF, 2NF, 3NF, atau BCNF.',
      hitung('R(A, B, C, D), F = {A, B -> D; B -> C}: 1NF (partial B -> C)\nR(A, B, C),    F = {A -> B; B -> C}:    2NF (transitif)\nR(A, B, C),    F = {A -> B, C}:         BCNF')),
    ...kuis(
      ['SQP-33', 'Sumber menyebut {A, C} kunci minimal untuk R(A, B, C, D) dengan A → B, B → C, AC → D. Benarkah?', 'Tidak. {A}+ = {A, B, C, D} (A → B, B → C, lalu AC → D), jadi A saja sudah kunci. {A, C} memang superkey, tetapi tidak minimal.'],
      ['SQP-34', 'Apa beda partial dependency dan transitive dependency?', 'Partial: atribut non-prime bergantung pada sebagian kunci komposit (melanggar 2NF). Transitive: atribut non-prime bergantung pada atribut non-kunci lain (melanggar 3NF).'],
      ['SQP-35', 'Bagaimana mengubah kolom `skills = \'SQL, Python\'` ke 1NF?', 'Pindahkan ke tabel terpisah dengan satu skill per baris, misalnya employee_skill(emp_id, skill) dengan primary key gabungan. Datanya bisa dimigrasi dengan string_to_array dan unnest (PostgreSQL).'],
      ['SQP-36', 'Relasi dengan kunci {A, C, D}, {B, C, D}, {C, D, E} memiliki semua atribut prime. Bentuk normal tertingginya?', '3NF, karena tidak ada atribut non-prime yang bisa bergantung secara parsial atau transitif. Tetapi bukan BCNF, karena A → B berlaku dan A bukan superkey.'],
    ),
    ...practice('sp-kunci-nf', [
      'Ubah soal 16.10 menjadi dua tabel 4NF (student_course, student_phone) dan buktikan join-nya kembali ke 4 baris.',
      'Hitung tangan kunci kandidat soal 16.4, lalu cocokkan dengan library.',
    ]),
  ],
};

const bcnf: ModulSqp = {
  ...base,
  id: 'sp-bcnf-4nf-5nf',
  title: 'Practice 18–19: BCNF, 4NF & 5NF (20 Soal)',
  summary: 'BCNF dan pelanggarannya, determinan, dekomposisi BCNF, 3NF vs BCNF (preservasi dependensi), uji lossless biner dan metode chase, multivalued dependency dan 4NF, join dependency dan 5NF, dengan bukti SQL bahwa dekomposisi kembali ke data awal tanpa baris palsu.',
  duration: '2,5 jam', level: 'Hard',
  blocks: [
    paragraph('Teorinya ada di [BCNF, 4NF & 5NF](#sql.sql-bcnf-4nf-5nf).'),
    table(['Bentuk', 'Syarat', 'Contoh pelanggaran'], [
      ['BCNF', 'Setiap FD non-trivial X → Y: X superkey', 'Instructor → Course pada (Student, Course, Instructor)'],
      ['4NF', 'BCNF + setiap MVD non-trivial X →→ Y: X superkey', 'Student →→ Hobby, Student →→ Skill'],
      ['5NF', 'Setiap join dependency non-trivial tersirat dari kunci', 'Supplier-Part-Project dengan aturan siklik'],
    ]),
    callout('info', 'Lossless dan preservasi dependensi', 'Dekomposisi BCNF selalu bisa dibuat lossless, tetapi tidak selalu menjaga semua FD (soal 18.5 dan 18.8). Sintesis 3NF selalu lossless dan menjaga dependensi. Karena itu di praktik 3NF sering dianggap cukup, dan BCNF dipilih bila FD yang hilang bisa dijaga dengan cara lain (constraint, trigger, atau logika aplikasi).'),
    heading('Halaman 18: BCNF & Decomposition'),
    soalTeori('18.1', 'Tentukan apakah R(A, B, C) dengan F = {A → B, B → C} sudah BCNF.',
      hitung('pelanggaran BCNF: B -> C\nbentuk normal: 2NF'),
      'B bukan superkey ({B}+ = {B, C}), jadi B → C melanggar BCNF.'),
    soalTeori('18.2', 'Identifikasi semua pelanggaran BCNF pada R(A, B, C, D, E) dengan F = {A → B, B, C → E, E, D → A}.',
      hitung('pelanggaran BCNF: A -> B, B, C -> E, D, E -> A'),
      'Kuncinya {A, C, D}, {B, C, D}, dan {C, D, E}; tidak ada sisi kiri FD yang memuat salah satunya.'),
    soalTeori('18.3', 'Temukan determinan untuk F = {A → B, A, B → C, C → D}.',
      hitung('determinan: A, AB, C'),
      'Determinan adalah sisi kiri FD. Pemeriksaan BCNF cukup memastikan setiap determinan adalah superkey.'),
    soalTeori('18.4', 'Dekomposisi R(A, B, C) dengan F = {A → B, B → C} ke BCNF.',
      hitung('R1(B, C) + R2(A, B)'),
      'Pakai FD pelanggar B → C: R1 = {B}+ = (B, C), R2 = B ∪ (R − {B}+) = (A, B). B kunci di R1 dan A kunci di R2.'),
    soalTeori('18.5', 'Bandingkan 3NF dan BCNF untuk R(Student, Course, Instructor) dengan F = {Student, Course → Instructor; Instructor → Course}.',
      hitung('kunci: {Course, Student}, {Instructor, Student}\nbentuk normal: 3NF (Course prime)\nBCNF: (Course, Instructor) + (Instructor, Student)\nlossless: ya\ndependensi hilang: Course, Student -> Instructor'),
      'Setelah dipecah, aturan "satu mahasiswa punya satu pengajar per mata kuliah" tidak bisa lagi dijaga oleh satu tabel; perlu join atau constraint tambahan.'),
    soalTeori('18.6', 'Periksa apakah dekomposisi R(A, B, C) dengan F = {A → B} lossless atau lossy.',
      hitung('(A, B) + (A, C): lossless (A -> B, A kunci di R1)\n(A, B) + (B, C): lossy (B bukan kunci di kedua sisi)'),
      'Uji cepat untuk dua bagian: atribut bersama harus menjadi superkey di salah satu bagian.'),
    soalTeori('18.7', 'Uji lossless join dengan metode chase: R(A, B, C, D, E), F = {A → C, B → C, C → D, D, E → C, C, E → A}, dekomposisi (A, D), (A, B), (B, E), (C, D, E), (A, E).',
      hitung('lossless: ya\nlima bagian tanpa (C, D, E) dan (A, E): lossy'),
      list(['Buat tableau: satu baris per bagian, simbol a untuk atribut yang dimiliki bagian itu.', 'A → C menyamakan C di baris AD, AB, AE; B → C menyamakan baris AB dan BE.', 'C → D memberi a_D ke semua baris dengan C yang sama; D, E → C lalu memberi a_C; C, E → A memberi a_A ke baris BE.', 'Baris BE kini berisi semua simbol a, jadi dekomposisi lossless.'])),
    soalTeori('18.8', 'Dekomposisi BCNF R(A, B, C, D, E) dengan F = {A → B, B, C → E, E, D → A}.',
      hitung('BCNF: (A, B), (A, C, D), (A, C, E)\nlossless: ya\ndependensi hilang: B, C -> E dan D, E -> A'),
      'Pecah dengan A → B, lalu sisa (A, C, D, E) dengan FD turunan A, C → E. Hasilnya BCNF dan lossless, tetapi dua FD asli tidak lagi bisa diperiksa di satu tabel.'),
    soalTeori('18.9', 'Normalisasi database pegawai ke BCNF.',
      hitung('Employee(DeptID, EmpID, EmpName) + Department(DeptID, DeptLocation, DeptName)'),
      'Hasilnya sama dengan 3NF (soal 17.7): bila setiap determinan adalah kunci tunggal relasinya, 3NF sudah BCNF.'),
    soalTeori('18.10', 'Normalisasi database penjualan ke BCNF.',
      hitung('Customer(CustID, CustName), Sales(CustID, ProductID, Qty, SaleID), Product(Price, ProductID, ProductName)')),
    heading('Halaman 19: Fourth & Fifth Normal Forms'),
    ...soalHalaman(19),
    ...kuis(
      ['SQP-37', 'Mengapa dekomposisi BCNF untuk R(Student, Course, Instructor) tidak menjaga dependensi?', 'FD Student, Course → Instructor melibatkan ketiga atribut, padahal hasil dekomposisinya (Course, Instructor) dan (Instructor, Student). Aturan itu hanya bisa diperiksa dengan join kedua tabel, bukan constraint satu tabel.'],
      ['SQP-38', 'Bagaimana menguji cepat apakah dekomposisi R menjadi R1 dan R2 lossless?', 'Lossless bila atribut bersama (R1 ∩ R2) adalah superkey di R1 atau di R2, yaitu closure-nya memuat semua atribut salah satu bagian.'],
      ['SQP-39', 'Kapan relasi yang sudah BCNF masih belum 4NF?', 'Saat ada multivalued dependency non-trivial X →→ Y dengan X bukan superkey, misalnya Student →→ Hobby pada (Student, Hobby, Skill) yang kuncinya seluruh atribut. Gejalanya: setiap hobi diulang untuk setiap skill.'],
      ['SQP-40', 'Apa yang ditangani 5NF yang tidak ditangani 4NF?', 'Join dependency siklik yang tidak bisa dipecah menjadi dua proyeksi tanpa baris palsu, seperti Supplier-Part-Project: dua proyeksi menghasilkan baris palsu (S2, P1, J2), sedangkan tiga proyeksi kembali tepat.'],
    ),
    ...practice('sp-bcnf', [
      'Jalankan `node --test test/normalisasi.test.ts` di `labs/sql-practice` (30 test).',
      'Ubah data soal 19.5 dengan menghapus baris (S1, P1, J1) dan periksa apakah JD masih berlaku.',
    ]),
    references(
      ['PostgreSQL: Constraints', 'https://www.postgresql.org/docs/current/ddl-constraints.html'],
    ),
  ],
};

export const sqlPracticeModulesB: ModulSqp[] = [optimasi, produksi, desainFd, kunci1nf3nf, bcnf];
