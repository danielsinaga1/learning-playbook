import { readFileSync } from 'node:fs';
import type { PGlite } from '@electric-sql/pglite';
import { buatDbUntuk } from './halaman.ts';
import { jalankan, type HasilSet } from './db.ts';

export type Entri = {
  id: string;
  halaman: number;
  nomor: number;
  soal: string;
  file: string;
  catatan?: string;
  db?: string;          // "kecil" (bawaan), "bank" (halaman 20), "teori", atau "besar-pXX": salinan data besar per halaman
  setelah?: string;     // id soal lain yang dijalankan dulu di transaksi yang sama (hasilnya dibuang)
  hasil?: 'jalan';      // keluaran tidak deterministik (statistik server): cukup dipastikan berjalan
  copy?: string;        // berkas CSV untuk COPY ... FROM '/dev/blob'
  jenis?: 'sql' | 'yaml' | 'text';
};

export const akar = new URL('../', import.meta.url);
export const baca = (rel: string) => readFileSync(new URL(rel, akar), 'utf8');
export const daftarSoal = (): Entri[] => JSON.parse(baca('soal/daftar.json'));

/** Jalankan satu soal. Soal di data besar selalu dibungkus BEGIN ... ROLLBACK supaya tidak saling memengaruhi. */
export async function jalankanSoal(db: PGlite, e: Entri, semua: Map<string, Entri>): Promise<HasilSet[] | 'jalan' | null> {
  if (e.jenis && e.jenis !== 'sql') return null;
  const sql = baca(e.file);
  const besar = (e.db ?? 'kecil') !== 'kecil';
  if (e.copy) return jalankanCopy(db, sql, e.copy);
  const awal = e.setelah ? baca(semua.get(e.setelah)!.file) + '\n' : '';
  if (!besar) return cek(await jalankan(db, sql), e);
  await db.exec('BEGIN');
  try {
    if (awal) await db.exec(awal);
    return cek(await jalankan(db, sql), e);
  } finally {
    await db.exec('ROLLBACK');
  }
}

function cek(h: HasilSet[], e: Entri) {
  return e.hasil === 'jalan' ? 'jalan' : h;
}

async function jalankanCopy(db: PGlite, sql: string, csv: string): Promise<HasilSet[]> {
  const blob = new Blob([baca(csv)], { type: 'text/csv' });
  const hasil: HasilSet[] = [];
  await db.exec('BEGIN');
  try {
    for (const stmt of sql.split(/;\s*\n/).map((s) => s.trim()).filter((s) => s.replace(/--.*$/gm, '').trim())) {
      const r = await db.query(stmt, [], /\bCOPY\b/i.test(stmt) ? { blob } : {});
      if (r.fields.length > 0) {
        hasil.push({ kolom: r.fields.map((f) => f.name), baris: r.rows.map((row) => r.fields.map((f) => (row as Record<string, unknown>)[f.name])) });
      }
    }
  } finally {
    await db.exec('ROLLBACK');
  }
  return hasil;
}

/**
 * Jalankan banyak soal; database dibuat sekali per jenis/halaman dan ditutup saat halamannya selesai (data besar
 * memakai banyak memori). Error dicatat per soal, tidak menghentikan yang lain.
 */
export async function jalankanSemua(filter?: RegExp, onHasil?: (id: string, h: HasilSet[] | 'jalan') => void) {
  const daftar = daftarSoal();
  const semua = new Map(daftar.map((e) => [e.id, e]));
  let db: PGlite | null = null;
  let terbuka = '';
  const hasil: Record<string, HasilSet[] | 'jalan'> = {};
  const gagal: { id: string; pesan: string }[] = [];
  try {
    for (const e of daftar) {
      if (filter && !filter.test(e.id)) continue;
      const kunci = e.db ?? 'kecil';
      if (!db || terbuka !== kunci) {
        await db?.close();
        db = await buatDbUntuk(kunci);
        terbuka = kunci;
      }
      try {
        const h = await jalankanSoal(db, e, semua);
        if (h !== null) {
          hasil[e.id] = h;
          onHasil?.(e.id, h);
        }
      } catch (err) {
        gagal.push({ id: e.id, pesan: (err as Error).message });
      }
    }
  } finally {
    await db?.close();
  }
  return { hasil, gagal };
}
