// Jalankan semua snippet "tebak output" dan bandingkan dengan harapan.json.
// Pakai: node jalankan.mjs [filter]      contoh: node jalankan.mjs java   atau   node jalankan.mjs g02
// Override perintah lewat env: JAVA=..., GO=..., PYTHON=..., NODE=...
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const harapan = JSON.parse(readFileSync(path.join(dir, 'harapan.json'), 'utf8'));
const filter = process.argv[2] ?? '';

const perintah = {
  '.java': (f) => [process.env.JAVA ?? 'java', [f]],
  '.go': (f) => [process.env.GO ?? 'go', ['run', f]],
  '.py': (f) => [process.env.PYTHON ?? 'python', ['-I', f]],
  '.cjs': (f) => [process.env.NODE ?? 'node', [f]],
  '.mjs': (f) => [process.env.NODE ?? 'node', [f]],
};

/** Go < 1.22 memakai semantik loop lama; GOEXPERIMENT=loopvar mengaktifkan semantik Go 1.22+ (dipakai HackerRank). */
function envGo() {
  const r = spawnSync(process.env.GO ?? 'go', ['version'], { encoding: 'utf8' });
  const m = /go1\.(\d+)/.exec(r.stdout ?? '');
  return m && Number(m[1]) < 22 ? { GOEXPERIMENT: 'loopvar' } : {};
}

const rapikan = (s) => (s ?? '').replace(/\r\n/g, '\n').split('\n').map((l) => l.trimEnd()).join('\n').trim();

let cocok = 0;
let beda = 0;
for (const [rel, h] of Object.entries(harapan)) {
  if (rel.startsWith('_') || !rel.includes(filter)) continue;
  const file = path.join(dir, rel);
  const [cmd, args] = perintah[path.extname(rel)](file);
  const env = { ...process.env, ...(h.loopvar ? envGo() : {}) };
  const r = spawnSync(cmd, args, { encoding: 'utf8', env, cwd: path.dirname(file), timeout: 300_000 });
  const out = rapikan(r.stdout);
  if (h.info) {
    console.log(`INFO  ${rel}: ${out}  (${h.info})`);
    continue;
  }
  const masalah = [];
  if (out !== h.stdout) masalah.push(`stdout:\n${out}\n--- harapan:\n${h.stdout}`);
  if (h.gagal && r.status === 0) masalah.push('harapan: berhenti dengan error, nyatanya exit 0');
  if (!h.gagal && r.status !== 0) masalah.push(`exit ${r.status}: ${rapikan(r.stderr).split('\n')[0]}`);
  if (h.stderr && !(r.stderr ?? '').includes(h.stderr)) masalah.push(`stderr tidak memuat "${h.stderr}"`);
  if (masalah.length) {
    beda++;
    console.log(`BEDA  ${rel}\n${masalah.join('\n')}\n`);
  } else {
    cocok++;
    console.log(`OK    ${rel}`);
  }
}
console.log(`\n${cocok} cocok, ${beda} beda`);
process.exit(beda ? 1 : 0);
