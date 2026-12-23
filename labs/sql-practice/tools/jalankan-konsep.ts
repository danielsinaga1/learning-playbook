// Jalankan contoh konsep dan simpan ke konsep/hasil.json.
//   node tools/jalankan-konsep.ts           semua contoh; kelompok "ringan" dan "besar" paralel di dua proses
//   node tools/jalankan-konsep.ts <regex>   hanya id atau modul yang cocok, hasilnya dicetak (SIMPAN=0: tidak disimpan)
// Hasil ditinjau manual lalu dibekukan; test/konsep*.test.ts memastikan hasil tidak berubah.
import { fork } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { akar, cetak, daftarKonsep, jalankanKonsep, kelompok, type HasilKonsep } from '../src/konsep.ts';

/** Jalankan satu kelompok di proses anak; hasilnya dikirim lewat IPC. */
const diProsesLain = (k: string) => new Promise<HasilKonsep>((selesai, gagal) => {
  const anak = fork(fileURLToPath(import.meta.url), [], { env: { ...process.env, KELOMPOK: k } });
  let hasil: HasilKonsep | undefined;
  anak.on('message', (m) => { hasil = m as HasilKonsep; });
  anak.on('exit', (kode) => (hasil ? selesai(hasil) : gagal(new Error(`kelompok ${k} berhenti dengan kode ${kode}`))));
});

if (process.env.KELOMPOK) {
  process.send!(await jalankanKonsep((k) => kelompok(k) === process.env.KELOMPOK));
  process.disconnect();
} else {
  const re = process.argv[2] ? new RegExp(process.argv[2]) : undefined;
  const bagian = re
    ? [await jalankanKonsep((k) => re.test(k.id) || re.test(k.modul), (k, h) => console.log(`\n== ${k.id} [${k.db}]\n${h.map((x) => cetak(x)).join('\n')}`))]
    : await Promise.all(['ringan', 'besar'].map(diProsesLain));
  const gagal = bagian.flatMap((b) => b.gagal);
  for (const g of gagal) console.log(`\nGAGAL ${g.id}: ${g.pesan}`);

  const hasilPath = new URL('konsep/hasil.json', akar);
  let gabung: HasilKonsep['hasil'] = {};
  try { gabung = JSON.parse(readFileSync(hasilPath, 'utf8')); } catch { /* belum ada */ }
  Object.assign(gabung, ...bagian.map((b) => b.hasil));
  const urutan = daftarKonsep().map((k) => k.id).filter((id) => id in gabung);
  if (process.env.SIMPAN !== '0') writeFileSync(hasilPath, JSON.stringify(Object.fromEntries(urutan.map((id) => [id, gabung[id]])), null, 1) + '\n');
  console.log(`\n${bagian.reduce((n, b) => n + Object.keys(b.hasil).length, 0)} contoh dijalankan; ${gagal.length} gagal`);
  process.exitCode = gagal.length ? 1 : 0;
}
