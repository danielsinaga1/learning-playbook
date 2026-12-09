import { PGlite } from '@electric-sql/pglite';

/**
 * Data besar (fiktif, deterministik) untuk soal performa halaman 8-14.
 * Dibuat sekali per proses, disimpan sebagai salinan data directory, lalu disalin untuk setiap halaman.
 * Statistik dikumpulkan dari seluruh baris (default_statistics_target 1000) supaya rencana EXPLAIN stabil.
 */
export const SKEMA_BESAR = `
create table department_besar (
  dept_id   int primary key,
  dept_name text not null,
  location  text not null
);
insert into department_besar
select d, 'Divisi ' || d, (array['Jakarta','Bandung','Surabaya','Medan','Makassar'])[1 + d % 5]
from generate_series(1, 50) d;

create table employee_besar (
  emp_id       int primary key,
  name         text not null,
  email        text not null,
  dept_id      int not null,
  salary       numeric(12, 2) not null,
  status       text not null,
  joining_date date not null
);
insert into employee_besar
select i, 'Pegawai ' || i, 'pegawai' || i || '@bank.test',
       1 + (i * 17) % 50,
       30000 + (i * 7919) % 120000,
       case when i % 10 = 0 then 'INACTIVE' else 'ACTIVE' end,
       date '2015-01-01' + (i * 13) % 3650
from generate_series(1, 100000) i;

create table customers_besar (
  customer_id int primary key,
  name        text not null,
  city        text not null,
  segment     text not null
);
insert into customers_besar
select i, 'Nasabah ' || i,
       (array['Jakarta','Bandung','Surabaya','Medan','Makassar'])[1 + i % 5],
       (array['retail','prioritas','korporat'])[1 + (i % 10 = 0)::int + (i % 50 = 0)::int]
from generate_series(1, 20000) i;

create table products_besar (
  product_id   int primary key,
  product_name text not null,
  category     text not null,
  price        numeric(12, 2) not null
);
insert into products_besar
select i, 'Produk ' || i, 'Kategori ' || (1 + i % 20), 5 + (i * 37) % 995
from generate_series(1, 50000) i;

create table orders_besar (
  order_id    bigint primary key,
  customer_id int not null,
  order_date  date not null,
  status      text not null,
  amount      numeric(12, 2) not null,
  note        text not null
);
insert into orders_besar
select i,
       1 + (i * 7919) % 20000,
       date '2023-01-01' + (i * 37) % 731,
       case when i % 50 = 0 then 'Cancelled' when i % 10 = 0 then 'Pending'
            when i % 3 = 0 then 'Shipped' else 'Delivered' end,
       ((i * 7907) % 100000) / 10.0 + 1,
       repeat('x', 60)
from generate_series(1, 200000) i;

create table order_items_besar (
  order_id   bigint not null,
  product_id int not null,
  quantity   int not null
);
insert into order_items_besar
select i, 1 + (i * 31) % 50000, 1 + i % 5
from generate_series(1, 200000) i;
`;

let salinan: Blob | File | null = null;

export async function buatDbBesar(_jenis: string): Promise<PGlite> {
  if (!salinan) {
    const db = new PGlite();
    await db.exec(SKEMA_BESAR);
    await db.exec('alter role current_user set default_statistics_target = 1000');   // berlaku juga untuk ANALYZE di setiap soal
    await db.exec('set default_statistics_target = 1000');
    await db.exec('vacuum analyze');               // VACUUM tidak boleh di dalam transaksi atau kiriman multi-statement
    salinan = await db.dumpDataDir('none');
    await db.close();
  }
  return new PGlite({ loadDataDir: salinan });
}
