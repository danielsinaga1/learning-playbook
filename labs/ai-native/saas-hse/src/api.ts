import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { PGlite } from '@electric-sql/pglite';
import { denganTenant } from './tenant-db.ts';
import { verifikasi, type Klaim } from './token.ts';

type Jawaban = { status: number; isi: unknown };

export function buatApi(db: PGlite, rahasia: string, hariIni = () => new Date().toISOString().slice(0, 10)) {
  return createServer(async (req, res) => {
    try {
      const token = req.headers.authorization?.replace(/^Bearer /, '');
      const klaim = verifikasi(token, rahasia);
      if (!klaim) return kirim(res, { status: 401, isi: { pesan: 'token tidak valid' } });
      // Tenant hanya dari token yang terverifikasi. Header seperti X-Tenant-Id diabaikan.
      kirim(res, await rute(db, klaim, req, hariIni()));
    } catch (e) {
      console.error('galat internal', e); // detail hanya di log server
      kirim(res, { status: 500, isi: { pesan: 'kesalahan internal' } });
    }
  });
}

async function rute(db: PGlite, klaim: Klaim, req: IncomingMessage, hariIni: string): Promise<Jawaban> {
  const url = new URL(req.url ?? '/', 'http://lokal');
  const cocok = url.pathname.match(/^\/api\/insiden(?:\/([A-Z]{3}-\d{1,6})(\/tindakan)?)?$/);
  if (!cocok) return { status: 404, isi: { pesan: 'tidak ditemukan' } };
  const [, nomor, tindakan] = cocok;

  if (req.method === 'GET' && !nomor) {
    const status = url.searchParams.get('status');
    const rows = await denganTenant(db, klaim.tenant, async (tx) => (await tx.query(
      `select nomor, judul, kemungkinan * konsekuensi as skor, status from insiden
        where ($1::text is null or status = $1) order by nomor`, [status])).rows);
    return { status: 200, isi: rows };
  }
  if (req.method === 'GET' && nomor && !tindakan) {
    const [row] = await denganTenant(db, klaim.tenant, async (tx) =>
      (await tx.query('select nomor, judul, status from insiden where nomor = $1', [nomor])).rows);
    // Milik tenant lain dan tidak ada dijawab sama: 404, supaya keberadaan data tidak bocor.
    return row ? { status: 200, isi: row } : { status: 404, isi: { pesan: 'insiden tidak ditemukan' } };
  }
  if (req.method === 'POST' && nomor && tindakan) {
    if (klaim.peran !== 'supervisor') return { status: 403, isi: { pesan: 'butuh peran supervisor' } };
    const body = await bacaJson(req);
    const galat = validasiTindakan(body, hariIni);
    if (Object.keys(galat).length > 0) return { status: 400, isi: { pesan: 'input tidak valid', galat } };
    const { deskripsi, tenggat } = body as { deskripsi: string; tenggat: string };
    return denganTenant(db, klaim.tenant, async (tx) => {
      const [insiden] = (await tx.query<{ id: string }>('select id from insiden where nomor = $1', [nomor])).rows;
      if (!insiden) return { status: 404, isi: { pesan: 'insiden tidak ditemukan' } };
      const [baru] = (await tx.query<{ id: string }>(
        `insert into tindakan (tenant_id, insiden_id, deskripsi, tenggat, dibuat_oleh)
         values ($1, $2, $3, $4, $5) returning id`,
        [klaim.tenant, insiden.id, deskripsi.trim(), tenggat, klaim.sub])).rows;
      return { status: 201, isi: { id: baru!.id, insiden: nomor, tenggat } };
    });
  }
  return { status: 405, isi: { pesan: 'metode tidak didukung' } };
}

export function validasiTindakan(body: unknown, hariIni: string): Record<string, string> {
  const galat: Record<string, string> = {};
  const b = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>;
  if (typeof b.deskripsi !== 'string' || b.deskripsi.trim().length < 10 || b.deskripsi.length > 500) {
    galat.deskripsi = 'wajib 10-500 karakter';
  }
  if (!tanggalIso(b.tenggat)) galat.tenggat = 'tanggal valid YYYY-MM-DD';
  else if (b.tenggat < hariIni) galat.tenggat = 'tidak boleh sebelum hari ini';
  return galat;
}

function tanggalIso(s: unknown): s is string {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = Date.parse(`${s}T00:00:00Z`);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s; // menolak 2026-02-30
}

async function bacaJson(req: IncomingMessage): Promise<unknown> {
  let teks = '';
  for await (const potong of req) {
    teks += potong;
    if (teks.length > 10_000) return null;
  }
  try {
    return JSON.parse(teks);
  } catch {
    return null;
  }
}

function kirim(res: ServerResponse, { status, isi }: Jawaban) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(isi));
}
