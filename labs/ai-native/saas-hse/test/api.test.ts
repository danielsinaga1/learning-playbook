import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import type { PGlite } from '@electric-sql/pglite';
import { buatDb } from '../src/skema.ts';
import { buatApi } from '../src/api.ts';
import { terbitkan, type Klaim } from '../src/token.ts';

const RAHASIA = 'rahasia-khusus-test';
let db: PGlite;
let server: Server;
let dasar: string;

before(async () => {
  db = await buatDb();
  server = buatApi(db, RAHASIA, () => '2026-12-01');
  await new Promise<void>((siap) => server.listen(0, '127.0.0.1', siap));
  dasar = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(async () => {
  server.close();
  await db.close();
});

const token = (klaim: Partial<Klaim> = {}) => terbitkan(
  { sub: 'u-7', tenant: 'tambang-a', peran: 'supervisor', exp: Math.floor(Date.now() / 1000) + 600, ...klaim }, RAHASIA);

async function minta(path: string, opsi: { klaim?: Partial<Klaim>; token?: string; method?: string; body?: string; headers?: Record<string, string> } = {}) {
  const res = await fetch(dasar + path, {
    method: opsi.method ?? 'GET',
    body: opsi.body,
    headers: { authorization: `Bearer ${opsi.token ?? token(opsi.klaim)}`, 'content-type': 'application/json', ...opsi.headers },
  });
  return { status: res.status, isi: await res.json() as any };
}

test('daftar insiden hanya milik tenant di token', async () => {
  const { status, isi } = await minta('/api/insiden');
  assert.equal(status, 200);
  assert.deepEqual(isi.map((i: any) => [i.nomor, i.skor]), [['INS-101', 20], ['INS-102', 6]]);
});

test('header X-Tenant-Id dari klien diabaikan', async () => {
  const { isi } = await minta('/api/insiden', { headers: { 'x-tenant-id': 'migas-b' } });
  assert.deepEqual(isi.map((i: any) => i.judul), ['Hampir tertabrak dump truck di haul road', 'Tergelincir di tangga conveyor']);
});

test('token hilang, dipalsukan, atau kedaluwarsa: 401', async () => {
  const asli = token();
  const palsu = `${Buffer.from(JSON.stringify({ sub: 'x', tenant: 'migas-b', peran: 'supervisor', exp: 9999999999 })).toString('base64url')}.${asli.split('.')[1]}`;
  for (const t of ['', palsu, token({ exp: Math.floor(Date.now() / 1000) - 1 })]) {
    assert.equal((await minta('/api/insiden', { token: t })).status, 401);
  }
});

test('insiden tenant lain dijawab 404, sama persis dengan yang tidak ada', async () => {
  const lain = await minta('/api/insiden/INS-102', { klaim: { tenant: 'migas-b' } });
  const tidakAda = await minta('/api/insiden/INS-999', { klaim: { tenant: 'migas-b' } });
  assert.deepEqual(lain, tidakAda);
  assert.equal(lain.status, 404);
});

test('filter status', async () => {
  const { isi } = await minta('/api/insiden?status=terbuka');
  assert.deepEqual(isi.map((i: any) => i.nomor), ['INS-101']);
});

test('tambah tindakan: pengamat 403, supervisor 201 dan tercatat untuk tenant di token', async () => {
  const body = JSON.stringify({ deskripsi: 'Pasang spotter dan rambu di persimpangan haul road', tenggat: '2026-12-02' });
  assert.equal((await minta('/api/insiden/INS-101/tindakan', { method: 'POST', body, klaim: { peran: 'pengamat' } })).status, 403);

  const { status, isi } = await minta('/api/insiden/INS-101/tindakan', { method: 'POST', body });
  assert.equal(status, 201);
  const [baris] = (await db.query<{ tenant_id: string; dibuat_oleh: string; judul: string }>(
    `select t.tenant_id, t.dibuat_oleh, i.judul from tindakan t join insiden i on i.id = t.insiden_id where t.id = $1`, [isi.id])).rows;
  assert.deepEqual(baris, { tenant_id: 'tambang-a', dibuat_oleh: 'u-7', judul: 'Hampir tertabrak dump truck di haul road' });
});

test('validasi input mengembalikan 400 per field', async () => {
  const kasus: [unknown, Record<string, string>][] = [
    [{ deskripsi: 'pendek', tenggat: '2026-12-05' }, { deskripsi: 'wajib 10-500 karakter' }],
    [{ deskripsi: 'Ganti anak tangga yang aus', tenggat: '2026-02-30' }, { tenggat: 'tanggal valid YYYY-MM-DD' }],
    [{ deskripsi: 'Ganti anak tangga yang aus', tenggat: '2026-11-30' }, { tenggat: 'tidak boleh sebelum hari ini' }],
  ];
  for (const [body, galat] of kasus) {
    const { status, isi } = await minta('/api/insiden/INS-102/tindakan', { method: 'POST', body: JSON.stringify(body) });
    assert.equal(status, 400);
    assert.deepEqual(isi.galat, galat);
  }
  assert.equal((await minta('/api/insiden/INS-102/tindakan', { method: 'POST', body: '{bukan json' })).status, 400);
});

test('tindakan untuk insiden tenant lain: 404 dan tidak ada baris baru', async () => {
  const sebelum = (await db.query('select 1 from tindakan')).rows.length;
  const { status } = await minta('/api/insiden/INS-102/tindakan', {
    method: 'POST', klaim: { tenant: 'migas-b' },
    body: JSON.stringify({ deskripsi: 'Mencoba menulis ke tenant lain', tenggat: '2026-12-10' }),
  });
  assert.equal(status, 404);
  assert.equal((await db.query('select 1 from tindakan')).rows.length, sebelum);
});

test('request paralel dua tenant tidak saling bocor', async () => {
  const hasil = await Promise.all(Array.from({ length: 20 }, (_, i) => {
    const tenant = i % 2 === 0 ? 'tambang-a' : 'migas-b';
    return minta('/api/insiden', { klaim: { tenant } }).then((r) => [tenant, r.isi.length]);
  }));
  for (const [tenant, jumlah] of hasil) assert.equal(jumlah, tenant === 'tambang-a' ? 2 : 1);
});
