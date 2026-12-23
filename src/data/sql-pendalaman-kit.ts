import type { Block, Level, Module, QAItem } from '../types';
import { code, paragraph, table } from './lesson-kit';
import konsepData from './sql-konsep.json';

/**
 * Bahan pengayaan modul teori SQL. SQL, hasil, rencana eksekusi, dan galat berasal dari labs/sql-practice
 * (konsep/, dua-sesi/, src/jejak-normalisasi.ts) lewat `npm run ekspor`, jadi yang tampil sama dengan yang diuji.
 */
export const sumberPendalaman = 'SQL Master Practice Book (Vishnu Vardhan), edisi 180 soal, bagian konsep Q1–Q10 tiap halaman; contoh ditulis ulang dan diuji di labs/sql-practice dengan PGlite 0.6.1 (PostgreSQL 19.0) dan dua sesi PostgreSQL 17.7, 23 Desember 2026';

type Tabel = { kolom: string[]; baris: string[][] };
type Langkah = { label?: string } & (Tabel | { galat: string } | { peringatan: string });
type Contoh = { file: string; kode: string; hasil: Langkah[] | 'jalan' };
type LangkahSesi = { sesi: 'A' | 'B'; sql: string; keluaran: string; lanjutSetelah?: number };
type Chase = { kolom: string[]; tabel: string[][]; langkah: string[]; lossless: boolean };

const data = konsepData as unknown as {
  contoh: Record<string, Contoh>;
  duaSesi: { versi: string; skenario: Record<string, { langkah: LangkahSesi[]; akhir?: string }>; siapkan: Record<string, string> };
  normalisasi: Record<string, string[] | Chase>;
  berkas: Record<string, string>;
};

const ambil = <T>(kumpulan: Record<string, T>, id: string): T => {
  const x = kumpulan[id];
  if (!x) throw new Error(`Bahan SQL tidak ditemukan: ${id}`);
  return x;
};

/** Teks mentah dari database: karakter markup ditampilkan apa adanya. */
const lolos = (s: string) => s.replace(/[\\*`[\]]/g, '\\$&');

const blokHasil = (l: Langkah): Block[] => {
  const judul = l.label ?? 'Hasil';
  if ('galat' in l) return [code(judul, l.galat, 'text')];
  if ('peringatan' in l) return [code(judul, l.peringatan, 'text')];
  if (l.kolom[0] === 'QUERY PLAN') return [code(judul, l.baris.map((b) => b[0]).join('\n'), 'text')];
  const teks = l.label ? `**Hasil:** ${lolos(l.label)}` : '**Hasil:**';
  if (l.baris.length === 0) return [paragraph(`${teks} (0 baris)`)];
  return [paragraph(teks), table(l.kolom.map(lolos), l.baris.map((b) => b.map(lolos)))];
};

/** SQL dari lab beserta setiap hasil, rencana, atau galatnya. */
export function contoh(id: string): Block[] {
  const c = ambil(data.contoh, id);
  return [code(c.file, c.kode, 'sql'), ...(c.hasil === 'jalan' ? [] : c.hasil.flatMap(blokHasil))];
}

/** Berkas lab yang ditampilkan utuh, misalnya dataset. */
export const berkasLab = (jalur: string): Block => code(`labs/sql-practice/${jalur}`, ambil(data.berkas, jalur), 'sql');

/** Contoh panjang: dilipat, dengan kesimpulan yang bisa dibaca tanpa membukanya. */
export const contohLipat = (ringkasan: string, id: string, ...penutup: string[]): Block => ({
  type: 'details', summary: ringkasan, blocks: [...contoh(id), ...penutup.map(paragraph)],
});

const keluaranSesi = (k: string): string => {
  if (!k) return '';
  const galat = /^ERROR:\s+(\w+): ([^\n]+)/.exec(k);
  if (galat) return `\n**ERROR ${galat[1]}** ${lolos(galat[2]!)}`;
  const [kepala, ...baris] = k.split('\n').map((x) => x.split(' | '));
  if (baris.length === 0) return '\n→ 0 baris';
  return baris.map((b) => `\n→ ${kepala!.map((h, i) => `${lolos(h)} = **${lolos(b[i]!)}**`).join(', ')}`).join('');
};

/** Rekaman sesi di PostgreSQL sungguhan: satu baris per langkah, satu kolom per sesi, sesuai urutan waktu. */
export function duaSesi(id: string): Block[] {
  const { langkah, akhir } = ambil(data.duaSesi.skenario, id);
  const sel = (l: LangkahSesi) => `\`${l.sql}\`${l.lanjutSetelah ? `\n⏳ menunggu kunci, lanjut setelah langkah ${l.lanjutSetelah}` : ''}${keluaranSesi(l.keluaran)}`;
  const sesi = (['A', 'B'] as const).filter((s) => langkah.some((l) => l.sesi === s));
  return [
    table(['Langkah', ...(sesi.length === 1 ? ['Perintah dan hasil'] : sesi.map((s) => `Sesi ${s}`))],
      langkah.map((l, i) => [String(i + 1), ...sesi.map((s) => (l.sesi === s ? sel(l) : ''))])),
    ...(akhir ? [paragraph(`**Keadaan akhir:**${keluaranSesi(akhir).replace(/\n→/g, ' ·').replace(' ·', '')}`)] : []),
  ];
}
export const versiDuaSesi = data.duaSesi.versi;

/** Tabel dan data awal sebuah skenario dua sesi, supaya pembaca bisa mengulanginya di dua jendela psql. */
export const siapkanSesi = (id: string): Block => code('Siapkan di salah satu jendela', ambil(data.duaSesi.siapkan, id), 'sql');

/** Langkah hitung normalisasi (closure, kunci, minimal cover, bentuk normal) dari library lab. */
export const jejak = (id: string, judul: string): Block => code(judul, (ambil(data.normalisasi, id) as string[]).join('\n'), 'text');

export function chase(id: string): Block[] {
  const c = ambil(data.normalisasi, id) as Chase;
  const langkah = c.langkah.map((l) => {
    const [, fd, sisa] = /^([^:]+ -> [^:]+): (.+)$/.exec(l) ?? [];
    return fd && sisa ? `\`${fd}\`: ${lolos(sisa)}` : lolos(l);
  });
  return [table(c.kolom, c.tabel), { type: 'list', ordered: true, items: langkah }];
}

export const sub = (text: string): Block => ({ type: 'h', level: 4, text });
export const list = (...items: string[]): Block => ({ type: 'list', items });
export const urut = (...items: string[]): Block => ({ type: 'list', ordered: true, items });
export const kuis = (...items: [id: string, q: string, a: string][]): Block[] => [
  { type: 'h', text: 'Cek pemahaman — jawab sebelum membuka solusi' },
  { type: 'qa', items: items.map(([id, q, a]): QAItem => ({ id, q, a: [paragraph(a)] })) },
];

export type ModulTanpaKode = Omit<Module, 'code'>;
export type Suntingan = {
  ringkasan?: string;
  durasi?: string;
  level?: Level;
  /** Perbaikan isi lama. Teks lama harus ditemukan tepat satu kali, atau tepat `dari` kali bila hanya kemunculan ke-n yang diganti. */
  ganti?: [lama: string, baru: string, urutan?: [ke: number, dari: number]][];
  /** Blok tambahan di akhir bagian dengan judul ini. */
  sisip?: Record<string, Block[]>;
  /** Blok tambahan di akhir modul. */
  tambah?: Block[];
};

/** Perkaya modul hasil konversi tanpa mengubah gen/*.json. Gagal saat build bila teks atau judul lama sudah berubah. */
export function sunting(modul: ModulTanpaKode, s: Suntingan): ModulTanpaKode {
  let isi = JSON.stringify(modul.blocks);
  for (const [lama, baru, [ke, dari] = [1, 1]] of s.ganti ?? []) {
    const [teksLama, teksBaru] = [lama, baru].map((t) => JSON.stringify(t).slice(1, -1)) as [string, string];
    const bagian = isi.split(teksLama);
    if (bagian.length - 1 !== dari) throw new Error(`${modul.id}: teks lama ditemukan ${bagian.length - 1} kali, seharusnya ${dari}: ${lama.slice(0, 70)}`);
    isi = bagian.slice(0, ke).join(teksLama) + teksBaru + bagian.slice(ke).join(teksLama);
  }
  const blocks = JSON.parse(isi) as Block[];
  for (const [judul, tambahan] of Object.entries(s.sisip ?? {})) {
    const awal = blocks.findIndex((b) => b.type === 'h' && b.text === judul);
    if (awal < 0) throw new Error(`${modul.id}: judul tidak ditemukan: ${judul}`);
    const akhir = blocks.findIndex((b, i) => i > awal && b.type === 'h' && b.level !== 4);
    blocks.splice(akhir < 0 ? blocks.length : akhir, 0, ...tambahan);
  }
  const bertambah = s.sisip !== undefined || s.tambah !== undefined;
  return {
    ...modul,
    summary: s.ringkasan ?? modul.summary,
    duration: s.durasi ?? modul.duration,
    level: s.level ?? modul.level,
    source: bertambah ? `${modul.source ?? modul.track}; ${sumberPendalaman}` : modul.source,
    blocks: [...blocks, ...(s.tambah ?? [])],
  };
}

/** Terapkan suntingan ke modul dengan ID yang sama; ID yang tidak ada menghentikan build. */
export function perkaya(modules: ModulTanpaKode[], pendalaman: Record<string, Suntingan>): ModulTanpaKode[] {
  const id = new Set(modules.map((m) => m.id));
  const asing = Object.keys(pendalaman).filter((x) => !id.has(x));
  if (asing.length) throw new Error(`Modul SQL tidak ditemukan: ${asing.join(', ')}`);
  return modules.map((m) => (pendalaman[m.id] ? sunting(m, pendalaman[m.id]!) : m));
}
