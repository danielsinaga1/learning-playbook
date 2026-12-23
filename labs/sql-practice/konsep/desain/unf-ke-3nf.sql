-- UNF: satu sel berisi daftar "kode:nama:unit:harga"
CREATE TABLE slip_unf (
  no_slip TEXT, tanggal DATE, cif TEXT, nama TEXT, kode_cabang TEXT, kota_cabang TEXT, pembelian TEXT
);
INSERT INTO slip_unf VALUES
  ('S-1', '2026-03-02', 'C1', 'Andi', 'JKT', 'Jakarta', 'RD1:Reksa Dana Kas:10:1500;OB1:Obligasi Ritel:2:1000000'),
  ('S-2', '2026-03-02', 'C2', 'Budi', 'BDG', 'Bandung', 'RD1:Reksa Dana Kas:5:1500'),
  ('S-3', '2026-03-05', 'C1', 'Andi', 'JKT', 'Jakarta', 'RD1:Reksa Dana Kas:4:1520');

-- 1NF: satu nilai per sel, kunci (no_slip, kode_produk)
CREATE TABLE slip_1nf AS
SELECT s.no_slip, s.tanggal, s.cif, s.nama, s.kode_cabang, s.kota_cabang,
       split_part(item, ':', 1) AS kode_produk,
       split_part(item, ':', 2) AS nama_produk,
       split_part(item, ':', 3)::int     AS unit,
       split_part(item, ':', 4)::numeric AS harga
FROM slip_unf s
CROSS JOIN LATERAL regexp_split_to_table(s.pembelian, ';') AS item;

-- Hasil 1NF: sudah bisa di-query per produk, tetapi nama nasabah, kota, dan nama produk masih berulang
SELECT no_slip, cif, nama, kota_cabang, kode_produk, nama_produk, unit, harga
FROM slip_1nf ORDER BY no_slip, kode_produk;

-- 2NF: keluarkan yang bergantung pada SEBAGIAN kunci
CREATE TABLE slip_2nf  AS SELECT DISTINCT no_slip, tanggal, cif, nama, kode_cabang, kota_cabang FROM slip_1nf;
CREATE TABLE produk    AS SELECT DISTINCT kode_produk, nama_produk FROM slip_1nf;
CREATE TABLE slip_item AS SELECT no_slip, kode_produk, unit, harga FROM slip_1nf;

-- 3NF: keluarkan rantai no_slip -> cif -> nama, kode_cabang -> kota_cabang
CREATE TABLE slip    AS SELECT no_slip, tanggal, cif FROM slip_2nf;
CREATE TABLE nasabah AS SELECT DISTINCT cif, nama, kode_cabang FROM slip_2nf;
CREATE TABLE cabang  AS SELECT DISTINCT kode_cabang, kota_cabang FROM slip_2nf;

-- Bukti lossless: gabungan lima tabel persis sama dengan tabel 1NF
WITH gabung AS (
  SELECT s.no_slip, s.tanggal, s.cif, n.nama, n.kode_cabang, c.kota_cabang, i.kode_produk, p.nama_produk, i.unit, i.harga
  FROM slip s
  JOIN nasabah   n USING (cif)
  JOIN cabang    c USING (kode_cabang)
  JOIN slip_item i USING (no_slip)
  JOIN produk    p USING (kode_produk)
)
SELECT (SELECT COUNT(*) FROM gabung) AS baris,
       (SELECT COUNT(*) FROM (TABLE gabung EXCEPT TABLE slip_1nf) a) AS tambahan,
       (SELECT COUNT(*) FROM (TABLE slip_1nf EXCEPT TABLE gabung) b) AS hilang;
