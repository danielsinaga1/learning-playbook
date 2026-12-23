CREATE TABLE uji AS SELECT order_id, status FROM orders_besar WHERE order_id <= 1000;

-- EXPLAIN biasa hanya merencanakan
EXPLAIN (COSTS OFF) DELETE FROM uji WHERE status = 'Pending';

-- Jumlah baris belum berubah
SELECT COUNT(*) AS sisa FROM uji;

SAVEPOINT sebelum;

-- EXPLAIN ANALYZE benar-benar menghapus 80 baris
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF) DELETE FROM uji WHERE status = 'Pending';

-- Buktinya
SELECT COUNT(*) AS sisa FROM uji;

ROLLBACK TO SAVEPOINT sebelum;

-- Aman hanya karena dibungkus transaksi yang dibatalkan
SELECT COUNT(*) AS sisa FROM uji;
