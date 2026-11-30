import type { Block, Module, QAItem } from '../types';
import { callout, paragraph } from './lesson-kit';

/*
 * Track "Tes HackerRank DANA: SDE Lead (Backend)" di kurikulum Interview Prep.
 * Sumber: PDF persiapan pribadi (26 November 2026), diperluas dan diverifikasi dengan lab labs/hackerrank-dana;
 * disesuaikan untuk posisi Software Development Engineer Lead (Backend) pada 30 November 2026.
 * ID latihan berawalan HRD- (unik di kurikulum interview).
 */

export const TRACK_HR = 'Tes HackerRank DANA: SDE Lead (Backend)';

export const hrDanaSource =
  'Persiapan Tes HackerRank DANA — Backend Engineer 2026 (PDF pribadi, 26 November 2026), diperluas dan diverifikasi dengan lab labs/hackerrank-dana (27 November 2026), ditambah modul level Lead untuk posisi Software Development Engineer Lead (Backend) (30 November 2026)';

export type ModulHR = Omit<Module, 'code'>;

export const ul = (...items: string[]): Block => ({ type: 'list', items });
export const ol = (...items: string[]): Block => ({ type: 'list', items, ordered: true });

/** Tautan ke materi pendalaman di kurikulum lain. */
export const pendalaman = (...links: [label: string, href: string][]): Block =>
  paragraph(`Pendalaman: ${links.map(([label, href]) => `[${label}](${href})`).join(' · ')}.`);

/** Soal yang berasal langsung dari PDF persiapan: urutan opsinya dipertahankan agar cocok dengan dokumen asli. */
const URUTAN_ASLI = new Set([
  'HRD-CS-01', 'HRD-CS-10', 'HRD-CS-14', 'HRD-CS-15', 'HRD-CS-17',
  'HRD-API-01', 'HRD-API-02', 'HRD-API-03', 'HRD-API-04', 'HRD-API-05',
  'HRD-DATA-01', 'HRD-DATA-02', 'HRD-DATA-03', 'HRD-DATA-04', 'HRD-DATA-05',
  'HRD-PRG-01', 'HRD-PRG-10', 'HRD-PRG-11', 'HRD-PRG-27', 'HRD-PRG-28', 'HRD-PRG-35', 'HRD-PRG-41',
]);

/** Permutasi deterministik dari ID soal (FNV-1a + LCG), supaya kunci tidak menumpuk di satu huruf. */
function urutanAcak(id: string, n: number): number[] {
  let h = 2166136261;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const j = h % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

/** Kunci akhir setelah opsi diacak, untuk tabel kunci simulasi. */
export const KUNCI = new Map<string, string>();

/**
 * Soal pilihan ganda: kode (bila ada) dan opsi tampil saat soal dibuka, jawaban baru tampil setelah
 * tombol "Lihat jawaban" ditekan. `kunci` merujuk urutan opsi seperti ditulis; opsi lalu diacak
 * (kecuali soal asli PDF) dan huruf kuncinya disesuaikan. Pembahasan jangan menyebut huruf opsi.
 */
export function pg(id: string, soal: string, opsi: string[], kunci: string, alasan: string, tambahan: Block[] = [], kode?: Block): QAItem {
  const benar = 'ABCD'.indexOf(kunci);
  if (benar < 0 || benar >= opsi.length) throw new Error(`Kunci tidak valid untuk ${id}`);
  const urutan = URUTAN_ASLI.has(id) ? opsi.map((_, i) => i) : urutanAcak(id, opsi.length);
  const huruf = 'ABCD'[urutan.indexOf(benar)];
  KUNCI.set(id, huruf);
  return {
    id,
    q: soal,
    prompt: [...(kode ? [kode] : []), ul(...urutan.map((asal, i) => `**${'ABCD'[i]}.** ${opsi[asal]}`))],
    a: [paragraph(`**Jawaban ${huruf}.** ${alasan}`), ...tambahan],
  };
}

export const caraLatihan: Block = callout(
  'tip',
  'Cara memakai bank soal',
  'Buka soal, baca opsinya, dan tentukan jawaban dalam ±2 menit (ritme tes sungguhan) sebelum menekan **Lihat jawaban**. Tandai **Paham** atau **Ulangi**; menjelang tes, pakai filter *Ulangi* supaya hanya soal yang masih salah yang diulang.',
);

export const terverifikasi = (apa: string): Block => ({ type: 'callout', tone: 'success', title: 'Terverifikasi', text: apa });
