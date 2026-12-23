import type { Block, Module, QAItem, Track } from '../types';
import { code, heading, paragraph, table } from './lesson-kit';
import soalData from './sql-practice-soal.json';

/**
 * Track "SQL Master Practice: 180 Soal Teruji" (170 soal buku + 10 soal integrasi buatan playbook). Soal SQL diekspor dari labs/sql-practice
 * (tools/ekspor-playbook.ts): kode = isi berkas lab apa adanya, hasil = keluaran PostgreSQL 19 yang sudah ditinjau.
 */
export const TRACK_SQP = 'SQL Master Practice: 180 Soal Teruji';
export const sqlPracticeSource = 'SQL Master Practice Book (Vishnu Vardhan), 170 soal latihan di halaman 1–19; solusi ditulis ulang dan diuji di labs/sql-practice dengan PGlite 0.6.1 (PostgreSQL 19.0), Desember 2026';

export const sqlPracticeTracks: Track[] = [
  {
    title: TRACK_SQP,
    summary: '170 soal buku dari dasar SELECT sampai 5NF, ditambah 10 soal integrasi perbankan. Setiap solusi dijalankan di PostgreSQL 19: query dengan hasil nyata, optimasi dengan rencana EXPLAIN sebelum dan sesudah, dan normalisasi yang dihitung oleh library teruji. Mulai dari peta buku dan daftar koreksinya.',
  },
];

export type ModulSqp = Omit<Module, 'code'>;

type HasilSet = { kolom: string[]; baris: string[][] };
type SoalEkspor = {
  id: string; halaman: number; nomor: number; soal: string; file: string;
  bahasa: 'sql' | 'yaml'; kode: string; catatan?: string; hasil: HasilSet[] | 'jalan' | null;
};

const SOAL = new Map((soalData as SoalEkspor[]).map((s) => [s.id, s]));

const blokHasil = (h: HasilSet): Block => {
  if (h.kolom.length === 1 && h.kolom[0] === 'QUERY PLAN') return code('Rencana eksekusi', h.baris.map((b) => b[0]).join('\n'), 'text');
  if (h.baris.length === 0) return paragraph(`Hasil: 0 baris (kolom: ${h.kolom.join(', ')}).`);
  return table(h.kolom, h.baris);
};

/** Satu soal SQL dari lab: pertanyaan, solusi (identik dengan berkas lab), hasil nyata, dan catatan. */
export function soalSql(id: string): Block {
  const s = SOAL.get(id);
  if (!s) throw new Error(`Soal tidak ditemukan: ${id}`);
  const isi: Block[] = [code(s.file, s.kode, s.bahasa)];
  if (s.hasil === 'jalan') isi.push(paragraph('Query dijalankan di lab, tetapi keluarannya bergantung pada kondisi server, jadi tidak ditampilkan di sini.'));
  else if (s.hasil) isi.push(...s.hasil.map(blokHasil));
  if (s.catatan) isi.push(paragraph(s.catatan));
  return { type: 'details', summary: `${s.halaman}.${s.nomor} ${s.soal}`, blocks: isi };
}

/** Semua soal SQL satu halaman sumber, berurutan. */
export const soalHalaman = (halaman: number): Block[] =>
  [...SOAL.values()].filter((s) => s.halaman === halaman).sort((a, b) => a.nomor - b.nomor).map((s) => soalSql(s.id));

/** Soal teori (dihitung dengan library normalisasi lab, diperiksa di test/normalisasi.test.ts). */
export const soalTeori = (nomor: string, soal: string, ...isi: (string | Block)[]): Block => ({
  type: 'details', summary: `${nomor} ${soal}`, blocks: isi.map((x) => (typeof x === 'string' ? paragraph(x) : x)),
});

export const hitung = (isi: string): Block => code('Hasil perhitungan (diperiksa test/normalisasi.test.ts)', isi, 'text');
export const list = (items: string[]): Block => ({ type: 'list', items });
export const details = (summary: string, blocks: Block[]): Block => ({ type: 'details', summary, blocks });
export const soalJudul = (teks: string): Block => heading(teks);
export const kuis = (...items: [string, string, string][]): Block[] => [
  heading('Cek pemahaman — jawab sebelum membuka solusi'),
  { type: 'qa', items: items.map(([id, q, a]): QAItem => ({ id, q, a: [paragraph(a)] })) },
];
