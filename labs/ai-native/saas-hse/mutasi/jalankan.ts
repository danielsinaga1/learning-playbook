import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Mutation testing mini: ubah sedikit kode, jalankan suite. Suite yang tetap hijau gagal menangkap bug itu.
const akar = fileURLToPath(new URL('..', import.meta.url));
const SUMBER = readFileSync(join(akar, 'src', 'risiko.ts'), 'utf8');

export const MUTAN: [nama: string, asli: string, pengganti: string][] = [
  ['operator skor', 'kemungkinan * konsekuensi', 'kemungkinan + konsekuensi'],
  ['batas ekstrem', 'skor >= 15', 'skor > 15'],
  ['batas tinggi', 'skor >= 10', 'skor > 10'],
  ['batas sedang', 'skor >= 5', 'skor > 5'],
  ['validasi bawah', 'nilai < 1 ||', 'nilai < 0 ||'],
  ['validasi atas', 'nilai > 5', 'nilai > 6'],
  ['tenggat ekstrem', 'ekstrem: 1,', 'ekstrem: 2,'],
  ['hari tenggat', 'hariIni > tenggat', 'hariIni >= tenggat'],
  ['pembulatan', 'Math.round((jumlahKasus * 1_000_000)', 'Math.floor((jumlahKasus * 1_000_000)'],
  ['konstanta OSHA', '200_000', '100_000'],
];

function lulus(suite: string, sumber: string): boolean {
  const kotak = mkdtempSync(join(tmpdir(), 'mutan-'));
  try {
    mkdirSync(join(kotak, 'src'));
    writeFileSync(join(kotak, 'src', 'risiko.ts'), sumber);
    mkdirSync(join(kotak, dirname(suite)), { recursive: true });
    cpSync(join(akar, suite), join(kotak, suite));
    // Bila runner ini dipanggil dari dalam `node --test`, NODE_TEST_CONTEXT terwarisi dan proses anak
    // selalu exit 0 (hasilnya dilaporkan ke induk). Hapus supaya exit code mencerminkan hasil test.
    const env = { ...process.env };
    delete env.NODE_TEST_CONTEXT;
    return spawnSync(process.execPath, ['--test', join(kotak, suite)], { encoding: 'utf8', env }).status === 0;
  } finally {
    rmSync(kotak, { recursive: true, force: true });
  }
}

export function ujiMutasi(suite: string) {
  if (!lulus(suite, SUMBER)) throw new Error(`${suite} sudah gagal pada kode asli`);
  const lolos: string[] = [];
  for (const [nama, asli, pengganti] of MUTAN) {
    if (!SUMBER.includes(asli)) throw new Error(`mutan "${nama}": "${asli}" tidak ditemukan`);
    if (lulus(suite, SUMBER.replace(asli, pengganti))) lolos.push(nama);
  }
  return { total: MUTAN.length, mati: MUTAN.length - lolos.length, lolos };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const suite of ['mutasi/uji-lemah.test.ts', 'test/risiko.test.ts']) {
    const { total, mati, lolos } = ujiMutasi(suite);
    console.log(`${suite}: ${mati}/${total} mutan mati${lolos.length ? `; lolos: ${lolos.join(', ')}` : ''}`);
  }
}
