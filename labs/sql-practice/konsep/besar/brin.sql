CREATE INDEX brin_id   ON orders_besar USING brin (order_id)   WITH (pages_per_range = 32);
CREATE INDEX brin_date ON orders_besar USING brin (order_date) WITH (pages_per_range = 32);

-- Ukuran: BRIN hanya menyimpan nilai minimum dan maksimum per 32 halaman
SELECT relname AS index, pg_relation_size(oid) / 1024 AS kb
FROM pg_class WHERE relname IN ('orders_besar_pkey', 'brin_id') ORDER BY kb DESC;

SET LOCAL enable_indexscan = off;
SET LOCAL enable_seqscan = off;

-- Data searah urutan fisik: hanya 64 halaman yang diperiksa
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT SUM(amount) FROM orders_besar WHERE order_id BETWEEN 100001 AND 103828;

-- Data tersebar: setiap rentang halaman memuat tanggal itu, jadi BRIN tidak menyaring apa pun
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT SUM(amount) FROM orders_besar WHERE order_date BETWEEN DATE '2024-03-01' AND DATE '2024-03-14';
