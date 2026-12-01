import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { PGlite } from '@electric-sql/pglite';
import { buatDb } from '../src/skema.ts';
import { denganTenant } from '../src/tenant-db.ts';

let db: PGlite;
before(async () => { db = await buatDb(); });
after(async () => { await db.close(); });
afterEach(async () => { await db.exec('reset role; reset all;'); });

const daftarNomor = async () => (await db.query<{ nomor: string }>('select nomor from insiden order by nomor')).rows.map((r) => r.nomor);
const idInsidenMigas = async () => (await db.query<{ id: string }>(`select id from insiden where tenant_id = 'migas-b'`)).rows[0]!.id;

test('superuser (alat migrasi) melewati RLS: semua tenant terlihat', async () => {
  assert.deepEqual(await daftarNomor(), ['INS-101', 'INS-101', 'INS-102']);
});

test('role aplikasi tanpa tenant: nol baris (gagal tertutup)', async () => {
  await db.exec('set role aplikasi');
  assert.deepEqual(await daftarNomor(), []);
});

test('role aplikasi dengan tenant: hanya baris tenant itu', async () => {
  const tambang = await denganTenant(db, 'tambang-a', async (tx) => (await tx.query<{ nomor: string }>('select nomor from insiden order by nomor')).rows);
  const migas = await denganTenant(db, 'migas-b', async (tx) => (await tx.query<{ judul: string }>('select judul from insiden')).rows);
  assert.deepEqual(tambang.map((r) => r.nomor), ['INS-101', 'INS-102']);
  assert.deepEqual(migas.map((r) => r.judul), ['Kebocoran gas H2S di separator']);
});

test('tanpa FORCE, pemilik tabel melewati RLS; dengan FORCE ikut tersaring', async () => {
  await db.exec('set role pemilik_skema');
  assert.deepEqual(await daftarNomor(), []);
  await db.exec('reset role; alter table insiden no force row level security; set role pemilik_skema');
  assert.equal((await daftarNomor()).length, 3);
  await db.exec('reset role; alter table insiden force row level security');
});

test('WITH CHECK menolak INSERT dan UPDATE ke tenant lain', async () => {
  await assert.rejects(denganTenant(db, 'tambang-a', (tx) => tx.query(
    `insert into insiden (tenant_id, nomor, judul, kemungkinan, konsekuensi) values ('migas-b', 'INS-900', 'titipan', 1, 1)`)),
  /violates row-level security policy/);
  await assert.rejects(denganTenant(db, 'tambang-a', (tx) => tx.query(
    `update insiden set tenant_id = 'migas-b' where nomor = 'INS-102'`)), /violates row-level security policy/);
});

test('SET tingkat sesi bocor ke request berikutnya di koneksi yang sama; SET LOCAL tidak', async () => {
  // Request 1 (middleware keliru): tenant diset untuk seluruh sesi koneksi.
  await db.exec(`set role aplikasi; select set_config('app.tenant_id', 'tambang-a', false);`);
  // Request 2 memakai koneksi pool yang sama tetapi lupa mengeset tenant: masih melihat data tambang-a.
  assert.deepEqual(await daftarNomor(), ['INS-101', 'INS-102']);

  await db.exec('reset role; reset all;');
  await denganTenant(db, 'tambang-a', async (tx) => tx.query('select 1'));
  const [sisa] = (await db.query<{ peran: string; tenant: string | null }>(
    `select current_user as peran, current_setting('app.tenant_id', true) as tenant`)).rows;
  assert.deepEqual(sisa, { peran: 'postgres', tenant: '' }); // setelah SET LOCAL: string kosong, bukan NULL
  // Policy yang meng-cast ke uuid akan error, bukan nol baris; nullif() mengembalikannya ke NULL.
  await assert.rejects(db.query(`select current_setting('app.tenant_id', true)::uuid`), /invalid input syntax for type uuid/);
  assert.deepEqual((await db.query(`select nullif(current_setting('app.tenant_id', true), '')::uuid as t`)).rows, [{ t: null }]);
  await db.exec('set role aplikasi');
  assert.deepEqual(await daftarNomor(), []);
});

test('foreign key biasa menembus RLS; foreign key komposit dengan tenant_id menolak', async () => {
  await db.exec(`
    create table tindakan_fk_biasa (
      tenant_id text not null, id uuid primary key default gen_random_uuid(),
      insiden_id uuid not null references insiden (id));
    alter table tindakan_fk_biasa enable row level security;
    create policy isolasi on tindakan_fk_biasa using (tenant_id = current_setting('app.tenant_id', true))
      with check (tenant_id = current_setting('app.tenant_id', true));
    grant select, insert on tindakan_fk_biasa to aplikasi;`);
  const idMigas = await idInsidenMigas(); // misal bocor lewat log atau URL

  // FK biasa: tenant tambang-a berhasil menempel ke insiden milik migas-b.
  await denganTenant(db, 'tambang-a', (tx) => tx.query(
    `insert into tindakan_fk_biasa (tenant_id, insiden_id) values ('tambang-a', $1)`, [idMigas]));
  // ...dan pesan error membedakan "ada" vs "tidak ada": oracle keberadaan data tenant lain.
  await assert.rejects(denganTenant(db, 'tambang-a', (tx) => tx.query(
    `insert into tindakan_fk_biasa (tenant_id, insiden_id) values ('tambang-a', gen_random_uuid())`)), /foreign key constraint/);

  // FK komposit (tenant_id, insiden_id): referensi lintas tenant ditolak.
  await assert.rejects(denganTenant(db, 'tambang-a', (tx) => tx.query(
    `insert into tindakan (tenant_id, insiden_id, deskripsi, tenggat, dibuat_oleh)
     values ('tambang-a', $1, 'tempel ke tenant lain', '2026-12-31', 'u-7')`, [idMigas])), /foreign key constraint/);
});

test('nomor unik per tenant, bukan global', async () => {
  await assert.rejects(denganTenant(db, 'tambang-a', (tx) => tx.query(
    `insert into insiden (tenant_id, nomor, judul, kemungkinan, konsekuensi) values ('tambang-a', 'INS-101', 'duplikat', 1, 1)`)),
  /duplicate key value violates unique constraint/);
});

test('role pelaporan (BYPASSRLS) membaca semua tenant tetapi tidak bisa menulis', async () => {
  await db.exec('set role pelaporan');
  assert.equal((await daftarNomor()).length, 3);
  await assert.rejects(db.query(`update insiden set status = 'ditutup'`), /permission denied/);
});

test('view milik superuser menembus RLS; security_invoker menutupnya', async () => {
  await db.exec(`
    create view insiden_terbuka as select tenant_id, nomor from insiden where status = 'terbuka';
    create view insiden_terbuka_aman with (security_invoker = true) as
      select tenant_id, nomor from insiden where status = 'terbuka';
    grant select on insiden_terbuka, insiden_terbuka_aman to aplikasi;`);
  const lihat = (view: string) => denganTenant(db, 'tambang-a', async (tx) =>
    (await tx.query<{ tenant_id: string }>(`select tenant_id from ${view} order by tenant_id`)).rows.map((r) => r.tenant_id));
  assert.deepEqual(await lihat('insiden_terbuka'), ['migas-b', 'tambang-a']); // bocor
  assert.deepEqual(await lihat('insiden_terbuka_aman'), ['tambang-a']);
});
