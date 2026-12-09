// Ekspor soal + SQL + hasil yang sudah dibekukan ke src/data/sql-practice-soal.json milik playbook.
// Blok kode di modul berisi isi berkas lab apa adanya, jadi tetap identik dengan yang diuji.
import { writeFileSync } from 'node:fs';
import { akar, baca, daftarSoal } from '../src/runner.ts';
import type { HasilSet } from '../src/db.ts';

const beku: Record<string, HasilSet[] | 'jalan'> = JSON.parse(baca('soal/hasil.json'));
const sel = (v: unknown): string => (v === null ? 'NULL' : typeof v === 'object' ? JSON.stringify(v) : String(v));

const keluaran = daftarSoal().map((e) => {
  const h = beku[e.id];
  return {
    id: e.id,
    halaman: e.halaman,
    nomor: e.nomor,
    soal: e.soal,
    file: `labs/sql-practice/${e.file}`,
    bahasa: e.jenis === 'yaml' ? 'yaml' : 'sql',
    kode: baca(e.file),
    ...(e.catatan ? { catatan: e.catatan } : {}),
    hasil: h === undefined ? null : h === 'jalan' ? 'jalan' : h.map((s) => ({ kolom: s.kolom, baris: s.baris.map((b) => b.map(sel)) })),
  };
});

const tujuan = new URL('../../src/data/sql-practice-soal.json', akar);
writeFileSync(tujuan, JSON.stringify(keluaran, null, 1) + '\n');
console.log(`${keluaran.length} soal diekspor ke ${tujuan.pathname}`);

