CREATE INDEX idx_orders_date ON orders_besar (order_date);

-- Kedekatan urutan fisik tabel dengan urutan kolom: 1 = searah, 0 = acak
SELECT attname AS kolom, ROUND(correlation::numeric, 2) AS correlation
FROM pg_stats
WHERE tablename = 'orders_besar' AND attname IN ('order_id', 'order_date')
ORDER BY attname DESC;

-- 3.828 baris menurut order_id: barisnya bersebelahan
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT amount FROM orders_besar WHERE order_id BETWEEN 100001 AND 103828;

-- 3.828 baris menurut order_date: barisnya tersebar di hampir semua halaman
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT amount FROM orders_besar
WHERE order_date BETWEEN DATE '2024-03-01' AND DATE '2024-03-14';

CLUSTER orders_besar USING idx_orders_date;
ANALYZE orders_besar;

-- Query yang sama setelah tabel diurutkan ulang menurut order_date
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT amount FROM orders_besar
WHERE order_date BETWEEN DATE '2024-03-01' AND DATE '2024-03-14';
