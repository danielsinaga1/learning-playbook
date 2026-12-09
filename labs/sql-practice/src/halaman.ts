import { PGlite } from '@electric-sql/pglite';
import { buatDb } from './db.ts';

/**
 * Database per jenis soal:
 * - "kecil": dataset halaman 1-7;
 * - "teori": database kosong untuk demo normalisasi (halaman 15-19), tabel dibuat oleh soalnya sendiri;
 * - "besar-pXX": salinan data besar untuk soal performa halaman 8-14 (src/data-besar.ts).
 * Selain "kecil", setiap soal dijalankan di dalam BEGIN ... ROLLBACK.
 */
export async function buatDbUntuk(jenis: string): Promise<PGlite> {
  if (jenis === 'kecil') return buatDb();
  if (jenis === 'teori') return new PGlite();
  const { buatDbBesar } = await import('./data-besar.ts');
  return buatDbBesar(jenis);
}
