// Gabungkan opsi pilihan ganda dari file teks ke src/data/mcq/<kurikulum>.json.
//
// Format teks (tanpa escape apa pun):
//   ## J-01
//   + jawaban benar
//   - pengecoh
//   - pengecoh
//   - pengecoh
//
// Opsi diacak saat tampil. Tambahkan baris `= urut` di dalam entri bila soalnya sudah memuat huruf A–D
// sendiri: opsi lalu tampil persis sesuai urutan tulisan.
// Entri dengan ID yang sudah ada di JSON akan ditimpa. Usage: node tools/mcq-from-text.mjs <kurikulum> <file.txt>
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const [, , cid, file] = process.argv;
if (!cid || !file) {
  console.error('Usage: node tools/mcq-from-text.mjs <kurikulum> <file.txt>');
  process.exit(1);
}
const target = new URL(`../src/data/mcq/${cid}.json`, import.meta.url);
if (!existsSync(target)) {
  console.error(`Tidak ada src/data/mcq/${cid}.json`);
  process.exit(1);
}

const data = JSON.parse(readFileSync(target, 'utf8'));
const errors = [];
let id = null;
let entry = null;
const entries = [];
const flush = () => { if (id) entries.push([id, entry]); };

for (const [n, raw] of readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n').entries()) {
  const line = raw.trimEnd();
  if (!line.trim()) continue;
  if (line.startsWith('## ')) {
    flush();
    id = line.slice(3).trim();
    entry = { right: [], wrong: [], order: [], fixed: false };
  } else if (line.trim() === '= urut') {
    if (entry) entry.fixed = true;
  } else if (/^[+-] /.test(line)) {
    if (!id) { errors.push(`baris ${n + 1}: opsi sebelum "## ID"`); continue; }
    const text = line.slice(2).trim();
    (line[0] === '+' ? entry.right : entry.wrong).push(text);
    entry.order.push(text);
  } else {
    errors.push(`baris ${n + 1}: format tidak dikenal: ${line.slice(0, 60)}`);
  }
}
flush();

let added = 0;
for (const [key, e] of entries) {
  if (e.right.length !== 1) errors.push(`${key}: harus tepat satu jawaban benar (+), ada ${e.right.length}`);
  if (e.wrong.length < 2 || e.wrong.length > 4) errors.push(`${key}: pengecoh (-) harus 2–4, ada ${e.wrong.length}`);
  const all = [...e.right, ...e.wrong];
  if (new Set(all.map((x) => x.toLowerCase())).size !== all.length) errors.push(`${key}: ada opsi kembar`);
  if (!errors.some((x) => x.startsWith(`${key}:`))) {
    if (!(key in data)) added++;
    data[key] = e.fixed ? { o: e.order, k: e.order.indexOf(e.right[0]) } : all;
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
writeFileSync(target, JSON.stringify(data, null, 1) + '\n');
console.log(`${cid}: ${entries.length} entri dibaca, ${added} baru, total ${Object.keys(data).length}`);
