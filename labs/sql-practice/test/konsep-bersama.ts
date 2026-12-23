import assert from 'node:assert/strict';
import { baca, type HasilKonsep, type Langkah } from '../src/konsep.ts';

export const beku: Record<string, Langkah[] | 'jalan'> = JSON.parse(baca('konsep/hasil.json'));

/** Volume WAL (byte, full page image) bergantung pada waktu checkpoint; yang stabil adalah jumlah record. */
const tanpaWal = (h: Langkah[] | 'jalan') => JSON.parse(JSON.stringify(h).replace(/(WAL: records=\d+)[^"]*/g, '$1'));

export function samaDenganBeku({ hasil, gagal }: HasilKonsep, jumlah: number) {
  assert.deepEqual(gagal, []);
  assert.equal(Object.keys(hasil).length, jumlah);
  for (const [id, h] of Object.entries(hasil)) assert.deepEqual(tanpaWal(h), tanpaWal(beku[id]!), id);
}

/** Teks satu langkah: rencana eksekusi, galat, atau baris hasil. */
export const teks = (hasil: HasilKonsep['hasil'], id: string, ke = 0) => {
  const x = (hasil[id] as Langkah[])[ke]!;
  return 'galat' in x ? x.galat : 'peringatan' in x ? x.peringatan : x.baris.map((b) => b.join(' | ')).join('\n');
};
