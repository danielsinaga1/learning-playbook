import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const berkas = (nama: string) => readFileSync(new URL(`../data/${nama}`, import.meta.url), 'utf8');

/** Database kecil untuk soal halaman 1-7: skema + data fiktif. */
export async function buatDb(): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(berkas('skema.sql'));
  await db.exec(berkas('data.sql'));
  return db;
}

export type HasilSet = { kolom: string[]; baris: unknown[][] };

const tampil = (v: unknown): unknown => (v instanceof Date ? v.toISOString().slice(0, 10) : v);
export { tampil };

/** Jalankan satu berkas SQL (boleh berisi beberapa statement) dan kumpulkan setiap hasil SELECT. */
export async function jalankan(db: PGlite, sql: string): Promise<HasilSet[]> {
  const hasil = await db.exec(sql);
  return hasil
    .filter((h) => h.fields.length > 0)
    .map((h) => ({
      kolom: h.fields.map((f) => f.name),
      baris: h.rows.map((r) => h.fields.map((f) => tampil((r as Record<string, unknown>)[f.name]))),
    }));
}
