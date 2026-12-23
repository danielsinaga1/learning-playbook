CREATE TABLE riwayat (LIKE orders_besar) PARTITION BY RANGE (order_date);
CREATE TABLE riwayat_2023 PARTITION OF riwayat FOR VALUES FROM ('2023-01-01') TO ('2024-01-01');
CREATE TABLE riwayat_2024 PARTITION OF riwayat FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');
INSERT INTO riwayat SELECT * FROM orders_besar;
CREATE TABLE riwayat_biasa AS SELECT * FROM orders_besar;

-- Tabel biasa sebelum data 2023 dihapus
SELECT COUNT(*) AS baris, pg_relation_size('riwayat_biasa') / 8192 AS halaman FROM riwayat_biasa;

-- DELETE menulis catatan WAL untuk setiap baris
EXPLAIN (ANALYZE, WAL, BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF)
DELETE FROM riwayat_biasa WHERE order_date < DATE '2024-01-01';

-- Sesudah DELETE: separuh baris hilang, ukuran berkas tetap
SELECT COUNT(*) AS baris, pg_relation_size('riwayat_biasa') / 8192 AS halaman FROM riwayat_biasa;

ALTER TABLE riwayat DETACH PARTITION riwayat_2023;

-- Tabel partisi: data 2023 dilepas utuh dalam satu operasi katalog, siap diarsipkan atau di-DROP
SELECT (SELECT COUNT(*) FROM riwayat)      AS tersisa,
       (SELECT COUNT(*) FROM riwayat_2023) AS dilepas;
