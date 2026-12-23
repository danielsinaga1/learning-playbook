// Ekspor soal, contoh konsep, dan bukti dua sesi (SQL + hasil yang sudah dibekukan) ke src/data milik playbook.
// Blok kode di modul berisi isi berkas lab apa adanya, jadi tetap identik dengan yang diuji.
import { writeFileSync } from 'node:fs';
import { SKENARIO } from '../dua-sesi/skenario.ts';
import { akar, baca, daftarSoal } from '../src/runner.ts';
import type { HasilSet } from '../src/db.ts';
import { kasusNormalisasi } from '../src/kasus-normalisasi.ts';
import { baca as bacaLf, daftarKonsep, type Langkah } from '../src/konsep.ts';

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

const tulis = (berkas: string, isi: unknown, ringkasan: string) => {
  writeFileSync(new URL(`../../src/data/${berkas}`, akar), JSON.stringify(isi, null, 1) + '\n');
  console.log(`${ringkasan} -> src/data/${berkas}`);
};
tulis('sql-practice-soal.json', keluaran, `${keluaran.length} soal`);

const konsep: Record<string, Langkah[] | 'jalan'> = JSON.parse(bacaLf('konsep/hasil.json'));
const duaSesi = { ...JSON.parse(bacaLf('dua-sesi/hasil.json')), siapkan: Object.fromEntries(SKENARIO.map((s) => [s.id, s.siapkan])) };
tulis('sql-konsep.json', {
  contoh: Object.fromEntries(daftarKonsep().map((k) => {
    if (!konsep[k.id]) throw new Error(`${k.id} belum punya hasil; jalankan npm run konsep`);
    return [k.id, { file: `labs/sql-practice/${k.file}`, kode: bacaLf(k.file).trimEnd(), hasil: konsep[k.id] }];
  })),
  duaSesi,
  normalisasi: kasusNormalisasi(),
  berkas: { 'data/bank.sql': bacaLf('data/bank.sql').trimEnd() },
}, `${daftarKonsep().length} contoh konsep, ${Object.keys(duaSesi.skenario).length} skenario dua sesi`);
