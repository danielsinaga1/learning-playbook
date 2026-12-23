import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pg_stat_statements } from '@electric-sql/pglite/contrib/pg_stat_statements';
import { buatDbUntuk } from './halaman.ts';

/**
 * Contoh konsep untuk modul teori (konsep/daftar.json). Berbeda dengan soal latihan, setiap statement dijalankan
 * terpisah supaya galat dan peringatan yang memang ingin ditunjukkan ikut terekam bersama hasil query.
 */
export type Konsep = {
  id: string;
  modul: string;          // ID modul playbook yang memakai contoh ini
  file: string;
  db: string;             // "toko" (skema dibuat ulang per contoh), "teori" (kosong), "kecil", atau "besar-..."
  galat?: string[];       // SQLSTATE yang memang diharapkan, berurutan; galat lain dianggap kegagalan
  hasil?: 'jalan';        // keluaran bergantung pada server: cukup dipastikan berjalan
};
export type Langkah =
  | { label?: string; kolom: string[]; baris: string[][] }
  | { label?: string; galat: string }
  | { label?: string; peringatan: string };

export const akar = new URL('../', import.meta.url);
export const baca = (rel: string) => readFileSync(new URL(rel, akar), 'utf8').replace(/\r\n/g, '\n');
export const daftarKonsep = (): Konsep[] => JSON.parse(baca('konsep/daftar.json'));

/** Pecah berkas SQL menjadi statement; aman untuk kutip, komentar, dan badan fungsi $$...$$. */
export function pecah(sql: string): string[] {
  const hasil: string[] = [];
  let awal = 0;
  let i = 0;
  const lompatKe = (akhir: string, dari: number) => { const j = sql.indexOf(akhir, dari); return j < 0 ? sql.length : j + akhir.length; };
  while (i < sql.length) {
    const c = sql[i]!;
    if (c === '-' && sql[i + 1] === '-') i = lompatKe('\n', i);
    else if (c === '/' && sql[i + 1] === '*') i = lompatKe('*/', i + 2);
    else if (c === "'" || c === '"') i = lompatKe(c, i + 1);
    else if (c === '$') {
      const tag = /^\$[A-Za-z_]*\$/.exec(sql.slice(i))?.[0];
      i = tag ? lompatKe(tag, i + tag.length) : i + 1;
    } else if (c === ';') {
      hasil.push(sql.slice(awal, i));
      awal = ++i;
    } else i += 1;
  }
  hasil.push(sql.slice(awal));
  return hasil.map((s) => s.trim()).filter((s) => s.replace(/--.*$/gm, '').trim());
}

/** Satu langkah sebagai teks untuk terminal. */
export const cetak = (x: Langkah, maksBaris = Infinity) => [
  x.label ? `-- ${x.label}` : '',
  'galat' in x ? x.galat : 'peringatan' in x ? x.peringatan
    : [x.kolom.join(' | '), ...x.baris.slice(0, maksBaris).map((b) => b.join(' | ')), `(${x.baris.length} baris)`].join('\n'),
].filter(Boolean).join('\n');

/** Label hasil = komentar terakhir tepat di atas statement. */
const label = (stmt: string): string | undefined => {
  const atas: string[] = [];
  for (const baris of stmt.split('\n')) {
    if (!baris.trim()) { atas.length = 0; continue; }
    if (!baris.trimStart().startsWith('--')) break;
    atas.push(baris.trim().replace(/^--\s*/, ''));
  }
  return atas.length ? atas.join(' ') : undefined;
};

// Tanggal, waktu, interval, dan array ditampilkan persis seperti teks PostgreSQL.
const mentah = Object.fromEntries([1082, 1083, 1114, 1184, 1186, 1005, 1007, 1009, 1016, 1182, 1231, 20, 1700, 3904, 3912, 3926]
  .map((oid) => [oid, (v: string) => v]));
const sel = (v: unknown): string => (v === null || v === undefined ? 'NULL' : typeof v === 'object' ? JSON.stringify(v) : String(v));

/** EXPLAIN tanpa DML dijalankan dua kali dan yang dicatat hasil kedua: cache sudah hangat, jadi angka Buffers stabil. */
const perluPemanasan = (stmt: string) => /^\s*(--.*\n\s*)*EXPLAIN\b/i.test(stmt) && !/\b(INSERT|UPDATE|DELETE|MERGE)\b/.test(stmt);

/** Buang blok "Planning: Buffers": isinya bergantung pada cache katalog, bukan pada query yang dibahas. */
const tanpaPlanning = (baris: string[][]) => {
  const i = baris.findIndex((b) => b[0] === 'Planning:');
  return i < 0 ? baris : baris.filter((b, j) => j < i || (j > i && !b[0]!.startsWith('  ')));
};

export async function jalankanBerkas(db: PGlite, sql: string, dalamTransaksi: boolean): Promise<Langkah[]> {
  const hasil: Langkah[] = [];
  if (dalamTransaksi) await db.exec('BEGIN');
  try {
    for (const stmt of pecah(sql)) {
      const l = label(stmt);
      const catat = (x: Langkah) => hasil.push(l ? { label: l, ...x } : x);
      const peringatan: string[] = [];
      if (dalamTransaksi) await db.exec('SAVEPOINT langkah');
      try {
        if (perluPemanasan(stmt)) await db.exec(stmt);
        const [r] = await db.exec(stmt, {
          parsers: mentah,
          rowMode: 'array',
          onNotice: (n) => { if (n.severity === 'WARNING') peringatan.push(`WARNING ${n.code}: ${n.message}`); },
        });
        peringatan.forEach((p) => catat({ peringatan: p }));
        if (r && r.fields.length > 0) {
          let baris = (r.rows as unknown as unknown[][]).map((b) => b.map(sel));
          if (r.fields[0]!.name === 'QUERY PLAN') baris = tanpaPlanning(baris);
          catat({ kolom: r.fields.map((f) => f.name), baris });
        }
      } catch (e) {
        const g = e as { code?: string; message: string; detail?: string; hint?: string };
        catat({ galat: [`ERROR ${g.code}: ${g.message}`, g.detail && `DETAIL: ${g.detail}`, g.hint && `HINT: ${g.hint}`].filter(Boolean).join('\n') });
        if (dalamTransaksi) await db.exec('ROLLBACK TO SAVEPOINT langkah');
      }
    }
  } finally {
    if (dalamTransaksi) await db.exec('ROLLBACK');
  }
  return hasil;
}

const SKEMA: Record<string, string> = { toko: 'data/toko.sql' };

/** Contoh di data besar dipisahkan supaya bisa dijalankan paralel di proses lain. */
export const kelompok = (k: Konsep): 'ringan' | 'besar' => (k.db.startsWith('besar') ? 'besar' : 'ringan');

export type HasilKonsep = { hasil: Record<string, Langkah[] | 'jalan'>; gagal: { id: string; pesan: string }[] };

export async function jalankanKonsep(pilih: (k: Konsep) => boolean, onHasil?: (k: Konsep, h: Langkah[]) => void): Promise<HasilKonsep> {
  let db: PGlite | null = null;
  let terbuka = '';                                   // satu database dalam satu waktu: data besar memakai banyak memori
  const hasil: Record<string, Langkah[] | 'jalan'> = {};
  const gagal: { id: string; pesan: string }[] = [];
  try {
    const kunciDb = (k: Konsep) => (SKEMA[k.db] || k.db === 'teori' ? 'kosong' : k.db);
    const dipilih = daftarKonsep().filter(pilih);
    for (const k of dipilih.toSorted((a, b) => kunciDb(b).localeCompare(kunciDb(a)))) {
      const skema = SKEMA[k.db];
      const kunci = kunciDb(k);
      if (!db || terbuka !== kunci) {
        await db?.close();
        db = kunci === 'kosong' ? new PGlite({ extensions: { pg_stat_statements } }) : await buatDbUntuk(kunci);
        terbuka = kunci;
      }
      if (kunci === 'kosong') {
        await db.exec('ROLLBACK; RESET ALL; DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
        if (skema) await db.exec(baca(skema));
      }
      const h = await jalankanBerkas(db, baca(k.file), kunci !== 'kosong');
      const galat = h.flatMap((x) => ('galat' in x ? [/^ERROR (\w+)/.exec(x.galat)![1]!] : []));
      if (galat.join() !== (k.galat ?? []).join()) {
        gagal.push({ id: k.id, pesan: `galat [${galat}] tidak sesuai harapan [${k.galat ?? ''}]\n${h.map((x) => ('galat' in x ? x.galat : '')).filter(Boolean).join('\n')}` });
      }
      hasil[k.id] = k.hasil === 'jalan' ? 'jalan' : h;
      onHasil?.(k, h);
    }
  } finally {
    await db?.close();
  }
  return { hasil, gagal };
}
