// Jalankan soal (semua, atau yang id-nya cocok dengan regex argumen) dan simpan hasilnya ke soal/hasil.json.
// Hasil ditinjau manual lalu dibekukan; test/soal.test.ts memastikan hasil tidak berubah.
import { readFileSync, writeFileSync } from 'node:fs';
import { akar, jalankanSemua } from '../src/runner.ts';
import type { HasilSet } from '../src/db.ts';

const filter = process.argv[2] ? new RegExp(process.argv[2]) : undefined;
const hasilPath = new URL('soal/hasil.json', akar);
let lama: Record<string, HasilSet[] | 'jalan'> = {};
try { lama = JSON.parse(readFileSync(hasilPath, 'utf8')); } catch { /* belum ada */ }

const nilai = (v: unknown) => (typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v));
const { hasil, gagal } = await jalankanSemua(filter, (id, h) => {
  if (!filter) return;
  console.log(`\n== ${id}`);
  if (h === 'jalan') return console.log('(berjalan; keluaran tidak dibekukan)');
  console.log(h.map((s) => [s.kolom.join(' | '), ...s.baris.map((b) => b.map(nilai).join(' | '))].join('\n')).join('\n--\n'));
});
for (const g of gagal) console.log(`\nGAGAL ${g.id}: ${g.pesan}`);
const gabung = { ...lama, ...hasil };
writeFileSync(hasilPath, JSON.stringify(Object.fromEntries(Object.entries(gabung).sort(([a], [b]) => a.localeCompare(b))), null, 1) + '\n');
console.log(`\n${Object.keys(gabung).length} soal tersimpan di soal/hasil.json; ${gagal.length} gagal`);
process.exitCode = gagal.length ? 1 : 0;
