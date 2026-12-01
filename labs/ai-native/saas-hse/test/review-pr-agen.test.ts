import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { PGlite } from '@electric-sql/pglite';
import { buatDb } from '../src/skema.ts';
import { cariInsiden } from '../src/insiden.ts';
import { cariInsidenVersiAgen } from '../latihan/pr-agen/insiden-agen.ts';

let db: PGlite;
before(async () => { db = await buatDb(); });
after(async () => { await db.close(); });
afterEach(async () => { await db.exec('reset role; reset all;'); });

const SERANGAN = `' or tenant_id <> '`;

test('temuan 1: kata kunci jadi SQL injection dan membuka data tenant lain', async () => {
  const bocor = await cariInsidenVersiAgen(db, 'tambang-a', SERANGAN);
  assert.ok(bocor.some((r) => r.judul === 'Kebocoran gas H2S di separator'));
  assert.deepEqual(await cariInsiden(db, 'tambang-a', SERANGAN), []);
});

test('temuan 2: koneksi superuser melewati RLS, jadi WHERE adalah satu-satunya pagar', async () => {
  const [peran] = (await db.query<{ peran: string }>('select current_user as peran')).rows;
  assert.equal(peran!.peran, 'postgres'); // versi agent tidak pernah SET ROLE aplikasi
});

test('temuan 3: set_config tingkat sesi tertinggal di koneksi untuk request berikutnya', async () => {
  await cariInsidenVersiAgen(db, 'tambang-a', 'truck');
  const [sisa] = (await db.query<{ t: string }>(`select current_setting('app.tenant_id', true) as t`)).rows;
  assert.equal(sisa!.t, 'tambang-a');
});

test('temuan 4: error ditelan menjadi daftar kosong ("tidak ada insiden")', async () => {
  const putus = {
    query: async () => { throw new Error('connection terminated'); },
    transaction: async () => { throw new Error('connection terminated'); },
  };
  assert.deepEqual(await cariInsidenVersiAgen(putus as never, 'tambang-a', 'truck'), []);
  await assert.rejects(cariInsiden(putus as never, 'tambang-a', 'truck'), /connection terminated/);
});

test('temuan 5: % dari pengguna menjadi wildcard', async () => {
  assert.equal((await cariInsidenVersiAgen(db, 'tambang-a', '%')).length, 2);
  assert.deepEqual(await cariInsiden(db, 'tambang-a', '%'), []);
  assert.deepEqual((await cariInsiden(db, 'tambang-a', 'TRUCK')).map((r) => r.nomor), ['INS-101']);
});
