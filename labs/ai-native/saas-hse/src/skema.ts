import { PGlite } from '@electric-sql/pglite';

/** Migrasi: dijalankan oleh alat migrasi (superuser), objek dimiliki pemilik_skema. */
export const SKEMA = `
create role pemilik_skema nologin;
create role aplikasi nologin;                 -- dipakai API: bukan pemilik tabel, tanpa BYPASSRLS
create role pelaporan nologin bypassrls;      -- laporan lintas tenant, hanya SELECT
grant usage, create on schema public to pemilik_skema;
grant usage on schema public to aplikasi, pelaporan;
set role pemilik_skema;

create table insiden (
  tenant_id   text not null,
  id          uuid primary key default gen_random_uuid(),
  nomor       text not null,
  judul       text not null,
  kemungkinan smallint not null check (kemungkinan between 1 and 5),
  konsekuensi smallint not null check (konsekuensi between 1 and 5),
  status      text not null default 'terbuka' check (status in ('terbuka', 'ditutup')),
  unique (tenant_id, nomor),                  -- nomor unik per tenant, bukan global
  unique (tenant_id, id)                      -- target foreign key komposit
);

create table tindakan (
  tenant_id   text not null,
  id          uuid primary key default gen_random_uuid(),
  insiden_id  uuid not null,
  deskripsi   text not null,
  tenggat     date not null,
  dibuat_oleh text not null,
  foreign key (tenant_id, insiden_id) references insiden (tenant_id, id)
);
create index on tindakan (tenant_id, insiden_id);

alter table insiden enable row level security;
alter table insiden force row level security;  -- pemilik tabel juga tunduk pada policy
alter table tindakan enable row level security;
alter table tindakan force row level security;

create policy isolasi_tenant on insiden
  using (tenant_id = current_setting('app.tenant_id', true))
  with check (tenant_id = current_setting('app.tenant_id', true));
create policy isolasi_tenant on tindakan
  using (tenant_id = current_setting('app.tenant_id', true))
  with check (tenant_id = current_setting('app.tenant_id', true));

grant select, insert, update on insiden, tindakan to aplikasi;
grant select on insiden, tindakan to pelaporan;
reset role;
`;

/** Data fiktif. Nomor INS-101 sengaja ada di dua tenant. */
export const DATA_AWAL = `
insert into insiden (tenant_id, nomor, judul, kemungkinan, konsekuensi, status) values
  ('tambang-a', 'INS-101', 'Hampir tertabrak dump truck di haul road', 4, 5, 'terbuka'),
  ('tambang-a', 'INS-102', 'Tergelincir di tangga conveyor', 3, 2, 'ditutup'),
  ('migas-b',   'INS-101', 'Kebocoran gas H2S di separator', 3, 5, 'terbuka');
`;

export async function buatDb(): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(SKEMA);
  await db.exec(DATA_AWAL);
  return db;
}
