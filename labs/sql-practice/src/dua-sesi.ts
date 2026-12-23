import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Skenario } from '../dua-sesi/skenario.ts';

/** Satu langkah: keluaran psql, dan nomor langkah yang melepas kuncinya bila sempat menunggu. */
export type HasilLangkah = { sesi: 'A' | 'B'; sql: string; keluaran: string; lanjutSetelah?: number };
export type HasilSkenario = { langkah: HasilLangkah[]; akhir?: string };

const exe = process.platform === 'win32' ? '.exe' : '';
const jeda = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Folder bin PostgreSQL: PG_BIN, lalu lokasi pemasangan umum. */
export function cariPgBin(): string | null {
  const calon = [process.env.PG_BIN ?? ''];
  for (const induk of ['C:/Program Files/PostgreSQL', '/usr/lib/postgresql', '/opt/homebrew/opt', '/usr/local/opt']) {
    if (existsSync(induk)) calon.push(...readdirSync(induk).filter((d) => /^(\d+|postgresql@\d+)$/.test(d)).sort().reverse().map((d) => join(induk, d, 'bin')));
  }
  return calon.find((d) => d && existsSync(join(d, 'initdb' + exe))) ?? null;
}

const portKosong = () => new Promise<number>((selesai, gagal) => {
  const s = createServer().once('error', gagal).listen(0, '127.0.0.1', () => {
    const { port } = s.address() as { port: number };
    s.close(() => selesai(port));
  });
});

/** Cluster PostgreSQL sementara di folder temp; tidak menyentuh server yang sudah terpasang. */
export class ClusterSementara {
  readonly bin: string;
  private folder = '';
  private server: ChildProcess | null = null;
  port = 0;
  versi = '';
  constructor(bin: string) { this.bin = bin; }

  async mulai() {
    this.folder = mkdtempSync(join(tmpdir(), 'dua-sesi-'));
    const data = join(this.folder, 'data');
    const init = spawnSync(join(this.bin, 'initdb' + exe), ['-D', data, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C', '--no-sync'], { encoding: 'utf8' });
    if (init.status !== 0) throw new Error(init.stderr || init.stdout);
    this.port = await portKosong();
    this.server = spawn(join(this.bin, 'postgres' + exe), ['-D', data, '-p', String(this.port), '-c', 'listen_addresses=127.0.0.1', '-c', 'fsync=off', '-c', 'lc_messages=C'], { stdio: 'ignore' });
    for (let i = 0; i < 100; i++) {
      const r = await this.sekali('SHOW server_version');
      if (r.ok) { this.versi = r.teks.split('\n').at(-1)!; return; }
      await jeda(100);
    }
    throw new Error('PostgreSQL sementara tidak siap');
  }

  argumen(db = 'postgres') { return ['-X', '-q', '-h', '127.0.0.1', '-p', String(this.port), '-U', 'postgres', '-d', db, '-P', 'pager=off', '-P', 'footer=off', '-A', '-F', ' | ']; }
  /** Satu perintah di proses psql tersendiri (asinkron, supaya skenario lain tetap berjalan). */
  sekali(sql: string, db = 'postgres') {
    return new Promise<{ ok: boolean; teks: string }>((selesai, gagal) => {
      const p = spawn(join(this.bin, 'psql' + exe), [...this.argumen(db), '-v', 'ON_ERROR_STOP=1', '-c', sql], { env: { ...process.env, PGCLIENTENCODING: 'UTF8' } });
      let teks = '';
      for (const a of [p.stdout, p.stderr]) a.on('data', (d: Buffer) => { teks += d.toString('utf8'); });
      p.on('error', gagal).on('close', (kode) => selesai({ ok: kode === 0, teks: teks.replace(/\r/g, '').trim() }));
    });
  }

  async berhenti() {
    if (this.server) {
      spawnSync(join(this.bin, 'pg_ctl' + exe), ['-D', join(this.folder, 'data'), '-m', 'fast', '-w', 'stop'], { stdio: 'ignore' });
      this.server = null;
    }
    if (this.folder) rmSync(this.folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}

/** Satu sesi psql interaktif; keluaran setiap perintah dipisahkan dengan penanda. */
class Sesi {
  private p: ChildProcess;
  private buf = '';
  private n = 0;
  readonly nama: string;
  constructor(c: ClusterSementara, db: string, nama: string) {
    this.nama = nama;
    this.p = spawn(join(c.bin, 'psql' + exe), [...c.argumen(db), '-v', 'VERBOSITY=verbose', '-v', 'SHOW_CONTEXT=never'],
      // Korban deadlock adalah sesi yang lebih dulu memeriksa lingkaran tunggu. Batas ini membuatnya selalu sesi B.
      { env: { ...process.env, PGCLIENTENCODING: 'UTF8', PGAPPNAME: nama, PGOPTIONS: `-c deadlock_timeout=${nama === 'B' ? '200ms' : '60s'}` } });
    for (const s of [this.p.stdout!, this.p.stderr!]) s.on('data', (d: Buffer) => { this.buf += d.toString('utf8').replace(/\r/g, ''); });
  }
  /** Kirim perintah; janji selesai saat psql mencetak penanda berikutnya. */
  kirim(sql: string): Promise<string> {
    const tanda = `__${this.nama}_${++this.n}__`;
    this.buf = '';
    this.p.stdin!.write(`${sql}\n\\echo ${tanda}\n`);
    return (async () => {
      while (!this.buf.includes(tanda)) await jeda(10);
      await jeda(40);                       // beri waktu stderr menyusul
      return rapikan(this.buf.replace(tanda, ''));
    })();
  }
  tutup() { this.p.stdin!.end('\\q\n'); }
}

/** Buang detail yang berubah setiap run: nomor proses, nomor transaksi, dan lokasi kode sumber server. */
const rapikan = (s: string) => s
  .replace(/^LOCATION:.*\n?/gm, '')
  .replace(/^(DETAIL|HINT|CONTEXT):.*(\n(?!ERROR|DETAIL|HINT|CONTEXT|LOCATION).*)*/gm, '')
  .replace(/\n{2,}/g, '\n').trim();

export async function jalankanSkenario(c: ClusterSementara, s: Skenario): Promise<HasilSkenario> {
  const db = 'sk_' + s.id.replace(/-/g, '_');
  for (const [sql, di] of [[`CREATE DATABASE ${db}`, 'postgres'], [s.siapkan, db]] as const) {
    const r = await c.sekali(sql, di);
    if (!r.ok) throw new Error(`${s.id}: ${r.teks}`);
  }
  const sesi = { A: new Sesi(c, db, 'A'), B: new Sesi(c, db, 'B') };
  const pemantau = new Sesi(c, db, 'M');                      // sesi ketiga: hanya melihat siapa yang sedang menunggu kunci
  const hasil: HasilLangkah[] = [];
  const tertahan = new Map<'A' | 'B', { i: number; janji: Promise<string>; selesai: boolean }>();
  const menungguKunci = async (nama: 'A' | 'B') => (await pemantau.kirim(
    `SELECT count(*) FROM pg_stat_activity WHERE datname = '${db}' AND application_name = '${nama}' AND wait_event_type = 'Lock';`)).endsWith('1');
  /** Catat sesi yang kuncinya sudah lepas; "menunggu" hanya bila yang melepasnya langkah sesudahnya. */
  const tuntaskan = async (nomor: number) => {
    for (const [nama, t] of [...tertahan]) {
      let masih = !t.selesai;
      for (let coba = 0; masih && coba < 3; coba++) { masih = await menungguKunci(nama); if (masih) await jeda(50); }
      if (masih) continue;
      hasil[t.i]!.keluaran = await t.janji;
      if (nomor > t.i + 1) hasil[t.i]!.lanjutSetelah = nomor;
      tertahan.delete(nama);
    }
  };
  try {
    for (const [i, [nama, sql]] of s.langkah.entries()) {
      const lama = tertahan.get(nama);      // sesi yang masih menunggu harus selesai dulu (mis. deadlock terdeteksi)
      if (lama) { await lama.janji; await tuntaskan(i); }
      const janji = sesi[nama].kirim(sql);
      hasil.push({ sesi: nama, sql, keluaran: '' });
      let keluaran: string | undefined;
      const janjiCatat = janji.then((k) => { keluaran = k; return k; });
      for (let t = 0; t < 30 && keluaran === undefined; t++) {
        await jeda(20);
        if (t > 5 && keluaran === undefined && await menungguKunci(nama)) break;
      }
      if (keluaran === undefined) {
        const t = { i, janji: janjiCatat, selesai: false };
        void janjiCatat.then(() => { t.selesai = true; });
        tertahan.set(nama, t);
      } else hasil[i]!.keluaran = keluaran;
      await jeda(120);                      // beri waktu sesi lain melanjutkan setelah kuncinya lepas
      await tuntaskan(i + 1);
    }
    for (const t of tertahan.values()) await t.janji;
    await tuntaskan(s.langkah.length);
    const akhir = s.akhir ? await pemantau.kirim(s.akhir) : undefined;
    return { langkah: hasil, ...(akhir ? { akhir } : {}) };
  } finally {
    for (const x of [sesi.A, sesi.B, pemantau]) x.tutup();
  }
}
